import { NextRequest, NextResponse } from "next/server";
import { OrderStatus, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAppUrl } from "@/lib/utils";

async function handleFail(request: NextRequest) {
  const url = new URL(request.url);
  let tranId = url.searchParams.get("tran_id") || "";
  if (request.method === "POST") {
    try {
      const formData = await request.formData();
      tranId = String(formData.get("tran_id") || tranId);
    } catch {
      // ignore
    }
  }

  const appUrl = getAppUrl(url.origin);
  let orderNumber = "";

  if (tranId) {
    const order = await prisma.order.findUnique({ where: { transactionId: tranId } });
    if (order && order.paymentStatus !== PaymentStatus.PAID) {
      orderNumber = order.orderNumber;
      await prisma.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: PaymentStatus.FAILED,
          status: OrderStatus.CANCELLED,
        },
      });
    }
  }

  return NextResponse.redirect(
    `${appUrl}/checkout/confirmation?status=failed&order=${encodeURIComponent(orderNumber)}`,
    303
  );
}

export async function POST(request: NextRequest) {
  return handleFail(request);
}

export async function GET(request: NextRequest) {
  return handleFail(request);
}
