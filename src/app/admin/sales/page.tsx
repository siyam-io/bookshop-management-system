"use client";

import * as React from "react";
import { Search, FileText, Printer } from "lucide-react";
import { PageHeader } from "@/components/features/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { DataTable, type Column } from "@/components/ui/data-table";
import { StatusTag, getOrderStatusTone } from "@/components/ui/status-tag";
import { formatBDT, formatDateTime } from "@/lib/utils";
import { toast } from "@/store/toast";

interface OrderRow {
  id: string;
  orderNumber: string;
  channel: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  discount: number;
  tax: number;
  shippingCost: number;
  total: number;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  shippingAddress: string | null;
  shippingCity: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    titleSnapshot: string;
    isbnSnapshot: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>;
}

export default function AllSalesPage() {
  const [orders, setOrders] = React.useState<OrderRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [channelFilter, setChannelFilter] = React.useState("");
  const [selectedOrder, setSelectedOrder] = React.useState<OrderRow | null>(null);
  const [updatingId, setUpdatingId] = React.useState<string | null>(null);

  const loadOrders = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      if (channelFilter) params.set("channel", channelFilter);
      params.set("limit", "50");

      const res = await fetch(`/api/admin/sales?${params.toString()}`);
      const json = await res.json();
      if (json.success) setOrders(json.data);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, channelFilter]);

  React.useEffect(() => {
    const t = setTimeout(loadOrders, 200);
    return () => clearTimeout(t);
  }, [loadOrders]);

  async function updateOrder(
    orderId: string,
    patch: { status?: string; paymentStatus?: string }
  ) {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/admin/sales/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = await res.json();
      if (!json.success) {
        toast(json.error || "Could not update order.", "error");
        return;
      }
      toast("Order updated.", "success");
      loadOrders();
    } finally {
      setUpdatingId(null);
    }
  }

  const columns: Column<OrderRow>[] = [
    {
      key: "orderNumber",
      header: "Order #",
      className: "font-mono text-xs font-medium whitespace-nowrap",
      render: (r) => r.orderNumber,
    },
    {
      key: "customer",
      header: "Customer",
      render: (r) => (
        <div>
          <p className="font-medium">{r.customerName}</p>
          <p className="text-xs text-[#78716A]">{r.customerPhone || r.customerEmail || "—"}</p>
        </div>
      ),
    },
    {
      key: "channel",
      header: "Channel",
      render: (r) => <StatusTag tone="neutral">{r.channel}</StatusTag>,
    },
    {
      key: "status",
      header: "Order Status",
      render: (r) => (
        <select
          disabled={updatingId === r.id}
          value={r.status}
          onChange={(e) => updateOrder(r.id, { status: e.target.value })}
          className="rounded border border-[#D8D1C5] bg-white px-2 py-1 font-mono text-[11px] uppercase dark:border-[#2E3238] dark:bg-[#1B1D20]"
        >
          <option value="PENDING">PENDING</option>
          <option value="PROCESSING">PROCESSING</option>
          <option value="SHIPPED">SHIPPED</option>
          <option value="DELIVERED">DELIVERED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      ),
    },
    {
      key: "payment",
      header: "Payment",
      render: (r) => (
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[11px] text-[#78716A]">{r.paymentMethod}</span>
          <StatusTag tone={getOrderStatusTone(r.paymentStatus)}>{r.paymentStatus}</StatusTag>
        </div>
      ),
    },
    {
      key: "total",
      header: "Total",
      headerClassName: "text-right",
      className: "text-right font-mono tabular-nums font-medium",
      render: (r) => formatBDT(r.total),
    },
    {
      key: "date",
      header: "Date",
      className: "text-xs text-[#78716A] whitespace-nowrap",
      render: (r) => formatDateTime(r.createdAt),
    },
    {
      key: "invoice",
      header: "Invoice",
      headerClassName: "text-right",
      className: "text-right",
      render: (r) => (
        <Button variant="outline" size="sm" onClick={() => setSelectedOrder(r)}>
          <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
          Invoice
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="All Sales"
        description="Unified order ledger spanning Online Storefront and POS Counter transactions."
      />

      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#78716A]" strokeWidth={1.75} />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order number, customer name, phone, or email..."
            className="pl-9"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[
            { label: "All Statuses", value: "" },
            { label: "Pending", value: "PENDING" },
            { label: "Processing", value: "PROCESSING" },
            { label: "Shipped", value: "SHIPPED" },
            { label: "Delivered", value: "DELIVERED" },
            { label: "Cancelled", value: "CANCELLED" },
          ]}
        />
        <Select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          options={[
            { label: "All Channels", value: "" },
            { label: "Online Storefront", value: "ONLINE" },
            { label: "POS Counter", value: "POS" },
          ]}
        />
      </div>

      <Card>
        <DataTable
          columns={columns}
          data={orders}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle="No sales records found"
        />
      </Card>

      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Invoice ${selectedOrder.orderNumber}` : "Invoice"}
        size="lg"
      >
        {selectedOrder && (
          <div className="space-y-5">
            <div className="flex flex-wrap justify-between gap-4 border-b border-[#EDE8DF] pb-4 dark:border-[#262A30]">
              <div>
                <p className="font-serif text-lg font-semibold">Folio &amp; Spine Bookshop</p>
                <p className="text-xs text-[#78716A]">
                  House 42, Road 11, Banani, Dhaka 1213
                </p>
              </div>
              <div className="text-right text-xs">
                <p className="font-mono font-medium">{selectedOrder.orderNumber}</p>
                <p className="text-[#78716A]">{formatDateTime(selectedOrder.createdAt)}</p>
                <div className="mt-1">
                  <StatusTag tone={getOrderStatusTone(selectedOrder.paymentStatus)}>
                    {selectedOrder.paymentMethod} · {selectedOrder.paymentStatus}
                  </StatusTag>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="uppercase tracking-wider text-[#78716A]">Billed To</p>
                <p className="mt-1 font-medium text-[#181614] dark:text-[#F1EFEA]">
                  {selectedOrder.customerName}
                </p>
                {selectedOrder.customerEmail && <p>{selectedOrder.customerEmail}</p>}
                {selectedOrder.customerPhone && <p>{selectedOrder.customerPhone}</p>}
              </div>
              {selectedOrder.shippingAddress && (
                <div>
                  <p className="uppercase tracking-wider text-[#78716A]">Shipping Address</p>
                  <p className="mt-1">{selectedOrder.shippingAddress}</p>
                  {selectedOrder.shippingCity && <p>{selectedOrder.shippingCity}</p>}
                </div>
              )}
            </div>

            <table className="w-full text-left text-xs">
              <thead className="border-y border-[#E5DFD5] bg-[#FAF8F5] dark:border-[#2A2E34] dark:bg-[#141517]">
                <tr>
                  <th className="px-3 py-2 uppercase text-[#78716A]">Title</th>
                  <th className="px-3 py-2 uppercase text-[#78716A]">Qty</th>
                  <th className="px-3 py-2 text-right uppercase text-[#78716A]">Unit</th>
                  <th className="px-3 py-2 text-right uppercase text-[#78716A]">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE8DF] dark:divide-[#262A30]">
                {selectedOrder.items.map((it) => (
                  <tr key={it.id}>
                    <td className="px-3 py-2.5">
                      <p className="font-medium">{it.titleSnapshot}</p>
                      <p className="font-mono text-[10px] text-[#78716A]">{it.isbnSnapshot}</p>
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums">{it.quantity}</td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                      {formatBDT(it.unitPrice)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums font-medium">
                      {formatBDT(it.totalPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="ml-auto max-w-xs space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-[#78716A]">Subtotal</span>
                <span className="font-mono tabular-nums">{formatBDT(selectedOrder.subtotal)}</span>
              </div>
              {selectedOrder.discount > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#78716A]">Discount</span>
                  <span className="font-mono tabular-nums">
                    -{formatBDT(selectedOrder.discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#78716A]">Tax</span>
                <span className="font-mono tabular-nums">{formatBDT(selectedOrder.tax)}</span>
              </div>
              {selectedOrder.shippingCost > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#78716A]">Shipping</span>
                  <span className="font-mono tabular-nums">
                    {formatBDT(selectedOrder.shippingCost)}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#E5DFD5] pt-2 text-sm font-semibold dark:border-[#2A2E34]">
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatBDT(selectedOrder.total)}</span>
              </div>
            </div>

            <div className="no-print flex justify-between border-t border-[#EDE8DF] pt-4 dark:border-[#262A30]">
              {selectedOrder.paymentStatus !== "PAID" ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    updateOrder(selectedOrder.id, { paymentStatus: "PAID" });
                    setSelectedOrder(null);
                  }}
                >
                  Mark Payment as Paid
                </Button>
              ) : (
                <span />
              )}
              <Button size="sm" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" strokeWidth={1.75} />
                Print Invoice
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
