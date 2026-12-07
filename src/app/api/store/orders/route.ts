import { NextRequest } from "next/server";
import { OrderChannel, OrderStatus, PaymentMethod, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError } from "@/lib/api";
import { getSessionUser, requireAuth } from "@/lib/auth";
import { checkoutOrderSchema } from "@/validators/schemas";
import { deductBookStockFIFO } from "@/services/inventory";
import { generateOrderNumber, toNumber } from "@/lib/utils";

export async function GET() {
  try {
    const user = await requireAuth();
    const orders = await prisma.order.findMany({
      where: { customerId: user.id },
      orderBy: { createdAt: "desc" },
      include: { items: true },
    });

    return apiSuccess(
      orders.map((o) => ({
        ...o,
        subtotal: toNumber(o.subtotal),
        discount: toNumber(o.discount),
        tax: toNumber(o.tax),
        shippingCost: toNumber(o.shippingCost),
        total: toNumber(o.total),
        items: o.items.map((it) => ({
          ...it,
          unitPrice: toNumber(it.unitPrice),
          totalPrice: toNumber(it.totalPrice),
        })),
      }))
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    const body = await request.json();
    const data = checkoutOrderSchema.parse(body);

    const settings = await prisma.storeSetting.findUnique({ where: { id: "default" } });
    const taxRate = settings ? toNumber(settings.taxRate) : 5;
    const baseShipping = settings ? toNumber(settings.shippingCharge) : 80;
    const freeMin = settings ? toNumber(settings.freeShippingMin) : 2000;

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
          throw new Error("A book in your cart is no longer available.");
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

      const shippingCost = subtotal >= freeMin ? 0 : baseShipping;
      const tax = Number(((subtotal * taxRate) / 100).toFixed(2));
      const total = Number((subtotal + tax + shippingCost).toFixed(2));

      return tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          channel: OrderChannel.ONLINE,
          status: OrderStatus.PENDING,
          paymentMethod: PaymentMethod.COD,
          paymentStatus: PaymentStatus.PENDING,
          subtotal: Number(subtotal.toFixed(2)),
          discount: 0,
          tax,
          shippingCost,
          total,
          customerId: user?.id ?? null,
          customerName: data.customerName.trim(),
          customerEmail: data.customerEmail.trim(),
          customerPhone: data.customerPhone.trim(),
          shippingAddress: data.shippingAddress.trim(),
          shippingCity: data.shippingCity.trim(),
          notes: data.notes?.trim() || null,
          items: { create: lineCreates },
        },
        include: { items: true },
      });
    });

    return apiSuccess(
      {
        orderNumber: order.orderNumber,
        total: toNumber(order.total),
        status: order.status,
        paymentMethod: order.paymentMethod,
      },
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}
