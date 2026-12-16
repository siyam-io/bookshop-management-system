import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { categorySchema } from "@/validators/schemas";
import { slugify } from "@/lib/utils";
import { logActivity } from "@/lib/activity";
import { CACHE_TAGS, invalidateCache } from "@/lib/cache";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const data = categorySchema.parse(body);

    if (data.parentId === id) {
      return apiError("A category cannot be its own parent.", 400);
    }

    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: data.name.trim(),
        slug: data.slug?.trim() ? slugify(data.slug) : slugify(data.name),
        description: data.description?.trim() || null,
        metaTitle: data.metaTitle?.trim() || null,
        metaDescription: data.metaDescription?.trim() || null,
        parentId: data.parentId || null,
      },
    });

    await logActivity({
      userId: admin.id,
      action: "UPDATE_CATEGORY",
      entityType: "CATEGORY",
      entityId: updated.id,
      description: `Updated category "${updated.name}".`,
    });

    invalidateCache(CACHE_TAGS.categories);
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

    const existing = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { books: true } } },
    });

    if (!existing) return apiError("Category not found.", 404);
    if (existing._count.books > 0) {
      return apiError("Reassign or remove books in this category before deleting it.", 409);
    }

    await prisma.category.delete({ where: { id } });

    await logActivity({
      userId: admin.id,
      action: "DELETE_CATEGORY",
      entityType: "CATEGORY",
      entityId: id,
      description: `Deleted category "${existing.name}".`,
    });

    invalidateCache(CACHE_TAGS.categories);
    return apiSuccess({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
