import { NextResponse } from "next/server";
import {
  getCachedActiveBooks,
  getCachedPublishedBlogs,
  getCachedStoreSettings,
} from "@/lib/cache";
import { getCanonicalUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function GET() {
  const [store, books, posts] = await Promise.all([
    getCachedStoreSettings(),
    getCachedActiveBooks(),
    getCachedPublishedBlogs(),
  ]);

  const lines: string[] = [
    `# ${store.storeName} — Complete Catalog & Knowledge Feed`,
    "",
    `> ${store.tagline}`,
    "",
    `Website: ${getCanonicalUrl("/")}`,
    `Summary Feed: ${getCanonicalUrl("/llms.txt")}`,
    `Contact: ${store.email} | ${store.phone} | ${store.address}`,
    `Currency: ${store.currency} (${store.currencySymbol})`,
    `Shipping Policy: ${store.currencySymbol}${store.shippingCharge} flat nationwide courier; free on orders over ${store.currencySymbol}${store.freeShippingMin}.`,
    `Payment Options: Cash on Delivery (COD) and SSLCommerz online gateway.`,
    "",
    `## Complete Active Book Catalog (${books.length} Editions)`,
    "",
  ];

  for (const b of books) {
    lines.push(`### ${b.title}`);
    lines.push(`- URL: ${getCanonicalUrl(`/shop/${b.slug}`)}`);
    lines.push(`- Author: ${b.author}`);
    lines.push(`- Publisher: ${b.publisher}`);
    lines.push(`- Category: ${b.categoryName}`);
    lines.push(`- ISBN: ${b.isbn}`);
    lines.push(
      `- Price: ${store.currency} ${b.effectivePrice}${
        b.discountPrice ? ` (Regular: ${store.currency} ${b.price})` : ""
      }`
    );
    lines.push(
      `- Availability: ${b.totalStock > 0 ? `In Stock (${b.totalStock} copies)` : "Out of Stock"}`
    );
    lines.push(`- Summary: ${b.description.replace(/\s+/g, " ").trim()}`);
    lines.push("");
  }

  if (posts.length > 0) {
    lines.push(`## Editorial Journal (${posts.length} Articles)`);
    lines.push("");
    for (const p of posts) {
      lines.push(`### ${p.title}`);
      lines.push(`- URL: ${getCanonicalUrl(`/blog/${p.slug}`)}`);
      lines.push(`- Category: ${p.category} | Author: ${p.authorName}`);
      lines.push(`- Excerpt: ${p.excerpt}`);
      lines.push("");
    }
  }

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
