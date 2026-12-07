"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/features/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { DataTable, type Column } from "@/components/ui/data-table";
import { StatusTag } from "@/components/ui/status-tag";
import { formatBDT, formatDate } from "@/lib/utils";
import { toast } from "@/store/toast";

interface ExpenseRow {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
  vendor: string | null;
  reference: string | null;
  recordedBy: { name: string } | null;
}

const CATEGORIES = [
  { label: "Rent", value: "RENT" },
  { label: "Utilities", value: "UTILITIES" },
  { label: "Packaging", value: "PACKAGING" },
  { label: "Marketing", value: "MARKETING" },
  { label: "Salaries", value: "SALARIES" },
  { label: "Maintenance", value: "MAINTENANCE" },
  { label: "Other", value: "OTHER" },
];

export default function ExpensesPage() {
  const [expenses, setExpenses] = React.useState<ExpenseRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [categoryFilter, setCategoryFilter] = React.useState("");
  const [modalOpen, setModalOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const [form, setForm] = React.useState({
    title: "",
    category: "RENT",
    amount: "",
    date: new Date().toISOString().slice(0, 10),
    vendor: "",
    reference: "",
    notes: "",
  });

  const loadExpenses = React.useCallback(async () => {
    setLoading(true);
    try {
      const qs = categoryFilter ? `?category=${categoryFilter}` : "";
      const res = await fetch(`/api/admin/expenses${qs}`);
      const json = await res.json();
      if (json.success) setExpenses(json.data);
    } finally {
      setLoading(false);
    }
  }, [categoryFilter]);

  React.useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, amount: Number(form.amount) }),
      });
      const json = await res.json();
      if (!json.success) {
        toast(json.error || "Could not record expense.", "error");
        return;
      }
      toast("Operational expense logged.", "success");
      setModalOpen(false);
      setForm({
        title: "",
        category: "RENT",
        amount: "",
        date: new Date().toISOString().slice(0, 10),
        vendor: "",
        reference: "",
        notes: "",
      });
      loadExpenses();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(row: ExpenseRow) {
    if (!confirm(`Delete expense "${row.title}"?`)) return;
    const res = await fetch(`/api/admin/expenses/${row.id}`, { method: "DELETE" });
    const json = await res.json();
    if (!json.success) {
      toast(json.error || "Failed to delete.", "error");
      return;
    }
    toast("Expense deleted.", "success");
    loadExpenses();
  }

  const totalAmount = expenses.reduce((s, e) => s + e.amount, 0);

  const columns: Column<ExpenseRow>[] = [
    {
      key: "date",
      header: "Date",
      className: "text-xs text-[#78716A] whitespace-nowrap",
      render: (r) => formatDate(r.date),
    },
    {
      key: "title",
      header: "Description",
      render: (r) => (
        <div>
          <p className="font-medium">{r.title}</p>
          {r.vendor && <p className="text-xs text-[#78716A]">{r.vendor}</p>}
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      render: (r) => <StatusTag tone="neutral">{r.category}</StatusTag>,
    },
    {
      key: "ref",
      header: "Reference",
      className: "font-mono text-xs text-[#78716A]",
      render: (r) => r.reference || "—",
    },
    {
      key: "amount",
      header: "Amount",
      headerClassName: "text-right",
      className: "text-right font-mono tabular-nums font-medium",
      render: (r) => formatBDT(r.amount),
    },
    {
      key: "actions",
      header: "",
      headerClassName: "text-right",
      className: "text-right",
      render: (r) => (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => handleDelete(r)}
          className="text-red-700 dark:text-red-400"
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Operational Expenses"
        description="Track store rent, utilities, packaging, marketing, and payroll for accurate P&L reporting."
        actions={
          <Button size="sm" onClick={() => setModalOpen(true)}>
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
            Record Expense
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="w-56">
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            options={[{ label: "All Categories", value: "" }, ...CATEGORIES]}
          />
        </div>
        <div className="rounded-md border border-[#E5DFD5] bg-white px-4 py-2 text-xs dark:border-[#2A2E34] dark:bg-[#1B1D20]">
          <span className="uppercase tracking-wider text-[#78716A]">Filtered Total: </span>
          <span className="ml-1 font-mono text-sm font-semibold tabular-nums">
            {formatBDT(totalAmount)}
          </span>
        </div>
      </div>

      <Card>
        <DataTable
          columns={columns}
          data={expenses}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle="No expenses recorded"
        />
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Operational Expense"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Expense Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Monthly Store Rent"
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              options={CATEGORIES}
            />
            <Input
              label="Amount (BDT)"
              type="number"
              step="0.01"
              required
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Date"
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
            <Input
              label="Reference #"
              value={form.reference}
              onChange={(e) => setForm({ ...form, reference: e.target.value })}
              placeholder="Voucher / Receipt #"
            />
          </div>
          <Input
            label="Vendor / Payee"
            value={form.vendor}
            onChange={(e) => setForm({ ...form, vendor: e.target.value })}
            placeholder="Optional"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Expense
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
