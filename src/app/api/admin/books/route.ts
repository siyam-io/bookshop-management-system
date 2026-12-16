import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError, parsePagination } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { bookCreateSchema } from "@/validators/schemas";
import { generateBatchNumber, slugify, toNumber } from "@/lib/utils";
import { logActivity } from "@/lib/activity";
import { CACHE_TAGS, invalidateCache } from "@/lib/cache";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() || "";
    const categoryId = searchParams.get("categoryId") || "";
    const archived = searchParams.get("archived");
    const { page, limit, skip } = parsePagination(searchParams, 25);

    const where = {
      ...(archived === "true"
        ? { isArchived: true }
        : archived === "all"
          ? {}
          : { isArchived: false }),
      ...(categoryId ? { categoryId } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" as const } },
              { author: { contains: search, mode: "insensitive" as const } },
              { isbn: { contains: search, mode: "insensitive" as const } },
              { publisher: { contains: search, mode: "insensitive" as const } },
              {
                batches: {
                  some: {
                    batchNumber: { contains: search, mode: "insensitive" as const },
                  },
                },
              },
            ],
          }
        : {}),
    };

    const [books, total] = await Promise.all([
      prisma.book.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          batches: {
            orderBy: { receivedDate: "desc" },
            select: {
              id: true,
              batchNumber: true,
              costPrice: true,
              sellingPrice: true,
              initialQty: true,
              remainingQty: true,
              receivedDate: true,
            },
          },
        },
      }),
      prisma.book.count({ where }),
    ]);

    const serialized = books.map((b) => {
      const price = toNumber(b.price);
      const discountPrice = b.discountPrice !== null ? toNumber(b.discountPrice) : null;
      const totalStock = b.batches.reduce((sum, batch) => sum + batch.remainingQty, 0);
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
        isFeatured: b.isFeatured,
        isBestseller: b.isBestseller,
        isArchived: b.isArchived,
        totalStock,
        batches: b.batches.map((bt) => ({
          ...bt,
          costPrice: toNumber(bt.costPrice),
          sellingPrice: toNumber(bt.sellingPrice),
        })),
        createdAt: b.createdAt.toISOString(),
      };
    });

    return apiSuccess(serialized, 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();
    const data = bookCreateSchema.parse(body);

    const baseSlug = data.slug?.trim() ? slugify(data.slug) : slugify(data.title);
    const existingSlug = await prisma.book.findUnique({ where: { slug: baseSlug } });
    const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const discountPrice =
      data.discountPrice === "" || data.discountPrice === null || data.discountPrice === undefined
        ? null
        : Number(data.discountPrice);

    const book = await prisma.$transaction(async (tx) => {
      const created = await tx.book.create({
        data: {
          title: data.title.trim(),
          slug: finalSlug,
          isbn: data.isbn.trim(),
          author: data.author.trim(),
          publisher: data.publisher.trim(),
          categoryId: data.categoryId,
          price: data.price,
          discountPrice,
          description: data.description.trim(),
          coverImage: data.coverImage?.trim() || null,
          metaTitle: data.metaTitle?.trim() || null,
          metaDescription: data.metaDescription?.trim() || null,
          isFeatured: data.isFeatured,
          isBestseller: data.isBestseller,
        },
      });

      if (data.initialStock > 0) {
        await tx.stockBatch.create({
          data: {
            bookId: created.id,
            batchNumber: data.batchNumber?.trim() || generateBatchNumber(),
            costPrice: data.costPrice > 0 ? data.costPrice : Number((data.price * 0.65).toFixed(2)),
            sellingPrice: discountPrice ?? data.price,
            initialQty: data.initialStock,
            remainingQty: data.initialStock,
            supplierName: data.supplierName?.trim() || "Initial Inventory",
            notes: "Created alongside book record",
          },
        });
      }

      return created;
    });

    await logActivity({
      userId: admin.id,
      action: "CREATE_BOOK",
      entityType: "BOOK",
      entityId: book.id,
      description: `Added book "${book.title}" (ISBN: ${book.isbn}) with initial stock ${data.initialStock}.`,
    });

    invalidateCache(CACHE_TAGS.books, CACHE_TAGS.categories);
    return apiSuccess(book, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
