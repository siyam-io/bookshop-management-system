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
import { StatusTag, getOrderStatusTone } from "@/components/ui/status-tag";
import { formatBDT, formatDate, generateBatchNumber } from "@/lib/utils";
import { toast } from "@/store/toast";

interface PurchaseRow {
  id: string;
  poNumber: string;
  supplierName: string;
  supplierContact: string | null;
  status: string;
  totalCost: number;
  receivedAt: string | null;
  createdBy: { name: string } | null;
  items: Array<{
    id: string;
    batchNumber: string;
    quantity: number;
    unitCost: number;
    sellingPrice: number;
    book: { id: string; title: string; isbn: string };
  }>;
}

interface BookOption {
  id: string;
  title: string;
  effectivePrice: number;
}

interface DraftItem {
  bookId: string;
  batchNumber: string;
  quantity: string;
  unitCost: string;
  sellingPrice: string;
}

export default function PurchasesPage() {
  const [purchases, setPurchases] = React.useState<PurchaseRow[]>([]);
  const [books, setBooks] = React.useState<BookOption[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const [supplierName, setSupplierName] = React.useState("");
  const [supplierContact, setSupplierContact] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [items, setItems] = React.useState<DraftItem[]>([]);

  const loadPurchases = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/purchases");
      const json = await res.json();
      if (json.success) setPurchases(json.data);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadPurchases();
    fetch("/api/admin/books?limit=100")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setBooks(j.data);
      });
  }, [loadPurchases]);

  function openNewPo() {
    const first = books[0];
    setSupplierName("");
    setSupplierContact("");
    setNotes("");
    setItems(
      first
        ? [
            {
              bookId: first.id,
              batchNumber: generateBatchNumber(),
              quantity: "10",
              unitCost: String(Math.round(first.effectivePrice * 0.65)),
              sellingPrice: String(first.effectivePrice),
            },
          ]
        : []
    );
    setModalOpen(true);
  }

  function addLineItem() {
    const first = books[0];
    if (!first) return;
    setItems((prev) => [
      ...prev,
      {
        bookId: first.id,
        batchNumber: generateBatchNumber(),
        quantity: "10",
        unitCost: String(Math.round(first.effectivePrice * 0.65)),
        sellingPrice: String(first.effectivePrice),
      },
    ]);
  }

  function updateItem(idx: number, patch: Partial<DraftItem>) {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  }

  function removeItem(idx: number) {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplierName,
          supplierContact,
          notes,
          items: items.map((it) => ({
            bookId: it.bookId,
            batchNumber: it.batchNumber,
            quantity: Number(it.quantity),
            unitCost: Number(it.unitCost),
            sellingPrice: Number(it.sellingPrice),
          })),
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast(json.error || "Could not record purchase order.", "error");
        return;
      }
      toast("Purchase order recorded and stock batches updated.", "success");
      setModalOpen(false);
      loadPurchases();
    } finally {
      setSaving(false);
    }
  }

  const draftTotal = items.reduce(
    (sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.unitCost) || 0),
    0
  );

  const columns: Column<PurchaseRow>[] = [
    {
      key: "po",
      header: "PO Number",
      className: "font-mono text-xs font-medium",
      render: (r) => r.poNumber,
    },
    {
      key: "supplier",
      header: "Supplier",
      render: (r) => (
        <div>
          <p className="font-medium">{r.supplierName}</p>
          {r.supplierContact && (
            <p className="text-xs text-[#78716A]">{r.supplierContact}</p>
          )}
        </div>
      ),
    },
    {
      key: "items",
      header: "Items Restocked",
      render: (r) => (
        <div className="space-y-0.5 text-xs">
          {r.items.map((it) => (
            <p key={it.id}>
              {it.book.title}{" "}
              <span className="font-mono text-[#78716A]">
                ×{it.quantity} ({it.batchNumber})
              </span>
            </p>
          ))}
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => <StatusTag tone={getOrderStatusTone(r.status)}>{r.status}</StatusTag>,
    },
    {
      key: "total",
      header: "Total Cost",
      headerClassName: "text-right",
      className: "text-right font-mono tabular-nums font-medium",
      render: (r) => formatBDT(r.totalCost),
    },
    {
      key: "date",
      header: "Received Date",
      headerClassName: "text-right",
      className: "text-right text-xs text-[#78716A]",
      render: (r) => formatDate(r.receivedAt),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Supplier Purchases"
        description="Record vendor purchase orders to automatically restock inventory and create stock batches."
        actions={
          <Button size="sm" onClick={openNewPo}>
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
            New Purchase Order
          </Button>
        }
      />

      <Card>
        <DataTable
          columns={columns}
          data={purchases}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle="No purchase orders yet"
          emptyDescription="Create your first purchase order to restock titles from a supplier."
        />
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Supplier Purchase Order"
        description="Submitting a received purchase order immediately increments stock batches."
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Supplier / Vendor Name"
              required
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              placeholder="e.g. Bengal Book Distributors"
            />
            <Input
              label="Supplier Contact"
              value={supplierContact}
              onChange={(e) => setSupplierContact(e.target.value)}
              placeholder="+880 17..."
            />
          </div>

          <div className="space-y-3 rounded-md border border-[#E5DFD5] bg-[#FAF8F5] p-3.5 dark:border-[#2E3238] dark:bg-[#141517]">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-[#78716A]">
                Line Items
              </p>
              <Button type="button" variant="outline" size="sm" onClick={addLineItem}>
                <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                Add Line
              </Button>
            </div>

            {items.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 rounded border border-[#E5DFD5] bg-white p-3 sm:grid-cols-12 dark:border-[#2A2E34] dark:bg-[#1B1D20]"
              >
                <div className="sm:col-span-4">
                  <Select
                    label="Book"
                    value={item.bookId}
                    onChange={(e) => updateItem(idx, { bookId: e.target.value })}
                    options={books.map((b) => ({ label: b.title, value: b.id }))}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    label="Batch #"
                    required
                    value={item.batchNumber}
                    onChange={(e) => updateItem(idx, { batchNumber: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-1">
                  <Input
                    label="Qty"
                    type="number"
                    min={1}
                    required
                    value={item.quantity}
                    onChange={(e) => updateItem(idx, { quantity: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    label="Unit Cost"
                    type="number"
                    step="0.01"
                    required
                    value={item.unitCost}
                    onChange={(e) => updateItem(idx, { unitCost: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    label="Sell Price"
                    type="number"
                    step="0.01"
                    required
                    value={item.sellingPrice}
                    onChange={(e) => updateItem(idx, { sellingPrice: e.target.value })}
                  />
                </div>
                <div className="flex items-end justify-end sm:col-span-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeItem(idx)}
                    disabled={items.length <= 1}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" strokeWidth={1.75} />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <Input
            label="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Invoice reference or delivery remarks"
          />

          <div className="flex items-center justify-between border-t border-[#EDE8DF] pt-4 dark:border-[#262A30]">
            <div>
              <p className="text-xs uppercase tracking-wider text-[#78716A]">Total Purchase Cost</p>
              <p className="font-mono text-lg font-semibold tabular-nums">
                {formatBDT(draftTotal)}
              </p>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Receive &amp; Restock
              </Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
