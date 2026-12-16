import { NextResponse } from "next/server";
import {
  getCachedActiveBooks,
  getCachedCategories,
  getCachedStoreSettings,
} from "@/lib/cache";
import { getCanonicalUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function GET() {
  const [store, categories, books] = await Promise.all([
    getCachedStoreSettings(),
    getCachedCategories(),
    getCachedActiveBooks(),
  ]);

  const featured = books.filter((b) => b.isFeatured).slice(0, 8);
  const topList = featured.length > 0 ? featured : books.slice(0, 8);

  const lines: string[] = [
    `# ${store.storeName}`,
    "",
    `> ${store.tagline}`,
    "",
    `Canonical URL: ${getCanonicalUrl("/")}`,
    `Complete Catalog Feed (LLM-Full): ${getCanonicalUrl("/llms-full.txt")}`,
    `XML Sitemap: ${getCanonicalUrl("/sitemap.xml")}`,
    "",
    "## Store Overview & Policies",
    `- Location: ${store.address}`,
    `- Contact Email: ${store.email}`,
    `- Contact Phone: ${store.phone}`,
    `- Currency: ${store.currency} (${store.currencySymbol})`,
    `- Shipping: ${store.currencySymbol}${store.shippingCharge} nationwide across Bangladesh; complimentary shipping on orders over ${store.currencySymbol}${store.freeShippingMin}.`,
    `- Payment Methods: Cash on Delivery (COD) and SSLCommerz (Cards, bKash, Nagad, Bank Transfer).`,
    `- Inventory Accuracy: Live stock synced with FIFO batch-level inventory.`,
    "",
    "## Primary Sections",
    `- Home: ${getCanonicalUrl("/")}`,
    `- Full Book Catalog: ${getCanonicalUrl("/shop")}`,
    `- Bookshop Services: ${getCanonicalUrl("/services")}`,
    `- Editorial Journal: ${getCanonicalUrl("/blog")}`,
    `- About Us: ${getCanonicalUrl("/about")}`,
    `- Contact Desk: ${getCanonicalUrl("/contact")}`,
    "",
    "## Book Categories",
    ...categories.map(
      (c) =>
        `- ${c.name} (${c._count.books} editions): ${getCanonicalUrl(`/shop?category=${c.slug}`)}`
    ),
    "",
    "## Featured & Recommended Editions",
    ...topList.map(
      (b) =>
        `- [${b.title} by ${b.author}](${getCanonicalUrl(`/shop/${b.slug}`)}) — ${store.currency} ${b.effectivePrice} (${b.totalStock > 0 ? "In Stock" : "Out of Stock"}) · ISBN ${b.isbn}`
    ),
    "",
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
