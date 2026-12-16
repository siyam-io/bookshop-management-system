import { NextRequest } from "next/server";
import { OrderChannel, OrderStatus, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { posSaleSchema } from "@/validators/schemas";
import { deductBookStockFIFO } from "@/services/inventory";
import { generateOrderNumber, toNumber } from "@/lib/utils";
import { logActivity } from "@/lib/activity";
import { CACHE_TAGS, invalidateCache } from "@/lib/cache";

export async function POST(request: NextRequest) {
  try {
    const staff = await requireAdmin();
    const body = await request.json();
    const data = posSaleSchema.parse(body);

    const settings = await prisma.storeSetting.findUnique({ where: { id: "default" } });
    const taxRate = settings ? toNumber(settings.taxRate) : 5;

    const order = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const lineCreates: Array<{
        bookId: string;
        batchId: string | null;
        titleSnapshot: string;
        isbnSnapshot: string;
        quantity: number;
        unitPrice: number;
        unitCost: number;
        totalPrice: number;
      }> = [];

      for (const reqItem of data.items) {
        const book = await tx.book.findUnique({ where: { id: reqItem.bookId } });
        if (!book || book.isArchived) {
          throw new Error("One or more selected books are unavailable.");
        }

        const unitPrice = toNumber(book.discountPrice ?? book.price);
        const { batchId, unitCost } = await deductBookStockFIFO(
          tx,
          book.id,
          reqItem.quantity
        );
        const totalPrice = Number((unitPrice * reqItem.quantity).toFixed(2));
        subtotal += totalPrice;

        lineCreates.push({
          bookId: book.id,
          batchId,
          titleSnapshot: book.title,
          isbnSnapshot: book.isbn,
          quantity: reqItem.quantity,
          unitPrice,
          unitCost,
          totalPrice,
        });
      }

      const discount = Math.min(subtotal, data.discount);
      const taxableAmount = Math.max(0, subtotal - discount);
      const tax = data.applyTax
        ? Number(((taxableAmount * taxRate) / 100).toFixed(2))
        : 0;
      const total = Number((taxableAmount + tax).toFixed(2));

      return tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          channel: OrderChannel.POS,
          status: OrderStatus.DELIVERED,
          paymentMethod: data.paymentMethod,
          paymentStatus: PaymentStatus.PAID,
          subtotal: Number(subtotal.toFixed(2)),
          discount: Number(discount.toFixed(2)),
          tax,
          shippingCost: 0,
          total,
          customerId: data.customerId || null,
          customerName: data.customerName.trim() || "Walk-in Customer",
          customerPhone: data.customerPhone?.trim() || null,
          customerEmail: data.customerEmail?.trim() || null,
          notes: data.notes?.trim() || null,
          staffId: staff.id,
          items: { create: lineCreates },
        },
        include: {
          items: true,
          staff: { select: { name: true } },
        },
      });
    });

    await logActivity({
      userId: staff.id,
      action: "POS_SALE",
      entityType: "ORDER",
      entityId: order.id,
      description: `Completed POS sale ${order.orderNumber} for ${order.customerName} (${order.paymentMethod}).`,
    });

    invalidateCache(CACHE_TAGS.books);
    return apiSuccess(
      {
        ...order,
        subtotal: toNumber(order.subtotal),
        discount: toNumber(order.discount),
        tax: toNumber(order.tax),
        shippingCost: toNumber(order.shippingCost),
        total: toNumber(order.total),
        items: order.items.map((it) => ({
          ...it,
          unitPrice: toNumber(it.unitPrice),
          totalPrice: toNumber(it.totalPrice),
        })),
      },
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}
