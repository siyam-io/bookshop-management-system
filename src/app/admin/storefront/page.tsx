"use client";

import * as React from "react";
import Link from "next/link";
import { ExternalLink, Check } from "lucide-react";
import { PageHeader } from "@/components/features/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatBDT } from "@/lib/utils";
import { toast } from "@/store/toast";

interface BookOption {
  id: string;
  title: string;
  author: string;
  effectivePrice: number;
  categoryName: string;
}

export default function StorefrontManagerPage() {
  const [heroTitle, setHeroTitle] = React.useState("");
  const [heroSubtitle, setHeroSubtitle] = React.useState("");
  const [featuredBookIds, setFeaturedBookIds] = React.useState<string[]>([]);
  const [books, setBooks] = React.useState<BookOption[]>([]);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    Promise.all([
      fetch("/api/admin/settings").then((r) => r.json()),
      fetch("/api/admin/books?limit=100").then((r) => r.json()),
    ]).then(([settingsJson, booksJson]) => {
      if (settingsJson.success) {
        setHeroTitle(settingsJson.data.heroTitle || "");
        setHeroSubtitle(settingsJson.data.heroSubtitle || "");
        setFeaturedBookIds(settingsJson.data.featuredBookIds || []);
      }
      if (booksJson.success) {
        setBooks(booksJson.data);
      }
    });
  }, []);

  function toggleBook(id: string) {
    setFeaturedBookIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scope: "storefront",
          heroTitle,
          heroSubtitle,
          featuredBookIds,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast(json.error || "Could not save storefront settings.", "error");
        return;
      }
      toast("Storefront merchandising updated.", "success");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Storefront Manager"
        description="Curate homepage editorial hero copy and featured book selections."
        actions={
          <Link href="/" target="_blank">
            <Button variant="outline" size="sm">
              Open Live Storefront
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Button>
          </Link>
        }
      />

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Homepage Editorial Hero</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Hero Headline"
              required
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
            />
            <Textarea
              label="Hero Subtitle"
              required
              rows={3}
              value={heroSubtitle}
              onChange={(e) => setHeroSubtitle(e.target.value)}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Featured Collection ({featuredBookIds.length} selected)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {books.map((book) => {
                const selected = featuredBookIds.includes(book.id);
                return (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => toggleBook(book.id)}
                    className={`flex items-start justify-between gap-3 rounded-md border p-3.5 text-left transition-colors ${
                      selected
                        ? "border-[#8C3B2B] bg-[#F4E8E5]/50 dark:border-[#C86B56] dark:bg-[#C86B56]/10"
                        : "border-[#E5DFD5] bg-white hover:bg-[#FAF8F5] dark:border-[#2A2E34] dark:bg-[#1B1D20] dark:hover:bg-[#23262A]"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-serif text-sm font-medium">{book.title}</p>
                      <p className="truncate text-xs text-[#78716A]">{book.author}</p>
                      <p className="mt-1 font-mono text-xs tabular-nums">
                        {formatBDT(book.effectivePrice)}
                      </p>
                    </div>
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                        selected
                          ? "border-[#8C3B2B] bg-[#8C3B2B] text-white dark:border-[#C86B56] dark:bg-[#C86B56] dark:text-[#141517]"
                          : "border-[#D8D1C5] dark:border-[#3A3F47]"
                      }`}
                    >
                      {selected && <Check className="h-3 w-3" strokeWidth={2.5} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" loading={saving}>
            Publish Storefront Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
