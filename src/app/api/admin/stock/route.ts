import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { stockBatchCreateSchema } from "@/validators/schemas";
import { toNumber } from "@/lib/utils";
import { logActivity } from "@/lib/activity";
import { CACHE_TAGS, invalidateCache } from "@/lib/cache";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const bookId = searchParams.get("bookId") || "";
    const search = searchParams.get("search")?.trim() || "";

    const [batches, adjustments] = await Promise.all([
      prisma.stockBatch.findMany({
        where: {
          ...(bookId ? { bookId } : {}),
          ...(search
            ? {
                OR: [
                  { batchNumber: { contains: search, mode: "insensitive" } },
                  { book: { title: { contains: search, mode: "insensitive" } } },
                  { book: { isbn: { contains: search, mode: "insensitive" } } },
                ],
              }
            : {}),
        },
        orderBy: { receivedDate: "desc" },
        include: {
          book: { select: { id: true, title: true, isbn: true, author: true } },
        },
      }),
      prisma.stockAdjustment.findMany({
        take: 30,
        orderBy: { createdAt: "desc" },
        include: {
          book: { select: { title: true, isbn: true } },
          batch: { select: { batchNumber: true } },
          user: { select: { name: true } },
        },
      }),
    ]);

    return apiSuccess({
      batches: batches.map((b) => ({
        ...b,
        costPrice: toNumber(b.costPrice),
        sellingPrice: toNumber(b.sellingPrice),
      })),
      adjustments,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();
    const data = stockBatchCreateSchema.parse(body);

    const batch = await prisma.stockBatch.create({
      data: {
        bookId: data.bookId,
        batchNumber: data.batchNumber.trim(),
        costPrice: data.costPrice,
        sellingPrice: data.sellingPrice,
        initialQty: data.initialQty,
        remainingQty: data.initialQty,
        receivedDate: data.receivedDate ? new Date(data.receivedDate) : new Date(),
        supplierName: data.supplierName?.trim() || null,
        notes: data.notes?.trim() || null,
      },
      include: { book: { select: { title: true } } },
    });

    await logActivity({
      userId: admin.id,
      action: "CREATE_STOCK_BATCH",
      entityType: "STOCK_BATCH",
      entityId: batch.id,
      description: `Added batch ${batch.batchNumber} (+${batch.initialQty} units) for "${batch.book.title}".`,
    });

    invalidateCache(CACHE_TAGS.books);
    return apiSuccess(batch, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
