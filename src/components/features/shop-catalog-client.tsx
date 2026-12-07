"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { BookCard, type BookCardData } from "@/components/features/book-card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  _count: { books: number };
}

export function ShopCatalogClient() {
  const searchParams = useSearchParams();
  const [books, setBooks] = React.useState<BookCardData[]>([]);
  const [categories, setCategories] = React.useState<CategoryItem[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [search, setSearch] = React.useState(searchParams.get("search") || "");
  const [category, setCategory] = React.useState(searchParams.get("category") || "");
  const [minPrice, setMinPrice] = React.useState("");
  const [maxPrice, setMaxPrice] = React.useState("");
  const [inStock, setInStock] = React.useState(false);
  const [sort, setSort] = React.useState(searchParams.get("sort") || "newest");

  const loadBooks = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (category) params.set("category", category);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      if (inStock) params.set("inStock", "true");
      if (sort) params.set("sort", sort);

      const res = await fetch(`/api/store/books?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setBooks(json.data.books);
        setCategories(json.data.categories);
      }
    } finally {
      setLoading(false);
    }
  }, [search, category, minPrice, maxPrice, inStock, sort]);

  React.useEffect(() => {
    const t = setTimeout(loadBooks, 180);
    return () => clearTimeout(t);
  }, [loadBooks]);

  function resetFilters() {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setInStock(false);
    setSort("newest");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-[#E5DFD5] pb-6 dark:border-[#262A30]">
        <p className="font-mono text-[11px] uppercase tracking-widest text-[#8C3B2B] dark:text-[#C86B56]">
          Complete Catalog
        </p>
        <h1 className="mt-1 font-serif text-3xl font-medium sm:text-4xl">
          Bookshop Catalog
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#78716A] dark:text-[#9B968E]">
          Live inventory synced directly with our back-office stock batches.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="mb-8 rounded-lg border border-[#E5DFD5] bg-white p-4 dark:border-[#262A30] dark:bg-[#1B1D20]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#78716A]"
              strokeWidth={1.75}
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, author, ISBN, or publisher..."
              className="pl-9"
            />
          </div>

          <div className="md:col-span-3">
            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={[
                { label: "All Categories", value: "" },
                ...categories.map((c) => ({
                  label: `${c.name} (${c._count.books})`,
                  value: c.slug,
                })),
              ]}
            />
          </div>

          <div className="grid grid-cols-2 gap-2 md:col-span-2">
            <Input
              type="number"
              placeholder="Min ৳"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
            <Input
              type="number"
              placeholder="Max ৳"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>

          <div className="md:col-span-3">
            <Select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              options={[
                { label: "Sort: Newest Arrivals", value: "newest" },
                { label: "Sort: Bestsellers", value: "bestsellers" },
                { label: "Sort: Price Low to High", value: "price_asc" },
                { label: "Sort: Price High to Low", value: "price_desc" },
                { label: "Sort: Title A–Z", value: "title_asc" },
              ]}
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#EDE8DF] pt-3 dark:border-[#262A30]">
          <label className="flex items-center gap-2 text-xs text-[#4A453F] dark:text-[#A8A39B]">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
            />
            Show in-stock titles only
          </label>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-[#78716A]">
              {books.length} title(s)
            </span>
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
              Reset
            </Button>
          </div>
        </div>
      </div>

      {/* Book Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-[3/4] w-full rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : books.length === 0 ? (
        <EmptyState
          title="No books match your filters"
          description="Try broadening your search terms, price range, or category filter."
          action={
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Clear All Filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}
