import { NextRequest } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { toNumber } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() || "";

    const customers = await prisma.user.findMany({
      where: {
        role: Role.CUSTOMER,
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { email: { contains: search, mode: "insensitive" } },
                { phone: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        createdAt: true,
        customerOrders: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            orderNumber: true,
            channel: true,
            status: true,
            paymentStatus: true,
            total: true,
            createdAt: true,
          },
        },
      },
    });

    const formatted = customers.map((c) => {
      const validOrders = c.customerOrders.filter((o) => o.status !== "CANCELLED");
      const lifetimeSpend = validOrders.reduce((s, o) => s + toNumber(o.total), 0);
      return {
        id: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        address: c.address,
        createdAt: c.createdAt.toISOString(),
        orderCount: c.customerOrders.length,
        lifetimeSpend: Number(lifetimeSpend.toFixed(2)),
        orders: c.customerOrders.map((o) => ({
          ...o,
          total: toNumber(o.total),
        })),
      };
    });

    return apiSuccess(formatted);
  } catch (error) {
    return handleApiError(error);
  }
}
