import { NextRequest } from "next/server";
import { PurchaseStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { purchaseCreateSchema } from "@/validators/schemas";
import { generatePoNumber, toNumber } from "@/lib/utils";
import { logActivity } from "@/lib/activity";
import { CACHE_TAGS, invalidateCache } from "@/lib/cache";

export async function GET() {
  try {
    await requireAdmin();
    const purchases = await prisma.purchaseOrder.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        createdBy: { select: { name: true } },
        items: {
          include: {
            book: { select: { id: true, title: true, isbn: true } },
          },
        },
      },
    });

    return apiSuccess(
      purchases.map((p) => ({
        ...p,
        totalCost: toNumber(p.totalCost),
        items: p.items.map((it) => ({
          ...it,
          unitCost: toNumber(it.unitCost),
          sellingPrice: toNumber(it.sellingPrice),
        })),
      }))
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();
    const data = purchaseCreateSchema.parse(body);

    const totalCost = data.items.reduce(
      (sum, item) => sum + item.quantity * item.unitCost,
      0
    );

    const po = await prisma.$transaction(async (tx) => {
      const created = await tx.purchaseOrder.create({
        data: {
          poNumber: generatePoNumber(),
          supplierName: data.supplierName.trim(),
          supplierContact: data.supplierContact?.trim() || null,
          status: PurchaseStatus.RECEIVED,
          totalCost: Number(totalCost.toFixed(2)),
          notes: data.notes?.trim() || null,
          receivedAt: new Date(),
          createdById: admin.id,
          items: {
            create: data.items.map((item) => ({
              bookId: item.bookId,
              batchNumber: item.batchNumber.trim(),
              quantity: item.quantity,
              unitCost: item.unitCost,
              sellingPrice: item.sellingPrice,
            })),
          },
        },
        include: { items: true },
      });

      // Automatically restock books and create/update StockBatches
      for (const item of data.items) {
        const existingBatch = await tx.stockBatch.findUnique({
          where: {
            bookId_batchNumber: {
              bookId: item.bookId,
              batchNumber: item.batchNumber.trim(),
            },
          },
        });

        if (existingBatch) {
          await tx.stockBatch.update({
            where: { id: existingBatch.id },
            data: {
              initialQty: { increment: item.quantity },
              remainingQty: { increment: item.quantity },
              costPrice: item.unitCost,
              sellingPrice: item.sellingPrice,
              supplierName: data.supplierName.trim(),
            },
          });
        } else {
          await tx.stockBatch.create({
            data: {
              bookId: item.bookId,
              batchNumber: item.batchNumber.trim(),
              costPrice: item.unitCost,
              sellingPrice: item.sellingPrice,
              initialQty: item.quantity,
              remainingQty: item.quantity,
              receivedDate: new Date(),
              supplierName: data.supplierName.trim(),
              notes: `Auto-created via ${created.poNumber}`,
            },
          });
        }
      }

      return created;
    });

    await logActivity({
      userId: admin.id,
      action: "CREATE_PURCHASE",
      entityType: "PURCHASE_ORDER",
      entityId: po.id,
      description: `Recorded purchase order ${po.poNumber} from ${po.supplierName} (${data.items.length} line items, restocked automatically).`,
    });

    invalidateCache(CACHE_TAGS.books);
    return apiSuccess(po, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
