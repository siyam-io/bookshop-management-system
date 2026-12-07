"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/features/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/store/toast";

interface CategoryOption {
  id: string;
  name: string;
}

export default function AddBookPage() {
  const router = useRouter();
  const [categories, setCategories] = React.useState<CategoryOption[]>([]);
  const [saving, setSaving] = React.useState(false);

  const [form, setForm] = React.useState({
    title: "",
    slug: "",
    isbn: "",
    author: "",
    publisher: "",
    categoryId: "",
    price: "",
    discountPrice: "",
    description: "",
    coverImage: "",
    isFeatured: false,
    isBestseller: false,
    initialStock: "10",
    costPrice: "",
    batchNumber: "",
    supplierName: "",
  });

  React.useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((j) => {
        if (j.success && j.data.length > 0) {
          setCategories(j.data);
          setForm((prev) => ({ ...prev, categoryId: prev.categoryId || j.data[0].id }));
        }
      });
  }, []);

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024 * 2) {
      toast("Cover image must be under 2MB.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, coverImage: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          discountPrice: form.discountPrice ? Number(form.discountPrice) : null,
          initialStock: Number(form.initialStock || 0),
          costPrice: Number(form.costPrice || 0),
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast(json.error || "Could not create book.", "error");
        return;
      }
      toast("Book added to catalog.", "success");
      router.push("/admin/books");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Add New Book"
        description="Register a new edition in the catalog with optional opening stock batch."
        actions={
          <Link href="/admin/books">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              Back to Catalog
            </Button>
          </Link>
        }
      />

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Bibliographic Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Book Title"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. The Shadow Lines"
              />
              <Input
                label="URL Slug (Optional)"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="auto-generated-if-empty"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input
                label="ISBN"
                required
                value={form.isbn}
                onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                placeholder="978-0-14-306656-9"
              />
              <Input
                label="Author"
                required
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                placeholder="Amitav Ghosh"
              />
              <Input
                label="Publisher"
                required
                value={form.publisher}
                onChange={(e) => setForm({ ...form, publisher: e.target.value })}
                placeholder="Penguin India"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Select
                label="Category"
                required
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                options={categories.map((c) => ({ label: c.name, value: c.id }))}
              />
              <Input
                label="Regular Price (BDT)"
                type="number"
                step="0.01"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="850"
              />
              <Input
                label="Discount Price (BDT)"
                type="number"
                step="0.01"
                value={form.discountPrice}
                onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
                placeholder="Optional"
              />
            </div>

            <Textarea
              label="Editorial Description"
              required
              rows={5}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Write a concise literary summary, edition notes, and binding details."
            />

            <div className="flex flex-wrap gap-6 pt-1">
              <label className="flex items-center gap-2 text-sm text-[#4A453F] dark:text-[#C5C0B8]">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  className="h-4 w-4 rounded border-[#D8D1C5]"
                />
                Feature on Homepage
              </label>
              <label className="flex items-center gap-2 text-sm text-[#4A453F] dark:text-[#C5C0B8]">
                <input
                  type="checkbox"
                  checked={form.isBestseller}
                  onChange={(e) => setForm({ ...form, isBestseller: e.target.checked })}
                  className="h-4 w-4 rounded border-[#D8D1C5]"
                />
                Mark as Bestseller
              </label>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Cover Image</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                label="Image URL"
                value={form.coverImage}
                onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                placeholder="https://..."
              />
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#4A453F] dark:text-[#A8A39B]">
                  Or Upload Local Image
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="block w-full text-xs text-[#78716A] file:mr-3 file:rounded-md file:border file:border-[#D8D1C5] file:bg-[#FAF8F5] file:px-3 file:py-1.5 file:text-xs file:font-medium dark:file:border-[#2E3238] dark:file:bg-[#23262A] dark:file:text-[#F1EFEA]"
                />
              </div>
              {form.coverImage && (
                <div className="mt-2 overflow-hidden rounded-md border border-[#E5DFD5] bg-[#FAF8F5] dark:border-[#2E3238] dark:bg-[#141517]">
                  <img
                    src={form.coverImage}
                    alt="Cover preview"
                    className="mx-auto h-48 object-contain"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Opening Stock Batch</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Initial Quantity"
                  type="number"
                  min={0}
                  value={form.initialStock}
                  onChange={(e) => setForm({ ...form, initialStock: e.target.value })}
                />
                <Input
                  label="Unit Cost (BDT)"
                  type="number"
                  step="0.01"
                  value={form.costPrice}
                  onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
                  placeholder="Auto 65%"
                />
              </div>
              <Input
                label="Batch Number (Optional)"
                value={form.batchNumber}
                onChange={(e) => setForm({ ...form, batchNumber: e.target.value })}
                placeholder="Auto-generated"
              />
              <Input
                label="Supplier"
                value={form.supplierName}
                onChange={(e) => setForm({ ...form, supplierName: e.target.value })}
                placeholder="e.g. Bengal Book Distributors"
              />
            </CardContent>
          </Card>

          <Button type="submit" className="w-full" size="lg" loading={saving}>
            Publish Book to Catalog
          </Button>
        </div>
      </form>
    </div>
  );
}
