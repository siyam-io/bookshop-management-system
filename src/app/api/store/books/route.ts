import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError } from "@/lib/api";
import { toNumber } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() || "";
    const category = searchParams.get("category") || "";
    const minPrice = Number(searchParams.get("minPrice") || 0);
    const maxPrice = Number(searchParams.get("maxPrice") || 0);
    const inStockOnly = searchParams.get("inStock") === "true";
    const sort = searchParams.get("sort") || "newest";

    const books = await prisma.book.findMany({
      where: {
        isArchived: false,
        ...(category
          ? {
              OR: [
                { category: { slug: category } },
                { category: { parent: { slug: category } } },
              ],
            }
          : {}),
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: "insensitive" } },
                { author: { contains: search, mode: "insensitive" } },
                { isbn: { contains: search, mode: "insensitive" } },
                { publisher: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        batches: { select: { remainingQty: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    let mapped = books.map((b) => {
      const price = toNumber(b.price);
      const discountPrice = b.discountPrice !== null ? toNumber(b.discountPrice) : null;
      const effectivePrice = discountPrice ?? price;
      const totalStock = b.batches.reduce((s, bt) => s + bt.remainingQty, 0);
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
        effectivePrice,
        description: b.description,
        coverImage: b.coverImage,
        isFeatured: b.isFeatured,
        isBestseller: b.isBestseller,
        isArchived: b.isArchived,
        totalStock,
        createdAt: b.createdAt.toISOString(),
      };
    });

    if (minPrice > 0) mapped = mapped.filter((b) => b.effectivePrice >= minPrice);
    if (maxPrice > 0) mapped = mapped.filter((b) => b.effectivePrice <= maxPrice);
    if (inStockOnly) mapped = mapped.filter((b) => b.totalStock > 0);

    if (sort === "price_asc") {
      mapped.sort((a, b) => a.effectivePrice - b.effectivePrice);
    } else if (sort === "price_desc") {
      mapped.sort((a, b) => b.effectivePrice - a.effectivePrice);
    } else if (sort === "title_asc") {
      mapped.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sort === "bestsellers") {
      mapped.sort((a, b) => Number(b.isBestseller) - Number(a.isBestseller));
    }

    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { books: true } } },
    });

    return apiSuccess({ books: mapped, categories });
  } catch (error) {
    return handleApiError(error);
  }
}
