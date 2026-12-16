import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { categorySchema } from "@/validators/schemas";
import { slugify } from "@/lib/utils";
import { logActivity } from "@/lib/activity";
import { CACHE_TAGS, invalidateCache } from "@/lib/cache";

export async function GET() {
  try {
    await requireAdmin();
    const categories = await prisma.category.findMany({
      orderBy: [{ parentId: "asc" }, { name: "asc" }],
      include: {
        parent: { select: { id: true, name: true } },
        _count: { select: { books: true, children: true } },
      },
    });
    return apiSuccess(categories);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();
    const data = categorySchema.parse(body);

    const slug = data.slug?.trim() ? slugify(data.slug) : slugify(data.name);

    const category = await prisma.category.create({
      data: {
        name: data.name.trim(),
        slug,
        description: data.description?.trim() || null,
        metaTitle: data.metaTitle?.trim() || null,
        metaDescription: data.metaDescription?.trim() || null,
        parentId: data.parentId || null,
      },
    });

    await logActivity({
      userId: admin.id,
      action: "CREATE_CATEGORY",
      entityType: "CATEGORY",
      entityId: category.id,
      description: `Created category "${category.name}".`,
    });

    invalidateCache(CACHE_TAGS.categories);
    return apiSuccess(category, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
