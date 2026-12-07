"use client";

import * as React from "react";
import { Search, History } from "lucide-react";
import { PageHeader } from "@/components/features/page-header";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { DataTable, type Column } from "@/components/ui/data-table";
import { StatusTag, getOrderStatusTone } from "@/components/ui/status-tag";
import { formatBDT, formatDate } from "@/lib/utils";

interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  createdAt: string;
  orderCount: number;
  lifetimeSpend: number;
  orders: Array<{
    id: string;
    orderNumber: string;
    channel: string;
    status: string;
    paymentStatus: string;
    total: number;
    createdAt: string;
  }>;
}

export default function CustomersPage() {
  const [customers, setCustomers] = React.useState<CustomerRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [selected, setSelected] = React.useState<CustomerRow | null>(null);

  const loadCustomers = React.useCallback(async () => {
    setLoading(true);
    try {
      const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
      const res = await fetch(`/api/admin/customers${qs}`);
      const json = await res.json();
      if (json.success) setCustomers(json.data);
    } finally {
      setLoading(false);
    }
  }, [search]);

  React.useEffect(() => {
    const t = setTimeout(loadCustomers, 200);
    return () => clearTimeout(t);
  }, [loadCustomers]);

  const columns: Column<CustomerRow>[] = [
    {
      key: "name",
      header: "Customer",
      render: (r) => (
        <div>
          <p className="font-medium">{r.name}</p>
          <p className="text-xs text-[#78716A]">{r.email}</p>
        </div>
      ),
    },
    {
      key: "contact",
      header: "Phone & Address",
      render: (r) => (
        <div className="text-xs">
          <p>{r.phone || "—"}</p>
          <p className="line-clamp-1 max-w-xs text-[#78716A]">{r.address || "—"}</p>
        </div>
      ),
    },
    {
      key: "orders",
      header: "Orders",
      className: "font-mono tabular-nums",
      render: (r) => r.orderCount,
    },
    {
      key: "spend",
      header: "Lifetime Spend",
      className: "font-mono tabular-nums font-medium",
      render: (r) => formatBDT(r.lifetimeSpend),
    },
    {
      key: "joined",
      header: "Joined",
      className: "text-xs text-[#78716A]",
      render: (r) => formatDate(r.createdAt),
    },
    {
      key: "history",
      header: "History",
      headerClassName: "text-right",
      className: "text-right",
      render: (r) => (
        <Button variant="outline" size="sm" onClick={() => setSelected(r)}>
          <History className="h-3.5 w-3.5" strokeWidth={1.75} />
          Orders
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Reader directory with lifetime purchase value, contact records, and order history."
      />

      <div className="relative mb-4 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#78716A]" strokeWidth={1.75} />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer name, email, or phone..."
          className="pl-9"
        />
      </div>

      <Card>
        <DataTable
          columns={columns}
          data={customers}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle="No customers found"
        />
      </Card>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Order History — ${selected.name}` : "Order History"}
        description={selected ? `${selected.email} · Lifetime spend ${formatBDT(selected.lifetimeSpend)}` : undefined}
        size="lg"
      >
        {selected && (
          <div className="space-y-3">
            {selected.orders.length === 0 ? (
              <p className="text-sm text-[#78716A]">No orders placed yet.</p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E5DFD5] bg-[#FAF8F5] dark:border-[#2A2E34] dark:bg-[#141517]">
                  <tr>
                    <th className="px-3 py-2 uppercase text-[#78716A]">Order #</th>
                    <th className="px-3 py-2 uppercase text-[#78716A]">Channel</th>
                    <th className="px-3 py-2 uppercase text-[#78716A]">Status</th>
                    <th className="px-3 py-2 text-right uppercase text-[#78716A]">Total</th>
                    <th className="px-3 py-2 text-right uppercase text-[#78716A]">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE8DF] dark:divide-[#262A30]">
                  {selected.orders.map((o) => (
                    <tr key={o.id}>
                      <td className="px-3 py-2.5 font-mono font-medium">{o.orderNumber}</td>
                      <td className="px-3 py-2.5">{o.channel}</td>
                      <td className="px-3 py-2.5">
                        <StatusTag tone={getOrderStatusTone(o.status)}>{o.status}</StatusTag>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                        {formatBDT(o.total)}
                      </td>
                      <td className="px-3 py-2.5 text-right text-[#78716A]">
                        {formatDate(o.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
