import { unstable_cache, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/utils";

export const CACHE_TAGS = {
  books: "books",
  categories: "categories",
  blogs: "blogs",
  settings: "settings",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

export function invalidateCache(...tags: CacheTag[]) {
  for (const tag of tags) {
    try {
      revalidateTag(tag);
    } catch {
      // Safe fallback outside request lifecycle
    }
  }
}

export const getCachedStoreSettings = unstable_cache(
  async () => {
    const s = await prisma.storeSetting.findUnique({ where: { id: "default" } });
    return {
      storeName: s?.storeName || "Folio & Spine Bookshop",
      tagline: s?.tagline || "Curated Literary Editions & Independent Bookshop",
      email: s?.email || "hello@folioandspine.com",
      phone: s?.phone || "+880 1711-204501",
      address: s?.address || "House 42, Road 11, Banani, Dhaka 1213, Bangladesh",
      currency: s?.currency || "BDT",
      currencySymbol: s?.currencySymbol || "৳",
      taxRate: s ? toNumber(s.taxRate) : 5,
      shippingCharge: s ? toNumber(s.shippingCharge) : 80,
      freeShippingMin: s ? toNumber(s.freeShippingMin) : 2000,
      heroTitle: s?.heroTitle || "Books chosen for permanence, read for clarity.",
      heroSubtitle:
        s?.heroSubtitle ||
        "An independent Dhaka bookshop curating literary fiction, history, essays, design monographs, and enduring translated editions.",
      featuredBookIds: s?.featuredBookIds ?? [],
    };
  },
  ["store-settings-v1"],
  { tags: [CACHE_TAGS.settings], revalidate: 300 }
);

export const getCachedActiveBooks = unstable_cache(
  async () => {
    const books = await prisma.book.findMany({
      where: { isArchived: false },
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        batches: { select: { remainingQty: true } },
      },
    });

    return books.map((b) => {
      const price = toNumber(b.price);
      const discountPrice = b.discountPrice !== null ? toNumber(b.discountPrice) : null;
      return {
        id: b.id,
        title: b.title,
        slug: b.slug,
        isbn: b.isbn,
        author: b.author,
        publisher: b.publisher,
        categoryId: b.categoryId,
        categoryName: b.category.name,
        categorySlug: b.category.slug,
        price,
        discountPrice,
        effectivePrice: discountPrice ?? price,
        description: b.description,
        coverImage: b.coverImage,
        metaTitle: b.metaTitle,
        metaDescription: b.metaDescription,
        ogImage: b.ogImage,
        isFeatured: b.isFeatured,
        isBestseller: b.isBestseller,
        totalStock: b.batches.reduce((s, bt) => s + bt.remainingQty, 0),
        updatedAt: b.updatedAt.toISOString(),
        createdAt: b.createdAt.toISOString(),
      };
    });
  },
  ["active-books-v1"],
  { tags: [CACHE_TAGS.books], revalidate: 120 }
);

export const getCachedCategories = unstable_cache(
  async () => {
    return prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { books: true } } },
    });
  },
  ["categories-v1"],
  { tags: [CACHE_TAGS.categories, CACHE_TAGS.books], revalidate: 300 }
);

export const getCachedPublishedBlogs = unstable_cache(
  async () => {
    return prisma.blogPost.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
    });
  },
  ["published-blogs-v1"],
  { tags: [CACHE_TAGS.blogs], revalidate: 300 }
);
