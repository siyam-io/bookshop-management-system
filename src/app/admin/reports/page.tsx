"use client";

import * as React from "react";
import { Download } from "lucide-react";
import { PageHeader } from "@/components/features/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { csvEscape, formatBDT, formatDate } from "@/lib/utils";

interface ReportsPayload {
  pnl: {
    grossSales: number;
    totalDiscount: number;
    totalTax: number;
    totalCogs: number;
    grossProfit: number;
    totalExpenses: number;
    netProfit: number;
    orderCount: number;
  };
  salesRows: Array<{
    orderNumber: string;
    date: string;
    channel: string;
    customerName: string;
    paymentMethod: string;
    status: string;
    total: number;
    cogs: number;
    grossMargin: number;
  }>;
  expenseBreakdown: Array<{ category: string; amount: number }>;
  inventorySummary: {
    totalUnits: number;
    totalInventoryCost: number;
    totalInventoryRetail: number;
  };
  inventoryRows: Array<{
    batchNumber: string;
    title: string;
    isbn: string;
    remainingQty: number;
    costPrice: number;
    sellingPrice: number;
    costValue: number;
    retailValue: number;
  }>;
}

export default function ReportsPage() {
  const [from, setFrom] = React.useState(
    new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10)
  );
  const [to, setTo] = React.useState(new Date().toISOString().slice(0, 10));
  const [tab, setTab] = React.useState<"pnl" | "sales" | "inventory" | "expenses">("pnl");
  const [data, setData] = React.useState<ReportsPayload | null>(null);
  const [loading, setLoading] = React.useState(true);

  const loadReports = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/reports?from=${from}&to=${to}`);
      const json = await res.json();
      if (json.success) setData(json.data);
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  React.useEffect(() => {
    loadReports();
  }, [loadReports]);

  function downloadCsv(filename: string, headers: string[], rows: unknown[][]) {
    const csv = [
      headers.map(csvEscape).join(","),
      ...rows.map((r) => r.map(csvEscape).join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleExport() {
    if (!data) return;
    if (tab === "sales") {
      downloadCsv(
        `sales-report-${from}-to-${to}.csv`,
        ["Order #", "Date", "Channel", "Customer", "Payment", "Status", "Total", "COGS", "Gross Margin"],
        data.salesRows.map((r) => [
          r.orderNumber,
          formatDate(r.date),
          r.channel,
          r.customerName,
          r.paymentMethod,
          r.status,
          r.total,
          r.cogs,
          r.grossMargin,
        ])
      );
    } else if (tab === "inventory") {
      downloadCsv(
        `inventory-valuation-${to}.csv`,
        ["Batch #", "Title", "ISBN", "Units", "Unit Cost", "Selling Price", "Cost Value", "Retail Value"],
        data.inventoryRows.map((r) => [
          r.batchNumber,
          r.title,
          r.isbn,
          r.remainingQty,
          r.costPrice,
          r.sellingPrice,
          r.costValue,
          r.retailValue,
        ])
      );
    } else if (tab === "expenses") {
      downloadCsv(
        `expense-breakdown-${from}-to-${to}.csv`,
        ["Category", "Amount"],
        data.expenseBreakdown.map((r) => [r.category, r.amount])
      );
    } else {
      downloadCsv(
        `profit-loss-${from}-to-${to}.csv`,
        ["Metric", "Amount (BDT)"],
        [
          ["Gross Sales", data.pnl.grossSales],
          ["Cost of Goods Sold (COGS)", data.pnl.totalCogs],
          ["Gross Profit", data.pnl.grossProfit],
          ["Operating Expenses", data.pnl.totalExpenses],
          ["Net Profit", data.pnl.netProfit],
        ]
      );
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financial & Inventory Reports"
        description="Filterable analytical statements covering Sales, Profit & Loss, Inventory Valuation, and Expenses."
        actions={
          <Button variant="outline" size="sm" onClick={handleExport} disabled={!data}>
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
            Export CSV
          </Button>
        }
      />

      {/* Date Range + Tabs */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap gap-1.5 rounded-md border border-[#E5DFD5] bg-white p-1 dark:border-[#2A2E34] dark:bg-[#1B1D20]">
          {[
            { id: "pnl", label: "Profit & Loss" },
            { id: "sales", label: "Sales Report" },
            { id: "inventory", label: "Inventory Valuation" },
            { id: "expenses", label: "Expense Breakdown" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                tab === t.id
                  ? "bg-[#181614] text-[#FAF8F5] dark:bg-[#F1EFEA] dark:text-[#141517]"
                  : "text-[#4A453F] hover:bg-[#F3EFE8] dark:text-[#A8A39B] dark:hover:bg-[#23262A]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-end gap-2">
          <Input label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Input label="To" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>

      {loading || !data ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-[#78716A]">
            Compiling financial statements...
          </CardContent>
        </Card>
      ) : (
        <>
          {tab === "pnl" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Profit &amp; Loss Statement</CardTitle>
                  <span className="font-mono text-xs text-[#78716A]">
                    {data.pnl.orderCount} orders
                  </span>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  {[
                    { label: "Gross Sales Revenue", value: data.pnl.grossSales },
                    { label: "Cost of Goods Sold (COGS)", value: -data.pnl.totalCogs },
                    { label: "Gross Profit", value: data.pnl.grossProfit, bold: true },
                    { label: "Operational Expenses", value: -data.pnl.totalExpenses },
                    { label: "Net Profit / (Loss)", value: data.pnl.netProfit, bold: true, highlight: true },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className={`flex justify-between py-2 ${
                        row.bold ? "border-t border-[#E5DFD5] font-semibold dark:border-[#2A2E34]" : ""
                      }`}
                    >
                      <span>{row.label}</span>
                      <span
                        className={`font-mono tabular-nums ${
                          row.highlight
                            ? row.value >= 0
                              ? "text-emerald-700 dark:text-emerald-400"
                              : "text-red-700 dark:text-red-400"
                            : ""
                        }`}
                      >
                        {formatBDT(row.value)}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Inventory Asset Snapshot</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between py-2">
                    <span>Units on Hand</span>
                    <span className="font-mono tabular-nums">
                      {data.inventorySummary.totalUnits} copies
                    </span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span>Inventory Cost Value</span>
                    <span className="font-mono tabular-nums">
                      {formatBDT(data.inventorySummary.totalInventoryCost)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#E5DFD5] py-2 font-semibold dark:border-[#2A2E34]">
                    <span>Projected Retail Value</span>
                    <span className="font-mono tabular-nums">
                      {formatBDT(data.inventorySummary.totalInventoryRetail)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {tab === "sales" && (
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E5DFD5] bg-[#FAF8F5] dark:border-[#2A2E34] dark:bg-[#141517]">
                    <tr>
                      <th className="px-4 py-3 uppercase text-[#78716A]">Order #</th>
                      <th className="px-4 py-3 uppercase text-[#78716A]">Date</th>
                      <th className="px-4 py-3 uppercase text-[#78716A]">Channel</th>
                      <th className="px-4 py-3 uppercase text-[#78716A]">Customer</th>
                      <th className="px-4 py-3 text-right uppercase text-[#78716A]">Revenue</th>
                      <th className="px-4 py-3 text-right uppercase text-[#78716A]">COGS</th>
                      <th className="px-4 py-3 text-right uppercase text-[#78716A]">Margin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE8DF] dark:divide-[#262A30]">
                    {data.salesRows.map((r) => (
                      <tr key={r.orderNumber}>
                        <td className="px-4 py-3 font-mono font-medium">{r.orderNumber}</td>
                        <td className="px-4 py-3 text-[#78716A]">{formatDate(r.date)}</td>
                        <td className="px-4 py-3">{r.channel}</td>
                        <td className="px-4 py-3">{r.customerName}</td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">
                          {formatBDT(r.total)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-[#78716A]">
                          {formatBDT(r.cogs)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums font-medium">
                          {formatBDT(r.grossMargin)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {tab === "inventory" && (
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E5DFD5] bg-[#FAF8F5] dark:border-[#2A2E34] dark:bg-[#141517]">
                    <tr>
                      <th className="px-4 py-3 uppercase text-[#78716A]">Batch #</th>
                      <th className="px-4 py-3 uppercase text-[#78716A]">Title</th>
                      <th className="px-4 py-3 text-right uppercase text-[#78716A]">Units</th>
                      <th className="px-4 py-3 text-right uppercase text-[#78716A]">Unit Cost</th>
                      <th className="px-4 py-3 text-right uppercase text-[#78716A]">Cost Value</th>
                      <th className="px-4 py-3 text-right uppercase text-[#78716A]">Retail Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE8DF] dark:divide-[#262A30]">
                    {data.inventoryRows.map((r) => (
                      <tr key={`${r.batchNumber}-${r.isbn}`}>
                        <td className="px-4 py-3 font-mono font-medium">{r.batchNumber}</td>
                        <td className="px-4 py-3">{r.title}</td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">
                          {r.remainingQty}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">
                          {formatBDT(r.costPrice)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">
                          {formatBDT(r.costValue)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums font-medium">
                          {formatBDT(r.retailValue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {tab === "expenses" && (
            <Card>
              <CardHeader>
                <CardTitle>Expenses by Category</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.expenseBreakdown.length === 0 ? (
                  <p className="text-sm text-[#78716A]">No expenses in selected range.</p>
                ) : (
                  data.expenseBreakdown.map((item) => (
                    <div
                      key={item.category}
                      className="flex items-center justify-between border-b border-[#EDE8DF] py-2.5 text-sm last:border-none dark:border-[#262A30]"
                    >
                      <span>{item.category}</span>
                      <span className="font-mono font-medium tabular-nums">
                        {formatBDT(item.amount)}
                      </span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
