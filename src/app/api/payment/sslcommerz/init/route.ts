import { NextRequest } from "next/server";
import { OrderChannel, OrderStatus, PaymentMethod, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { checkoutOrderSchema } from "@/validators/schemas";
import { generateOrderNumber, toNumber } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    const body = await request.json();
    const data = checkoutOrderSchema.parse(body);

    const settings = await prisma.storeSetting.findUnique({ where: { id: "default" } });
    const taxRate = settings ? toNumber(settings.taxRate) : 5;
    const baseShipping = settings ? toNumber(settings.shippingCharge) : 80;
    const freeMin = settings ? toNumber(settings.freeShippingMin) : 2000;

    const storeId = settings?.sslStoreId || process.env.SSLCOMMERZ_STORE_ID || "testbox";
    const storePasswd =
      settings?.sslStorePasswd || process.env.SSLCOMMERZ_STORE_PASSWD || "qwerty";
    const isLive = settings?.sslIsLive ?? process.env.SSLCOMMERZ_IS_LIVE === "true";

    // Validate stock and build order lines
    let subtotal = 0;
    const lineCreates: Array<{
      bookId: string;
      titleSnapshot: string;
      isbnSnapshot: string;
      quantity: number;
      unitPrice: number;
      unitCost: number;
      totalPrice: number;
    }> = [];

    for (const reqItem of data.items) {
      const book = await prisma.book.findUnique({
        where: { id: reqItem.bookId },
        include: { batches: { select: { remainingQty: true, costPrice: true } } },
      });
      if (!book || book.isArchived) {
        return apiError("A book in your cart is unavailable.", 400);
      }
      const available = book.batches.reduce((s, b) => s + b.remainingQty, 0);
      if (available < reqItem.quantity) {
        return apiError(`Insufficient stock for "${book.title}".`, 400);
      }
      const unitPrice = toNumber(book.discountPrice ?? book.price);
      const avgCost =
        book.batches.length > 0 ? toNumber(book.batches[0].costPrice) : Number((unitPrice * 0.65).toFixed(2));
      const totalPrice = Number((unitPrice * reqItem.quantity).toFixed(2));
      subtotal += totalPrice;

      lineCreates.push({
        bookId: book.id,
        titleSnapshot: book.title,
        isbnSnapshot: book.isbn,
        quantity: reqItem.quantity,
        unitPrice,
        unitCost: avgCost,
        totalPrice,
      });
    }

    const shippingCost = subtotal >= freeMin ? 0 : baseShipping;
    const tax = Number(((subtotal * taxRate) / 100).toFixed(2));
    const total = Number((subtotal + tax + shippingCost).toFixed(2));

    const orderNumber = generateOrderNumber();
    const transactionId = `SSL-${orderNumber}-${Date.now().toString().slice(-5)}`;

    const order = await prisma.order.create({
      data: {
        orderNumber,
        transactionId,
        channel: OrderChannel.ONLINE,
        status: OrderStatus.PENDING,
        paymentMethod: PaymentMethod.SSLCOMMERZ,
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
    });

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      request.headers.get("origin") ||
      "http://localhost:3000";

    const sslEndpoint = isLive
      ? "https://securepay.sslcommerz.com/gwprocess/v4/api.php"
      : "https://sandbox.sslcommerz.com/gwprocess/v4/api.php";

    const payload = new URLSearchParams({
      store_id: storeId,
      store_passwd: storePasswd,
      total_amount: String(total),
      currency: settings?.currency || "BDT",
      tran_id: transactionId,
      success_url: `${appUrl}/api/payment/sslcommerz/success?tran_id=${encodeURIComponent(transactionId)}`,
      fail_url: `${appUrl}/api/payment/sslcommerz/fail?tran_id=${encodeURIComponent(transactionId)}`,
      cancel_url: `${appUrl}/api/payment/sslcommerz/cancel?tran_id=${encodeURIComponent(transactionId)}`,
      ipn_url: `${appUrl}/api/payment/sslcommerz/ipn`,
      shipping_method: "Courier",
      product_name: lineCreates.map((l) => l.titleSnapshot).join(", ").slice(0, 200),
      product_category: "Books",
      product_profile: "physical-goods",
      cus_name: data.customerName,
      cus_email: data.customerEmail,
      cus_add1: data.shippingAddress,
      cus_city: data.shippingCity,
      cus_country: "Bangladesh",
      cus_phone: data.customerPhone,
      ship_name: data.customerName,
      ship_add1: data.shippingAddress,
      ship_city: data.shippingCity,
      ship_postcode: "1212",
      ship_country: "Bangladesh",
    });

    const sslRes = await fetch(sslEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: payload.toString(),
    });

    const sslJson = (await sslRes.json()) as {
      status?: string;
      GatewayPageURL?: string;
      failedreason?: string;
    };

    if (sslJson.status === "SUCCESS" && sslJson.GatewayPageURL) {
      return apiSuccess({
        orderNumber: order.orderNumber,
        transactionId,
        gatewayUrl: sslJson.GatewayPageURL,
      });
    }

    return apiError(
      sslJson.failedreason ||
        "SSLCommerz gateway initialization failed. Verify your SSLCommerz Store ID and Password in Admin Settings.",
      502
    );
  } catch (error) {
    return handleApiError(error);
  }
}
