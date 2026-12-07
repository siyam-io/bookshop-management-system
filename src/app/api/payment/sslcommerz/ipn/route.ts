import { NextRequest, NextResponse } from "next/server";
import { OrderStatus, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { deductBookStockFIFO } from "@/services/inventory";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const tranId = String(formData.get("tran_id") || "");
    const status = String(formData.get("status") || "");
    const valId = String(formData.get("val_id") || "");

    if (!tranId) {
      return NextResponse.json({ received: false }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { transactionId: tranId },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json({ received: false }, { status: 404 });
    }

    if ((status === "VALID" || status === "VALIDATED") && order.paymentStatus !== PaymentStatus.PAID) {
      await prisma.$transaction(async (tx) => {
        for (const item of order.items) {
          if (!item.batchId) {
            const { batchId, unitCost } = await deductBookStockFIFO(
              tx,
              item.bookId,
              item.quantity
            );
            await tx.orderItem.update({
              where: { id: item.id },
              data: { batchId, unitCost },
            });
          }
        }
        await tx.order.update({
          where: { id: order.id },
          data: {
            paymentStatus: PaymentStatus.PAID,
            status: OrderStatus.PROCESSING,
            sslValId: valId || null,
          },
        });
      });
    } else if (status === "FAILED" || status === "CANCELLED") {
      await prisma.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: status === "FAILED" ? PaymentStatus.FAILED : PaymentStatus.CANCELLED,
          status: OrderStatus.CANCELLED,
        },
      });
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ received: false }, { status: 500 });
  }
}
