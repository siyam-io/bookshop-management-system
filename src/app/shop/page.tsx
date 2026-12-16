import * as React from "react";
import type { Metadata } from "next";
import { StoreShell } from "@/components/features/store-shell";
import { ShopCatalogClient } from "@/components/features/shop-catalog-client";
import { JsonLd } from "@/components/shared/JsonLd";
import { getCachedActiveBooks, getCachedCategories } from "@/lib/cache";
import { buildMetadata } from "@/lib/seo";
import { buildBreadcrumbSchema, buildItemListSchema } from "@/lib/structured-data";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string }>;
}): Promise<Metadata> {
  const { category, search } = await searchParams;
  if (category) {
    const cats = await getCachedCategories();
    const matched = cats.find((c) => c.slug === category);
    if (matched) {
      return buildMetadata({
        title: matched.metaTitle || `${matched.name} Books`,
        description:
          matched.metaDescription ||
          matched.description ||
          `Browse curated ${matched.name} editions in BDT at Folio & Spine Bookshop.`,
        path: `/shop?category=${encodeURIComponent(matched.slug)}`,
        image: matched.ogImage,
      });
    }
  }

  return buildMetadata({
    title: search ? `Search: ${search}` : "Bookshop Catalog",
    description:
      "Search and filter our complete independent bookshop catalog by subject, price in BDT, and live stock availability.",
    path: "/shop",
  });
}

export default async function ShopPage() {
  const books = await getCachedActiveBooks();

  const schemas = [
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Shop", path: "/shop" },
    ]),
    buildItemListSchema(
      "Bookshop Catalog",
      books.slice(0, 20).map((b) => ({
        name: b.title,
        path: `/shop/${b.slug}`,
        image: b.coverImage,
      }))
    ),
  ];

  return (
    <StoreShell>
      <JsonLd data={schemas} />
      <React.Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-[#5C564E] dark:text-[#A6A199]">
            Loading catalog...
          </div>
        }
      >
        <ShopCatalogClient />
      </React.Suspense>
    </StoreShell>
  );
}
