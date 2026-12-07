import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { toNumber } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdmin();

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const sevenDaysAgo = new Date(startOfToday.getTime() - 6 * 86400000);

    const [orders, booksWithStock, recentOrders] = await Promise.all([
      prisma.order.findMany({
        where: { status: { not: "CANCELLED" } },
        select: {
          id: true,
          total: true,
          status: true,
          channel: true,
          createdAt: true,
        },
      }),
      prisma.book.findMany({
        where: { isArchived: false },
        select: {
          id: true,
          title: true,
          isbn: true,
          author: true,
          batches: { select: { remainingQty: true } },
        },
      }),
      prisma.order.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          orderNumber: true,
          channel: true,
          status: true,
          paymentMethod: true,
          paymentStatus: true,
          customerName: true,
          total: true,
          createdAt: true,
        },
      }),
    ]);

    let todaySales = 0;
    let totalRevenue = 0;
    let activeOrders = 0;

    const trendMap = new Map<string, number>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(startOfToday.getTime() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      trendMap.set(key, 0);
    }

    for (const o of orders) {
      const amount = toNumber(o.total);
      totalRevenue += amount;
      if (o.createdAt >= startOfToday) {
        todaySales += amount;
      }
      if (o.status === "PENDING" || o.status === "PROCESSING" || o.status === "SHIPPED") {
        activeOrders += 1;
      }
      if (o.createdAt >= sevenDaysAgo) {
        const key = o.createdAt.toISOString().slice(0, 10);
        if (trendMap.has(key)) {
          trendMap.set(key, (trendMap.get(key) || 0) + amount);
        }
      }
    }

    const lowStockBooks = booksWithStock
      .map((b) => ({
        id: b.id,
        title: b.title,
        isbn: b.isbn,
        author: b.author,
        totalStock: b.batches.reduce((s, x) => s + x.remainingQty, 0),
      }))
      .filter((b) => b.totalStock <= 5)
      .sort((a, b) => a.totalStock - b.totalStock);

    const salesTrend = Array.from(trendMap.entries()).map(([date, revenue]) => ({
      date,
      label: new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short" }).format(
        new Date(`${date}T00:00:00`)
      ),
      revenue: Number(revenue.toFixed(2)),
    }));

    return apiSuccess({
      kpis: {
        todaySales: Number(todaySales.toFixed(2)),
        totalRevenue: Number(totalRevenue.toFixed(2)),
        lowStockCount: lowStockBooks.length,
        activeOrders,
        totalBooks: booksWithStock.length,
      },
      salesTrend,
      lowStockBooks: lowStockBooks.slice(0, 6),
      recentOrders: recentOrders.map((o) => ({
        ...o,
        total: toNumber(o.total),
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
