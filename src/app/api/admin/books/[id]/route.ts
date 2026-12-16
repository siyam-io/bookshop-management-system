import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { bookUpdateSchema } from "@/validators/schemas";
import { slugify, toNumber } from "@/lib/utils";
import { logActivity } from "@/lib/activity";
import { CACHE_TAGS, invalidateCache } from "@/lib/cache";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const book = await prisma.book.findUnique({
      where: { id },
      include: {
        category: true,
        batches: { orderBy: { receivedDate: "desc" } },
      },
    });
    if (!book) return apiError("Book not found.", 404);

    return apiSuccess({
      ...book,
      price: toNumber(book.price),
      discountPrice: book.discountPrice !== null ? toNumber(book.discountPrice) : null,
      batches: book.batches.map((bt) => ({
        ...bt,
        costPrice: toNumber(bt.costPrice),
        sellingPrice: toNumber(bt.sellingPrice),
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const data = bookUpdateSchema.parse(body);

    const discountPrice =
      data.discountPrice === undefined
        ? undefined
        : data.discountPrice === "" || data.discountPrice === null
          ? null
          : Number(data.discountPrice);

    const updated = await prisma.book.update({
      where: { id },
      data: {
        ...(data.title !== undefined ? { title: data.title.trim() } : {}),
        ...(data.slug !== undefined ? { slug: slugify(data.slug) } : {}),
        ...(data.isbn !== undefined ? { isbn: data.isbn.trim() } : {}),
        ...(data.author !== undefined ? { author: data.author.trim() } : {}),
        ...(data.publisher !== undefined ? { publisher: data.publisher.trim() } : {}),
        ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
        ...(data.price !== undefined ? { price: data.price } : {}),
        ...(discountPrice !== undefined ? { discountPrice } : {}),
        ...(data.description !== undefined ? { description: data.description.trim() } : {}),
        ...(data.coverImage !== undefined ? { coverImage: data.coverImage?.trim() || null } : {}),
        ...(data.metaTitle !== undefined ? { metaTitle: data.metaTitle?.trim() || null } : {}),
        ...(data.metaDescription !== undefined
          ? { metaDescription: data.metaDescription?.trim() || null }
          : {}),
        ...(data.isFeatured !== undefined ? { isFeatured: data.isFeatured } : {}),
        ...(data.isBestseller !== undefined ? { isBestseller: data.isBestseller } : {}),
        ...(data.isArchived !== undefined ? { isArchived: data.isArchived } : {}),
      },
    });

    await logActivity({
      userId: admin.id,
      action: data.isArchived !== undefined ? (data.isArchived ? "ARCHIVE_BOOK" : "RESTORE_BOOK") : "UPDATE_BOOK",
      entityType: "BOOK",
      entityId: updated.id,
      description: `Updated book "${updated.title}".`,
    });

    invalidateCache(CACHE_TAGS.books, CACHE_TAGS.categories);
    return apiSuccess(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const updated = await prisma.book.update({
      where: { id },
      data: { isArchived: true },
    });

    await logActivity({
      userId: admin.id,
      action: "ARCHIVE_BOOK",
      entityType: "BOOK",
      entityId: id,
      description: `Archived book "${updated.title}".`,
    });

    invalidateCache(CACHE_TAGS.books, CACHE_TAGS.categories);
    return apiSuccess({ archived: true });
  } catch (error) {
    return handleApiError(error);
  }
}
