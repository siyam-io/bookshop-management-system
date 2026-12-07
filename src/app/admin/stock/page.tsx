"use client";

import * as React from "react";
import { Plus, SlidersHorizontal, Search } from "lucide-react";
import { PageHeader } from "@/components/features/page-header";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { DataTable, type Column } from "@/components/ui/data-table";
import { StatusTag } from "@/components/ui/status-tag";
import { formatBDT, formatDate, formatDateTime, generateBatchNumber } from "@/lib/utils";
import { toast } from "@/store/toast";

interface BatchRow {
  id: string;
  bookId: string;
  batchNumber: string;
  costPrice: number;
  sellingPrice: number;
  initialQty: number;
  remainingQty: number;
  receivedDate: string;
  supplierName: string | null;
  book: { id: string; title: string; isbn: string; author: string };
}

interface AdjustmentRow {
  id: string;
  quantityChange: number;
  reason: string;
  notes: string | null;
  createdAt: string;
  book: { title: string; isbn: string };
  batch: { batchNumber: string };
  user: { name: string } | null;
}

interface BookOption {
  id: string;
  title: string;
  price: number;
}

export default function StockBatchesPage() {
  const [batches, setBatches] = React.useState<BatchRow[]>([]);
  const [adjustments, setAdjustments] = React.useState<AdjustmentRow[]>([]);
  const [books, setBooks] = React.useState<BookOption[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");

  const [batchModal, setBatchModal] = React.useState(false);
  const [adjustModal, setAdjustModal] = React.useState<BatchRow | null>(null);
  const [saving, setSaving] = React.useState(false);

  const [newBatch, setNewBatch] = React.useState({
    bookId: "",
    batchNumber: "",
    costPrice: "",
    sellingPrice: "",
    initialQty: "10",
    supplierName: "",
  });

  const [adjustForm, setAdjustForm] = React.useState({
    quantityChange: "0",
    reason: "Physical count reconciliation",
    notes: "",
  });

  const loadData = React.useCallback(async () => {
    setLoading(true);
    try {
      const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
      const res = await fetch(`/api/admin/stock${qs}`);
      const json = await res.json();
      if (json.success) {
        setBatches(json.data.batches);
        setAdjustments(json.data.adjustments);
      }
    } finally {
      setLoading(false);
    }
  }, [search]);

  React.useEffect(() => {
    fetch("/api/admin/books?limit=100")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) {
          setBooks(j.data);
          if (j.data.length > 0) {
            setNewBatch((prev) => ({
              ...prev,
              bookId: j.data[0].id,
              sellingPrice: String(j.data[0].effectivePrice),
            }));
          }
        }
      });
  }, []);

  React.useEffect(() => {
    const t = setTimeout(loadData, 200);
    return () => clearTimeout(t);
  }, [loadData]);

  async function handleAddBatch(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newBatch,
          costPrice: Number(newBatch.costPrice),
          sellingPrice: Number(newBatch.sellingPrice),
          initialQty: Number(newBatch.initialQty),
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast(json.error || "Could not create stock batch.", "error");
        return;
      }
      toast("Stock batch added.", "success");
      setBatchModal(false);
      loadData();
    } finally {
      setSaving(false);
    }
  }

  async function handleAdjust(e: React.FormEvent) {
    e.preventDefault();
    if (!adjustModal) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/stock/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batchId: adjustModal.id,
          quantityChange: Number(adjustForm.quantityChange),
          reason: adjustForm.reason,
          notes: adjustForm.notes,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast(json.error || "Adjustment failed.", "error");
        return;
      }
      toast("Stock batch adjusted and logged.", "success");
      setAdjustModal(null);
      loadData();
    } finally {
      setSaving(false);
    }
  }

  const batchColumns: Column<BatchRow>[] = [
    {
      key: "batchNumber",
      header: "Batch #",
      className: "font-mono text-xs font-medium whitespace-nowrap",
      render: (r) => r.batchNumber,
    },
    {
      key: "book",
      header: "Book",
      render: (r) => (
        <div>
          <p className="font-medium">{r.book.title}</p>
          <p className="font-mono text-[11px] text-[#78716A] dark:text-[#8E8A84]">
            {r.book.isbn}
          </p>
        </div>
      ),
    },
    {
      key: "cost",
      header: "Cost Price",
      className: "font-mono tabular-nums",
      render: (r) => formatBDT(r.costPrice),
    },
    {
      key: "selling",
      header: "Selling Price",
      className: "font-mono tabular-nums",
      render: (r) => formatBDT(r.sellingPrice),
    },
    {
      key: "remaining",
      header: "Remaining / Initial",
      render: (r) => (
        <StatusTag
          tone={r.remainingQty === 0 ? "danger" : r.remainingQty <= 5 ? "warning" : "success"}
        >
          {r.remainingQty} / {r.initialQty}
        </StatusTag>
      ),
    },
    {
      key: "received",
      header: "Received",
      className: "text-xs text-[#78716A]",
      render: (r) => formatDate(r.receivedDate),
    },
    {
      key: "actions",
      header: "Adjust",
      headerClassName: "text-right",
      className: "text-right",
      render: (r) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setAdjustForm({
              quantityChange: "0",
              reason: "Physical count reconciliation",
              notes: "",
            });
            setAdjustModal(r);
          }}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
          Adjust
        </Button>
      ),
    },
  ];

  const adjustColumns: Column<AdjustmentRow>[] = [
    {
      key: "date",
      header: "Date",
      className: "text-xs text-[#78716A] whitespace-nowrap",
      render: (r) => formatDateTime(r.createdAt),
    },
    {
      key: "book",
      header: "Book & Batch",
      render: (r) => (
        <div>
          <p className="text-sm font-medium">{r.book.title}</p>
          <p className="font-mono text-[11px] text-[#78716A]">{r.batch.batchNumber}</p>
        </div>
      ),
    },
    {
      key: "change",
      header: "Change",
      render: (r) => (
        <StatusTag tone={r.quantityChange > 0 ? "success" : "danger"}>
          {r.quantityChange > 0 ? `+${r.quantityChange}` : r.quantityChange}
        </StatusTag>
      ),
    },
    {
      key: "reason",
      header: "Reason",
      render: (r) => <span className="text-xs">{r.reason}</span>,
    },
    {
      key: "user",
      header: "Recorded By",
      className: "text-xs text-[#78716A]",
      render: (r) => r.user?.name || "System",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock & Batches"
        description="Batch-level cost/selling tracking, FIFO inventory levels, and audited stock adjustments."
        actions={
          <Button
            size="sm"
            onClick={() => {
              setNewBatch((prev) => ({ ...prev, batchNumber: generateBatchNumber() }));
              setBatchModal(true);
            }}
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
            Add Stock Batch
          </Button>
        }
      />

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#78716A]" strokeWidth={1.75} />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search batch number, title, or ISBN..."
          className="pl-9"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active Stock Batches</CardTitle>
        </CardHeader>
        <DataTable
          columns={batchColumns}
          data={batches}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle="No stock batches found"
        />
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Stock Adjustment Logs</CardTitle>
        </CardHeader>
        <DataTable
          columns={adjustColumns}
          data={adjustments}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle="No adjustments logged yet"
          emptyDescription="Manual stock corrections will appear here with staff attribution."
        />
      </Card>

      <Modal
        open={batchModal}
        onClose={() => setBatchModal(false)}
        title="Add Stock Batch"
        description="Record a new batch directly into inventory."
      >
        <form onSubmit={handleAddBatch} className="space-y-4">
          <Select
            label="Book"
            value={newBatch.bookId}
            onChange={(e) => setNewBatch({ ...newBatch, bookId: e.target.value })}
            options={books.map((b) => ({ label: b.title, value: b.id }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Batch Number"
              required
              value={newBatch.batchNumber}
              onChange={(e) => setNewBatch({ ...newBatch, batchNumber: e.target.value })}
            />
            <Input
              label="Quantity"
              type="number"
              min={1}
              required
              value={newBatch.initialQty}
              onChange={(e) => setNewBatch({ ...newBatch, initialQty: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Cost Price (BDT)"
              type="number"
              step="0.01"
              required
              value={newBatch.costPrice}
              onChange={(e) => setNewBatch({ ...newBatch, costPrice: e.target.value })}
            />
            <Input
              label="Selling Price (BDT)"
              type="number"
              step="0.01"
              required
              value={newBatch.sellingPrice}
              onChange={(e) => setNewBatch({ ...newBatch, sellingPrice: e.target.value })}
            />
          </div>
          <Input
            label="Supplier Name"
            value={newBatch.supplierName}
            onChange={(e) => setNewBatch({ ...newBatch, supplierName: e.target.value })}
            placeholder="Optional"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setBatchModal(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Batch
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(adjustModal)}
        onClose={() => setAdjustModal(null)}
        title={adjustModal ? `Adjust Batch ${adjustModal.batchNumber}` : "Adjust Batch"}
        description={
          adjustModal
            ? `${adjustModal.book.title} · Current remaining: ${adjustModal.remainingQty}`
            : undefined
        }
      >
        <form onSubmit={handleAdjust} className="space-y-4">
          <Input
            label="Quantity Change (+ to add, - to deduct)"
            type="number"
            required
            value={adjustForm.quantityChange}
            onChange={(e) =>
              setAdjustForm({ ...adjustForm, quantityChange: e.target.value })
            }
          />
          <Input
            label="Reason"
            required
            value={adjustForm.reason}
            onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })}
            placeholder="e.g. Damaged copy, recount correction, return"
          />
          <Input
            label="Notes"
            value={adjustForm.notes}
            onChange={(e) => setAdjustForm({ ...adjustForm, notes: e.target.value })}
            placeholder="Optional reference note"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAdjustModal(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Apply Adjustment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
