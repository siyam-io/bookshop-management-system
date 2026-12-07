"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/features/page-header";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DataTable, type Column } from "@/components/ui/data-table";
import { StatusTag } from "@/components/ui/status-tag";
import { formatDateTime } from "@/lib/utils";

interface ActivityRow {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  description: string;
  createdAt: string;
  user: { id: string; name: string; email: string; role: string } | null;
}

export default function ActivityLogsPage() {
  const [logs, setLogs] = React.useState<ActivityRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [entityType, setEntityType] = React.useState("");

  const loadLogs = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (entityType) params.set("entityType", entityType);
      params.set("limit", "60");

      const res = await fetch(`/api/admin/activity-logs?${params.toString()}`);
      const json = await res.json();
      if (json.success) setLogs(json.data);
    } finally {
      setLoading(false);
    }
  }, [search, entityType]);

  React.useEffect(() => {
    const t = setTimeout(loadLogs, 200);
    return () => clearTimeout(t);
  }, [loadLogs]);

  const columns: Column<ActivityRow>[] = [
    {
      key: "time",
      header: "Timestamp",
      className: "font-mono text-xs text-[#78716A] whitespace-nowrap",
      render: (r) => formatDateTime(r.createdAt),
    },
    {
      key: "actor",
      header: "Actor",
      render: (r) => (
        <div>
          <p className="text-sm font-medium">{r.user?.name || "System"}</p>
          {r.user && (
            <p className="font-mono text-[10px] uppercase text-[#78716A]">
              {r.user.role.replace("_", " ")}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "action",
      header: "Action",
      render: (r) => <StatusTag tone="neutral">{r.action}</StatusTag>,
    },
    {
      key: "entity",
      header: "Module",
      className: "font-mono text-xs text-[#78716A]",
      render: (r) => r.entityType,
    },
    {
      key: "description",
      header: "Audit Details",
      render: (r) => <span className="text-sm">{r.description}</span>,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Activity Logs"
        description="Immutable audit trail recording every administrative mutation across the bookstore."
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#78716A]" strokeWidth={1.75} />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by staff name, action, or description..."
            className="pl-9"
          />
        </div>
        <Select
          value={entityType}
          onChange={(e) => setEntityType(e.target.value)}
          options={[
            { label: "All Modules", value: "" },
            { label: "Books", value: "BOOK" },
            { label: "Categories", value: "CATEGORY" },
            { label: "Stock Batches", value: "STOCK_BATCH" },
            { label: "Purchase Orders", value: "PURCHASE_ORDER" },
            { label: "Orders & POS", value: "ORDER" },
            { label: "Expenses", value: "EXPENSE" },
            { label: "Staff", value: "STAFF" },
            { label: "Settings", value: "SETTINGS" },
          ]}
        />
      </div>

      <Card>
        <DataTable
          columns={columns}
          data={logs}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle="No activity recorded"
        />
      </Card>
    </div>
  );
}
