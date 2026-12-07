"use client";

import * as React from "react";
import Link from "next/link";
import { Plus, Search, Pencil, Archive, RotateCcw, Layers } from "lucide-react";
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

interface BookBatch {
  id: string;
  batchNumber: string;
  costPrice: number;
  sellingPrice: number;
  initialQty: number;
  remainingQty: number;
  receivedDate: string;
}

interface BookRow {
  id: string;
  title: string;
  slug: string;
  isbn: string;
  author: string;
  publisher: string;
  categoryName: string;
  price: number;
  discountPrice: number | null;
  coverImage: string | null;
  isFeatured: boolean;
  isArchived: boolean;
  totalStock: number;
  batches: BookBatch[];
}

interface CategoryOption {
  id: string;
  name: string;
}

export default function BookListPage() {
  const [books, setBooks] = React.useState<BookRow[]>([]);
  const [categories, setCategories] = React.useState<CategoryOption[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [archivedFilter, setArchivedFilter] = React.useState("false");
  const [selectedBook, setSelectedBook] = React.useState<BookRow | null>(null);

  const loadBooks = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (categoryId) params.set("categoryId", categoryId);
      params.set("archived", archivedFilter);
      params.set("limit", "50");

      const res = await fetch(`/api/admin/books?${params.toString()}`);
      const json = await res.json();
      if (json.success) setBooks(json.data);
    } finally {
      setLoading(false);
    }
  }, [search, categoryId, archivedFilter]);

  React.useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setCategories(j.data);
      });
  }, []);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      loadBooks();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadBooks]);

  async function toggleArchive(book: BookRow) {
    const res = await fetch(`/api/admin/books/${book.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: !book.isArchived }),
    });
    const json = await res.json();
    if (!json.success) {
      toast(json.error || "Failed to update book.", "error");
      return;
    }
    toast(book.isArchived ? "Book restored to active catalog." : "Book archived.", "success");
    loadBooks();
  }

  const columns: Column<BookRow>[] = [
    {
      key: "title",
      header: "Book",
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-12 w-9 shrink-0 overflow-hidden rounded border border-[#E5DFD5] bg-[#F3EFE8] dark:border-[#2E3238] dark:bg-[#23262A]">
            {row.coverImage ? (
              <img
                src={row.coverImage}
                alt={row.title}
                className="h-full w-full object-cover"
              />
            ) : null}
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium text-[#181614] dark:text-[#F1EFEA]">
              {row.title}
            </p>
            <p className="truncate text-xs text-[#78716A] dark:text-[#9B968E]">
              {row.author} · {row.publisher}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "isbn",
      header: "ISBN",
      className: "font-mono text-xs whitespace-nowrap",
      render: (row) => row.isbn,
    },
    {
      key: "category",
      header: "Category",
      render: (row) => (
        <span className="text-xs text-[#4A453F] dark:text-[#A8A39B]">
          {row.categoryName}
        </span>
      ),
    },
    {
      key: "price",
      header: "Price",
      className: "font-mono tabular-nums whitespace-nowrap",
      render: (row) => (
        <div>
          <span className="font-medium">
            {formatBDT(row.discountPrice ?? row.price)}
          </span>
          {row.discountPrice && (
            <span className="ml-1.5 text-xs text-[#78716A] line-through">
              {formatBDT(row.price)}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "stock",
      header: "Total Stock",
      render: (row) => (
        <StatusTag
          tone={
            row.totalStock === 0
              ? "danger"
              : row.totalStock <= 5
                ? "warning"
                : "success"
          }
        >
          {row.totalStock} in stock
        </StatusTag>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "text-right",
      className: "text-right whitespace-nowrap",
      render: (row) => (
        <div className="inline-flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            title="View Batches"
            onClick={() => setSelectedBook(row)}
          >
            <Layers className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Button>
          <Link href={`/admin/books/${row.id}/edit`}>
            <Button variant="ghost" size="icon" title="Edit Book">
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            title={row.isArchived ? "Restore Book" : "Archive Book"}
            onClick={() => toggleArchive(row)}
          >
            {row.isArchived ? (
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            ) : (
              <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Book Catalog"
        description="Search, filter, inspect stock batches, and manage active or archived editions."
        actions={
          <Link href="/admin/books/new">
            <Button size="sm">
              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
              Add Book
            </Button>
          </Link>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#78716A]" strokeWidth={1.75} />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, author, ISBN, publisher, or batch..."
            className="pl-9"
          />
        </div>
        <Select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          options={[
            { label: "All Categories", value: "" },
            ...categories.map((c) => ({ label: c.name, value: c.id })),
          ]}
        />
        <Select
          value={archivedFilter}
          onChange={(e) => setArchivedFilter(e.target.value)}
          options={[
            { label: "Active Catalog", value: "false" },
            { label: "Archived Books", value: "true" },
            { label: "All Books", value: "all" },
          ]}
        />
      </div>

      <Card>
        <DataTable
          columns={columns}
          data={books}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle="No matching books"
          emptyDescription="Adjust your search query or add a new edition to the catalog."
        />
      </Card>

      <Modal
        open={Boolean(selectedBook)}
        onClose={() => setSelectedBook(null)}
        title={selectedBook ? `Stock Batches — ${selectedBook.title}` : "Stock Batches"}
        description={selectedBook ? `ISBN: ${selectedBook.isbn}` : undefined}
        size="lg"
      >
        {selectedBook && (
          <div className="space-y-4">
            {selectedBook.batches.length === 0 ? (
              <p className="text-sm text-[#78716A] dark:text-[#9B968E]">
                No stock batches recorded for this book yet.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-md border border-[#E5DFD5] dark:border-[#2E3238]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E5DFD5] bg-[#FAF8F5] dark:border-[#2E3238] dark:bg-[#141517]">
                    <tr>
                      <th className="px-3 py-2 font-medium uppercase text-[#78716A]">Batch #</th>
                      <th className="px-3 py-2 font-medium uppercase text-[#78716A]">Cost</th>
                      <th className="px-3 py-2 font-medium uppercase text-[#78716A]">Selling</th>
                      <th className="px-3 py-2 font-medium uppercase text-[#78716A]">Remaining</th>
                      <th className="px-3 py-2 font-medium uppercase text-[#78716A]">Received</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE8DF] dark:divide-[#262A30]">
                    {selectedBook.batches.map((b) => (
                      <tr key={b.id}>
                        <td className="px-3 py-2.5 font-mono font-medium">{b.batchNumber}</td>
                        <td className="px-3 py-2.5 font-mono tabular-nums">{formatBDT(b.costPrice)}</td>
                        <td className="px-3 py-2.5 font-mono tabular-nums">{formatBDT(b.sellingPrice)}</td>
                        <td className="px-3 py-2.5 font-mono tabular-nums">
                          {b.remainingQty} / {b.initialQty}
                        </td>
                        <td className="px-3 py-2.5 text-[#78716A]">{formatDate(b.receivedDate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="flex justify-end">
              <Link href="/admin/stock">
                <Button variant="outline" size="sm">
                  Manage All Stock Batches
                </Button>
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
