"use client";

import * as React from "react";
import { Search, Plus, Minus, Trash2, Printer, RotateCcw } from "lucide-react";
import { PageHeader } from "@/components/features/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { StatusTag } from "@/components/ui/status-tag";
import { usePosStore } from "@/store/pos";
import { formatBDT, formatDateTime } from "@/lib/utils";
import { toast } from "@/store/toast";

interface CatalogBook {
  id: string;
  title: string;
  isbn: string;
  author: string;
  categoryName: string;
  effectivePrice: number;
  totalStock: number;
  batches: Array<{ batchNumber: string; remainingQty: number }>;
}

interface CustomerOption {
  id: string;
  name: string;
  phone: string | null;
}

interface ReceiptData {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  customerPhone: string | null;
  paymentMethod: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  staff?: { name: string } | null;
  items: Array<{
    id: string;
    titleSnapshot: string;
    isbnSnapshot: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>;
}

export default function PosPage() {
  const pos = usePosStore();
  const [books, setBooks] = React.useState<CatalogBook[]>([]);
  const [customers, setCustomers] = React.useState<CustomerOption[]>([]);
  const [taxRate, setTaxRate] = React.useState(5);
  const [search, setSearch] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [receipt, setReceipt] = React.useState<ReceiptData | null>(null);

  const loadBooks = React.useCallback(async () => {
    setLoading(true);
    try {
      const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}&limit=40` : "?limit=40";
      const res = await fetch(`/api/admin/books${qs}`);
      const json = await res.json();
      if (json.success) setBooks(json.data);
    } finally {
      setLoading(false);
    }
  }, [search]);

  React.useEffect(() => {
    const t = setTimeout(loadBooks, 180);
    return () => clearTimeout(t);
  }, [loadBooks]);

  React.useEffect(() => {
    fetch("/api/admin/customers")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setCustomers(j.data);
      });
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setTaxRate(j.data.taxRate);
      });
  }, []);

  const subtotal = pos.items.reduce((s, it) => s + it.price * it.quantity, 0);
  const effectiveDiscount = Math.min(subtotal, pos.discount);
  const taxable = Math.max(0, subtotal - effectiveDiscount);
  const tax = pos.applyTax ? Number(((taxable * taxRate) / 100).toFixed(2)) : 0;
  const total = Number((taxable + tax).toFixed(2));

  async function handleCheckout() {
    if (pos.items.length === 0) {
      toast("Add at least one book to the bill.", "error");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/pos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: pos.customerId,
          customerName: pos.customerName || "Walk-in Customer",
          customerPhone: pos.customerPhone,
          paymentMethod: pos.paymentMethod,
          discount: effectiveDiscount,
          applyTax: pos.applyTax,
          notes: pos.notes,
          items: pos.items.map((it) => ({
            bookId: it.bookId,
            quantity: it.quantity,
          })),
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast(json.error || "Could not complete POS sale.", "error");
        return;
      }
      toast(`Sale ${json.data.orderNumber} completed.`, "success");
      setReceipt(json.data);
      pos.reset();
      loadBooks();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Point of Sale"
        description="Split-screen counter billing with instant ISBN/title/batch search and FIFO stock deduction."
        actions={
          <Button variant="outline" size="sm" onClick={() => pos.reset()}>
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            Clear Bill
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Instant Book Search & Grid */}
        <div className="space-y-4 xl:col-span-7">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#78716A]"
              strokeWidth={1.75}
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Scan or search by book title, author, ISBN, or batch number..."
              className="pl-9"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {loading ? (
              <p className="col-span-2 py-8 text-center text-sm text-[#78716A]">
                Loading catalog...
              </p>
            ) : books.length === 0 ? (
              <p className="col-span-2 py-8 text-center text-sm text-[#78716A]">
                No books match your search.
              </p>
            ) : (
              books.map((book) => {
                const disabled = book.totalStock <= 0;
                return (
                  <button
                    key={book.id}
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                      pos.addItem({
                        bookId: book.id,
                        title: book.title,
                        isbn: book.isbn,
                        author: book.author,
                        price: book.effectivePrice,
                        maxStock: book.totalStock,
                      })
                    }
                    className="flex flex-col justify-between rounded-lg border border-[#E5DFD5] bg-white p-4 text-left transition-colors hover:border-[#8C3B2B] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#2A2E34] dark:bg-[#1B1D20] dark:hover:border-[#C86B56]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-serif text-sm font-medium text-[#181614] dark:text-[#F1EFEA]">
                          {book.title}
                        </p>
                        <StatusTag
                          tone={
                            book.totalStock === 0
                              ? "danger"
                              : book.totalStock <= 5
                                ? "warning"
                                : "success"
                          }
                        >
                          {book.totalStock}
                        </StatusTag>
                      </div>
                      <p className="mt-0.5 text-xs text-[#78716A] dark:text-[#9B968E]">
                        {book.author}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-[#78716A] dark:text-[#8E8A84]">
                        ISBN {book.isbn}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-[#EDE8DF] pt-2.5 dark:border-[#262A30]">
                      <span className="font-mono text-sm font-semibold tabular-nums">
                        {formatBDT(book.effectivePrice)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#8C3B2B] dark:text-[#C86B56]">
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                        Add
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Current Bill & Checkout */}
        <Card className="h-fit xl:col-span-5">
          <CardHeader>
            <CardTitle>Current Counter Bill</CardTitle>
            <span className="font-mono text-xs text-[#78716A]">
              {pos.items.reduce((s, i) => s + i.quantity, 0)} items
            </span>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Customer Selection */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Select
                label="Customer"
                value={pos.customerId || ""}
                onChange={(e) => {
                  const id = e.target.value;
                  if (!id) {
                    pos.setCustomer({ id: null, name: "Walk-in Customer", phone: "" });
                  } else {
                    const found = customers.find((c) => c.id === id);
                    if (found) {
                      pos.setCustomer({
                        id: found.id,
                        name: found.name,
                        phone: found.phone || "",
                      });
                    }
                  }
                }}
                options={[
                  { label: "Walk-in Customer", value: "" },
                  ...customers.map((c) => ({ label: c.name, value: c.id })),
                ]}
              />
              <Input
                label="Customer Name"
                value={pos.customerName}
                onChange={(e) =>
                  pos.setCustomer({
                    id: pos.customerId,
                    name: e.target.value,
                    phone: pos.customerPhone,
                  })
                }
              />
            </div>

            {/* Line Items */}
            <div className="max-h-64 divide-y divide-[#EDE8DF] overflow-y-auto rounded-md border border-[#E5DFD5] bg-[#FAF8F5] dark:divide-[#262A30] dark:border-[#2E3238] dark:bg-[#141517]">
              {pos.items.length === 0 ? (
                <p className="px-4 py-8 text-center text-xs text-[#78716A]">
                  Select books from the left panel to begin billing.
                </p>
              ) : (
                pos.items.map((item) => (
                  <div
                    key={item.bookId}
                    className="flex items-center justify-between gap-2 px-3 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium">{item.title}</p>
                      <p className="font-mono text-[11px] text-[#78716A] tabular-nums">
                        {formatBDT(item.price)} each
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => pos.updateQty(item.bookId, item.quantity - 1)}
                        className="rounded border border-[#D8D1C5] p-1 hover:bg-white dark:border-[#2E3238] dark:hover:bg-[#23262A]"
                      >
                        <Minus className="h-3 w-3" strokeWidth={1.75} />
                      </button>
                      <span className="w-6 text-center font-mono text-xs tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => pos.updateQty(item.bookId, item.quantity + 1)}
                        className="rounded border border-[#D8D1C5] p-1 hover:bg-white dark:border-[#2E3238] dark:hover:bg-[#23262A]"
                      >
                        <Plus className="h-3 w-3" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        onClick={() => pos.removeItem(item.bookId)}
                        className="ml-1 text-[#78716A] hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Discount, Tax & Payment */}
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Discount (BDT)"
                type="number"
                min={0}
                value={pos.discount}
                onChange={(e) => pos.setDiscount(Number(e.target.value) || 0)}
              />
              <Select
                label="Payment Method"
                value={pos.paymentMethod}
                onChange={(e) =>
                  pos.setPaymentMethod(
                    e.target.value as "CASH" | "CARD" | "MOBILE_BANKING"
                  )
                }
                options={[
                  { label: "Cash", value: "CASH" },
                  { label: "Card Terminal", value: "CARD" },
                  { label: "Mobile Banking", value: "MOBILE_BANKING" },
                ]}
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-[#4A453F] dark:text-[#A8A39B]">
              <input
                type="checkbox"
                checked={pos.applyTax}
                onChange={(e) => pos.setApplyTax(e.target.checked)}
              />
              Apply VAT / Tax ({taxRate}%)
            </label>

            {/* Totals */}
            <div className="space-y-1.5 border-t border-[#EDE8DF] pt-3 text-sm dark:border-[#262A30]">
              <div className="flex justify-between text-[#78716A]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatBDT(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#78716A]">
                <span>Discount</span>
                <span className="font-mono tabular-nums">-{formatBDT(effectiveDiscount)}</span>
              </div>
              <div className="flex justify-between text-[#78716A]">
                <span>Tax ({pos.applyTax ? `${taxRate}%` : "0%"})</span>
                <span className="font-mono tabular-nums">{formatBDT(tax)}</span>
              </div>
              <div className="flex justify-between border-t border-[#EDE8DF] pt-2 text-base font-semibold dark:border-[#262A30]">
                <span>Payable Total</span>
                <span className="font-mono tabular-nums">{formatBDT(total)}</span>
              </div>
            </div>

            <Button
              className="w-full"
              size="lg"
              loading={submitting}
              disabled={pos.items.length === 0}
              onClick={handleCheckout}
            >
              Complete Sale &amp; Print Receipt
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Printable Receipt Modal */}
      <Modal
        open={Boolean(receipt)}
        onClose={() => setReceipt(null)}
        title="Sales Receipt"
        description={receipt ? `Order ${receipt.orderNumber}` : undefined}
      >
        {receipt && (
          <div className="space-y-4">
            <div className="rounded-md border border-[#E5DFD5] bg-[#FAF8F5] p-5 font-mono text-xs dark:border-[#2E3238] dark:bg-[#141517]">
              <div className="border-b border-dashed border-[#C7BFB2] pb-3 text-center dark:border-[#343840]">
                <p className="font-serif text-base font-semibold">Folio &amp; Spine Bookshop</p>
                <p className="mt-0.5 text-[11px] text-[#78716A]">
                  House 42, Road 11, Banani, Dhaka 1213
                </p>
                <p className="mt-1 text-[11px]">
                  {receipt.orderNumber} · {formatDateTime(receipt.createdAt)}
                </p>
              </div>
              <div className="my-3 space-y-1">
                <p>Customer: {receipt.customerName}</p>
                <p>Payment: {receipt.paymentMethod} (PAID)</p>
                {receipt.staff && <p>Cashier: {receipt.staff.name}</p>}
              </div>
              <div className="border-y border-dashed border-[#C7BFB2] py-2.5 dark:border-[#343840]">
                {receipt.items.map((it) => (
                  <div key={it.id} className="flex justify-between py-1">
                    <span className="pr-4">
                      {it.titleSnapshot} × {it.quantity}
                    </span>
                    <span className="tabular-nums">{formatBDT(it.totalPrice)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatBDT(receipt.subtotal)}</span>
                </div>
                {receipt.discount > 0 && (
                  <div className="flex justify-between">
                    <span>Discount</span>
                    <span className="tabular-nums">-{formatBDT(receipt.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span className="tabular-nums">{formatBDT(receipt.tax)}</span>
                </div>
                <div className="flex justify-between border-t border-dashed border-[#C7BFB2] pt-2 text-sm font-bold dark:border-[#343840]">
                  <span>TOTAL</span>
                  <span className="tabular-nums">{formatBDT(receipt.total)}</span>
                </div>
              </div>
            </div>
            <div className="no-print flex justify-end gap-2">
              <Button variant="outline" onClick={() => setReceipt(null)}>
                Close
              </Button>
              <Button onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" strokeWidth={1.75} />
                Print Receipt
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
