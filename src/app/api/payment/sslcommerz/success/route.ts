import { NextRequest, NextResponse } from "next/server";
import { OrderStatus, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { deductBookStockFIFO } from "@/services/inventory";
import { getAppUrl } from "@/lib/utils";

async function extractParams(request: NextRequest) {
  const url = new URL(request.url);
  let tranId = url.searchParams.get("tran_id") || "";
  let valId = url.searchParams.get("val_id") || "";

  if (request.method === "POST") {
    try {
      const formData = await request.formData();
      tranId = String(formData.get("tran_id") || tranId);
      valId = String(formData.get("val_id") || valId);
    } catch {
      // ignore if body is empty
    }
  }
  return { tranId, valId };
}

async function handleSuccess(request: NextRequest) {
  const { tranId, valId } = await extractParams(request);
  const appUrl = getAppUrl(new URL(request.url).origin);

  if (!tranId) {
    return NextResponse.redirect(`${appUrl}/checkout/confirmation?status=failed`);
  }

  const order = await prisma.order.findUnique({
    where: { transactionId: tranId },
    include: { items: true },
  });

  if (!order) {
    return NextResponse.redirect(`${appUrl}/checkout/confirmation?status=failed`);
  }

  if (order.paymentStatus !== PaymentStatus.PAID) {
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
  }

  return NextResponse.redirect(
    `${appUrl}/checkout/confirmation?status=success&order=${encodeURIComponent(order.orderNumber)}`,
    303
  );
}

export async function POST(request: NextRequest) {
  return handleSuccess(request);
}

export async function GET(request: NextRequest) {
  return handleSuccess(request);
}
