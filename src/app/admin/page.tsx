"use client";

import * as React from "react";
import Link from "next/link";
import {
  TrendingUp,
  Wallet,
  AlertTriangle,
  ShoppingBag,
  ArrowUpRight,
  Plus,
  ScanLine,
} from "lucide-react";
import { PageHeader } from "@/components/features/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusTag, getOrderStatusTone } from "@/components/ui/status-tag";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT, formatDateTime } from "@/lib/utils";

interface DashboardData {
  kpis: {
    todaySales: number;
    totalRevenue: number;
    lowStockCount: number;
    activeOrders: number;
    totalBooks: number;
  };
  salesTrend: Array<{ date: string; label: string; revenue: number }>;
  lowStockBooks: Array<{
    id: string;
    title: string;
    isbn: string;
    author: string;
    totalStock: number;
  }>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    channel: string;
    status: string;
    paymentMethod: string;
    paymentStatus: string;
    customerName: string;
    total: number;
    createdAt: string;
  }>;
}

export default function AdminDashboardPage() {
  const [data, setData] = React.useState<DashboardData | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetch("/api/admin/dashboard")
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setData(json.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const maxRevenue = React.useMemo(() => {
    if (!data) return 1;
    return Math.max(1, ...data.salesTrend.map((d) => d.revenue));
  }, [data]);

  return (
    <div>
      <PageHeader
        title="Executive Overview"
        description="Daily retail performance, stock health, and recent bookstore transactions."
        actions={
          <>
            <Link href="/admin/books/new">
              <Button variant="outline" size="sm">
                <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                Add Book
              </Button>
            </Link>
            <Link href="/admin/pos">
              <Button size="sm">
                <ScanLine className="h-3.5 w-3.5" strokeWidth={1.75} />
                New POS Sale
              </Button>
            </Link>
          </>
        }
      />

      {/* KPI Grid */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Today's Sales",
            value: data ? formatBDT(data.kpis.todaySales) : null,
            sub: "Online + Walk-in POS",
            icon: TrendingUp,
          },
          {
            label: "Total Revenue",
            value: data ? formatBDT(data.kpis.totalRevenue) : null,
            sub: "Cumulative non-cancelled",
            icon: Wallet,
          },
          {
            label: "Low Stock Alerts",
            value: data ? String(data.kpis.lowStockCount) : null,
            sub: "Titles with 5 or fewer units",
            icon: AlertTriangle,
            highlight: (data?.kpis.lowStockCount ?? 0) > 0,
          },
          {
            label: "Active Orders",
            value: data ? String(data.kpis.activeOrders) : null,
            sub: `${data?.kpis.totalBooks ?? 0} active catalog titles`,
            icon: ShoppingBag,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#78716A] dark:text-[#8E8A84]">
                    {kpi.label}
                  </p>
                  <Icon
                    className={`h-4 w-4 ${
                      kpi.highlight
                        ? "text-[#8C3B2B] dark:text-[#C86B56]"
                        : "text-[#78716A] dark:text-[#8E8A84]"
                    }`}
                    strokeWidth={1.75}
                  />
                </div>
                {loading ? (
                  <Skeleton className="mt-3 h-7 w-28" />
                ) : (
                  <p className="mt-2.5 font-mono text-2xl font-semibold tabular-nums text-[#181614] dark:text-[#F1EFEA]">
                    {kpi.value}
                  </p>
                )}
                <p className="mt-1 text-xs text-[#78716A] dark:text-[#8E8A84]">{kpi.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Chart + Low Stock */}
      <div className="mb-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>7-Day Sales Trend</CardTitle>
              <p className="mt-0.5 text-xs text-[#78716A] dark:text-[#9B968E]">
                Combined daily revenue across Online Storefront and POS Counter
              </p>
            </div>
            <Link
              href="/admin/reports"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#8C3B2B] hover:underline dark:text-[#C86B56]"
            >
              Full Reports
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex h-52 items-end gap-4 pt-6">
                {Array.from({ length: 7 }).map((_, i) => (
                  <Skeleton key={i} className="h-32 flex-1" />
                ))}
              </div>
            ) : (
              <div className="flex h-56 items-end justify-between gap-3 pt-6">
                {data?.salesTrend.map((point) => {
                  const pct = Math.max(4, Math.round((point.revenue / maxRevenue) * 100));
                  return (
                    <div
                      key={point.date}
                      className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
                    >
                      <span className="font-mono text-[11px] tabular-nums text-[#78716A] opacity-80 group-hover:text-[#181614] dark:text-[#9B968E] dark:group-hover:text-[#F1EFEA]">
                        {point.revenue > 0 ? formatBDT(point.revenue) : "৳0"}
                      </span>
                      <div className="flex h-36 w-full items-end rounded-sm bg-[#F3EFE8] p-1 dark:bg-[#23262A]">
                        <div
                          className="w-full rounded-sm bg-[#181614] transition-all group-hover:bg-[#8C3B2B] dark:bg-[#E5E2DC] dark:group-hover:bg-[#C86B56]"
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-[#78716A] dark:text-[#8E8A84]">
                        {point.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Low Stock Watchlist</CardTitle>
            <Link
              href="/admin/purchases"
              className="text-xs font-medium text-[#8C3B2B] hover:underline dark:text-[#C86B56]"
            >
              Restock
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="space-y-3 p-5">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : data && data.lowStockBooks.length > 0 ? (
              <ul className="divide-y divide-[#EDE8DF] dark:divide-[#262A30]">
                {data.lowStockBooks.map((book) => (
                  <li
                    key={book.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#181614] dark:text-[#F1EFEA]">
                        {book.title}
                      </p>
                      <p className="truncate font-mono text-[11px] text-[#78716A] dark:text-[#8E8A84]">
                        {book.isbn}
                      </p>
                    </div>
                    <StatusTag tone={book.totalStock === 0 ? "danger" : "warning"}>
                      {book.totalStock} left
                    </StatusTag>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="p-5 text-sm text-[#78716A] dark:text-[#9B968E]">
                All active titles are well stocked.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <Link
            href="/admin/sales"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#8C3B2B] hover:underline dark:text-[#C86B56]"
          >
            View All Sales
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5DFD5] bg-[#FAF8F5] dark:border-[#2A2E34] dark:bg-[#141517]">
                <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wider text-[#78716A]">
                  Order #
                </th>
                <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wider text-[#78716A]">
                  Customer
                </th>
                <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wider text-[#78716A]">
                  Channel
                </th>
                <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wider text-[#78716A]">
                  Status
                </th>
                <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wider text-[#78716A]">
                  Payment
                </th>
                <th className="px-5 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-[#78716A]">
                  Total
                </th>
                <th className="px-5 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-[#78716A]">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE8DF] dark:divide-[#262A30]">
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td colSpan={7} className="px-5 py-3.5">
                        <Skeleton className="h-4 w-full" />
                      </td>
                    </tr>
                  ))
                : data?.recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-[#FAF8F5]/80 dark:hover:bg-[#23262A]/60"
                    >
                      <td className="px-5 py-3 font-mono text-xs font-medium">
                        {order.orderNumber}
                      </td>
                      <td className="px-5 py-3">{order.customerName}</td>
                      <td className="px-5 py-3">
                        <StatusTag tone="neutral">{order.channel}</StatusTag>
                      </td>
                      <td className="px-5 py-3">
                        <StatusTag tone={getOrderStatusTone(order.status)}>
                          {order.status}
                        </StatusTag>
                      </td>
                      <td className="px-5 py-3">
                        <StatusTag tone={getOrderStatusTone(order.paymentStatus)}>
                          {order.paymentMethod} · {order.paymentStatus}
                        </StatusTag>
                      </td>
                      <td className="px-5 py-3 text-right font-mono tabular-nums font-medium">
                        {formatBDT(order.total)}
                      </td>
                      <td className="px-5 py-3 text-right text-xs text-[#78716A] dark:text-[#9B968E]">
                        {formatDateTime(order.createdAt)}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
