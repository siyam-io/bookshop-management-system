"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/features/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/store/toast";

interface CategoryOption {
  id: string;
  name: string;
}

export default function EditBookPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [categories, setCategories] = React.useState<CategoryOption[]>([]);
  const [loading, setLoading] = React.useState(true);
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
    isArchived: false,
  });

  React.useEffect(() => {
    Promise.all([
      fetch("/api/admin/categories").then((r) => r.json()),
      fetch(`/api/admin/books/${params.id}`).then((r) => r.json()),
    ])
      .then(([catJson, bookJson]) => {
        if (catJson.success) setCategories(catJson.data);
        if (bookJson.success) {
          const b = bookJson.data;
          setForm({
            title: b.title,
            slug: b.slug,
            isbn: b.isbn,
            author: b.author,
            publisher: b.publisher,
            categoryId: b.categoryId,
            price: String(b.price),
            discountPrice: b.discountPrice !== null ? String(b.discountPrice) : "",
            description: b.description,
            coverImage: b.coverImage || "",
            isFeatured: b.isFeatured,
            isBestseller: b.isBestseller,
            isArchived: b.isArchived,
          });
        }
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/books/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          discountPrice: form.discountPrice ? Number(form.discountPrice) : null,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast(json.error || "Could not update book.", "error");
        return;
      }
      toast("Book updated.", "success");
      router.push("/admin/books");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Edit Book"
        description="Update bibliographic metadata, pricing, and storefront visibility."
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
                label="Title"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              <Input
                label="Slug"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input
                label="ISBN"
                required
                value={form.isbn}
                onChange={(e) => setForm({ ...form, isbn: e.target.value })}
              />
              <Input
                label="Author"
                required
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
              />
              <Input
                label="Publisher"
                required
                value={form.publisher}
                onChange={(e) => setForm({ ...form, publisher: e.target.value })}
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
              />
              <Input
                label="Discount Price (BDT)"
                type="number"
                step="0.01"
                value={form.discountPrice}
                onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
              />
            </div>

            <Textarea
              label="Description"
              required
              rows={5}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />

            <div className="flex flex-wrap gap-6 pt-1">
              <label className="flex items-center gap-2 text-sm text-[#4A453F] dark:text-[#C5C0B8]">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                Featured
              </label>
              <label className="flex items-center gap-2 text-sm text-[#4A453F] dark:text-[#C5C0B8]">
                <input
                  type="checkbox"
                  checked={form.isBestseller}
                  onChange={(e) => setForm({ ...form, isBestseller: e.target.checked })}
                />
                Bestseller
              </label>
              <label className="flex items-center gap-2 text-sm text-[#4A453F] dark:text-[#C5C0B8]">
                <input
                  type="checkbox"
                  checked={form.isArchived}
                  onChange={(e) => setForm({ ...form, isArchived: e.target.checked })}
                />
                Archived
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
                label="Cover Image URL"
                value={form.coverImage}
                onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
              />
              {form.coverImage && (
                <div className="overflow-hidden rounded-md border border-[#E5DFD5] bg-[#FAF8F5] dark:border-[#2E3238] dark:bg-[#141517]">
                  <img
                    src={form.coverImage}
                    alt={form.title}
                    className="mx-auto h-52 object-contain"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Button type="submit" className="w-full" size="lg" loading={saving}>
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
