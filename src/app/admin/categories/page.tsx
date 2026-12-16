"use client";

import * as React from "react";
import { Plus, Pencil, Trash2, FolderTree } from "lucide-react";
import { PageHeader } from "@/components/features/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Modal } from "@/components/ui/modal";
import { DataTable, type Column } from "@/components/ui/data-table";
import { toast } from "@/store/toast";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  parentId: string | null;
  parent: { id: string; name: string } | null;
  _count: { books: number; children: number };
}

export default function CategoriesPage() {
  const [categories, setCategories] = React.useState<CategoryRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<CategoryRow | null>(null);
  const [saving, setSaving] = React.useState(false);

  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [parentId, setParentId] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [metaTitle, setMetaTitle] = React.useState("");
  const [metaDescription, setMetaDescription] = React.useState("");

  const loadCategories = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/categories");
      const json = await res.json();
      if (json.success) setCategories(json.data);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  function openCreate() {
    setEditing(null);
    setName("");
    setSlug("");
    setParentId("");
    setDescription("");
    setMetaTitle("");
    setMetaDescription("");
    setModalOpen(true);
  }

  function openEdit(row: CategoryRow) {
    setEditing(row);
    setName(row.name);
    setSlug(row.slug);
    setParentId(row.parentId || "");
    setDescription(row.description || "");
    setMetaTitle(row.metaTitle || "");
    setMetaDescription(row.metaDescription || "");
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing
        ? `/api/admin/categories/${editing.id}`
        : "/api/admin/categories";
      const method = editing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug,
          parentId: parentId || null,
          description,
          metaTitle,
          metaDescription,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast(json.error || "Could not save category.", "error");
        return;
      }
      toast(editing ? "Category updated." : "Category created.", "success");
      setModalOpen(false);
      loadCategories();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(row: CategoryRow) {
    if (!confirm(`Delete category "${row.name}"?`)) return;
    const res = await fetch(`/api/admin/categories/${row.id}`, { method: "DELETE" });
    const json = await res.json();
    if (!json.success) {
      toast(json.error || "Cannot delete category.", "error");
      return;
    }
    toast("Category removed.", "success");
    loadCategories();
  }

  const columns: Column<CategoryRow>[] = [
    {
      key: "name",
      header: "Category",
      render: (row) => (
        <div className="flex items-center gap-2">
          <FolderTree className="h-3.5 w-3.5 text-[#8C3B2B] dark:text-[#C86B56]" strokeWidth={1.75} />
          <div>
            <p className="font-medium">{row.name}</p>
            <p className="font-mono text-[11px] text-[#78716A] dark:text-[#8E8A84]">/{row.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: "parent",
      header: "Parent Hierarchy",
      render: (row) => (
        <span className="text-xs text-[#4A453F] dark:text-[#A8A39B]">
          {row.parent ? row.parent.name : "Top-level"}
        </span>
      ),
    },
    {
      key: "description",
      header: "Description",
      render: (row) => (
        <span className="line-clamp-1 max-w-xs text-xs text-[#78716A] dark:text-[#9B968E]">
          {row.description || "—"}
        </span>
      ),
    },
    {
      key: "books",
      header: "Books",
      className: "font-mono tabular-nums",
      render: (row) => row._count.books,
    },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "text-right",
      className: "text-right",
      render: (row) => (
        <div className="inline-flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => openEdit(row)} title="Edit">
            <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleDelete(row)}
            title="Delete"
            className="text-red-700 hover:text-red-800 dark:text-red-400"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Categories"
        description="Organize your catalog with parent and child literary classifications."
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
            New Category
          </Button>
        }
      />

      <Card>
        <DataTable
          columns={columns}
          data={categories}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle="No categories yet"
          emptyDescription="Create your first top-level or nested book category."
        />
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Category" : "Create Category"}
        description="Categories power both storefront filtering and inventory classification."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Category Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="e.g. Translated Fiction"
          />
          <Input
            label="URL Slug (Optional)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="auto-generated-from-name"
          />
          <Select
            label="Parent Category"
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            options={[
              { label: "None (Top-Level)", value: "" },
              ...categories
                .filter((c) => c.id !== editing?.id)
                .map((c) => ({ label: c.name, value: c.id })),
            ]}
          />
          <Textarea
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief editorial note about this section."
          />
          <Input
            label="SEO Meta Title (Optional)"
            value={metaTitle}
            onChange={(e) => setMetaTitle(e.target.value)}
            placeholder="Defaults to category name"
          />
          <Textarea
            label="SEO Meta Description (Optional)"
            rows={2}
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            placeholder="Defaults to category description"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? "Save Changes" : "Create Category"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
