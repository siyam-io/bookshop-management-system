import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { toNumber } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const fromParam = searchParams.get("from");
    const toParam = searchParams.get("to");

    const fromDate = fromParam ? new Date(fromParam) : new Date(Date.now() - 30 * 86400000);
    const toDate = toParam ? new Date(`${toParam}T23:59:59.999Z`) : new Date();

    const [orders, expenses, batches] = await Promise.all([
      prisma.order.findMany({
        where: {
          status: { not: "CANCELLED" },
          createdAt: { gte: fromDate, lte: toDate },
        },
        orderBy: { createdAt: "desc" },
        include: { items: true },
      }),
      prisma.expense.findMany({
        where: { date: { gte: fromDate, lte: toDate } },
        orderBy: { date: "desc" },
      }),
      prisma.stockBatch.findMany({
        where: { remainingQty: { gt: 0 } },
        include: {
          book: { select: { title: true, isbn: true, author: true } },
        },
      }),
    ]);

    let grossSales = 0;
    let totalTax = 0;
    let totalDiscount = 0;
    let totalCogs = 0;

    const salesRows = orders.map((o) => {
      const total = toNumber(o.total);
      const tax = toNumber(o.tax);
      const discount = toNumber(o.discount);
      const orderCogs = o.items.reduce(
        (sum, it) => sum + toNumber(it.unitCost) * it.quantity,
        0
      );
      grossSales += total;
      totalTax += tax;
      totalDiscount += discount;
      totalCogs += orderCogs;

      return {
        orderNumber: o.orderNumber,
        date: o.createdAt.toISOString(),
        channel: o.channel,
        customerName: o.customerName,
        paymentMethod: o.paymentMethod,
        status: o.status,
        total,
        cogs: Number(orderCogs.toFixed(2)),
        grossMargin: Number((total - orderCogs).toFixed(2)),
      };
    });

    const expenseByCategoryMap = new Map<string, number>();
    let totalExpenses = 0;
    for (const e of expenses) {
      const amt = toNumber(e.amount);
      totalExpenses += amt;
      expenseByCategoryMap.set(e.category, (expenseByCategoryMap.get(e.category) || 0) + amt);
    }

    const expenseBreakdown = Array.from(expenseByCategoryMap.entries()).map(
      ([category, amount]) => ({
        category,
        amount: Number(amount.toFixed(2)),
      })
    );

    const inventoryRows = batches.map((b) => {
      const costValue = b.remainingQty * toNumber(b.costPrice);
      const retailValue = b.remainingQty * toNumber(b.sellingPrice);
      return {
        batchNumber: b.batchNumber,
        title: b.book.title,
        isbn: b.book.isbn,
        remainingQty: b.remainingQty,
        costPrice: toNumber(b.costPrice),
        sellingPrice: toNumber(b.sellingPrice),
        costValue: Number(costValue.toFixed(2)),
        retailValue: Number(retailValue.toFixed(2)),
      };
    });

    const totalInventoryCost = inventoryRows.reduce((s, r) => s + r.costValue, 0);
    const totalInventoryRetail = inventoryRows.reduce((s, r) => s + r.retailValue, 0);
    const grossProfit = grossSales - totalCogs;
    const netProfit = grossProfit - totalExpenses;

    return apiSuccess({
      range: { from: fromDate.toISOString(), to: toDate.toISOString() },
      pnl: {
        grossSales: Number(grossSales.toFixed(2)),
        totalDiscount: Number(totalDiscount.toFixed(2)),
        totalTax: Number(totalTax.toFixed(2)),
        totalCogs: Number(totalCogs.toFixed(2)),
        grossProfit: Number(grossProfit.toFixed(2)),
        totalExpenses: Number(totalExpenses.toFixed(2)),
        netProfit: Number(netProfit.toFixed(2)),
        orderCount: orders.length,
      },
      salesRows,
      expenseBreakdown,
      inventorySummary: {
        totalUnits: inventoryRows.reduce((s, r) => s + r.remainingQty, 0),
        totalInventoryCost: Number(totalInventoryCost.toFixed(2)),
        totalInventoryRetail: Number(totalInventoryRetail.toFixed(2)),
      },
      inventoryRows,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
