import { NextRequest } from "next/server";
import { OrderChannel, OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError, parsePagination } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { toNumber } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") as OrderStatus | null;
    const channel = searchParams.get("channel") as OrderChannel | null;
    const search = searchParams.get("search")?.trim() || "";
    const { page, limit, skip } = parsePagination(searchParams, 30);

    const where = {
      ...(status ? { status } : {}),
      ...(channel ? { channel } : {}),
      ...(search
        ? {
            OR: [
              { orderNumber: { contains: search, mode: "insensitive" as const } },
              { customerName: { contains: search, mode: "insensitive" as const } },
              { customerPhone: { contains: search, mode: "insensitive" as const } },
              { customerEmail: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          items: true,
          staff: { select: { name: true } },
        },
      }),
      prisma.order.count({ where }),
    ]);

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
          unitCost: toNumber(it.unitCost),
          totalPrice: toNumber(it.totalPrice),
        })),
      })),
      200,
      { page, limit, total, totalPages: Math.ceil(total / limit) }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
