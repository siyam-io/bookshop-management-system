import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { stockAdjustSchema } from "@/validators/schemas";
import { logActivity } from "@/lib/activity";
import { CACHE_TAGS, invalidateCache } from "@/lib/cache";

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();
    const data = stockAdjustSchema.parse(body);

    const batch = await prisma.stockBatch.findUnique({
      where: { id: data.batchId },
      include: { book: { select: { title: true } } },
    });

    if (!batch) return apiError("Stock batch not found.", 404);
    const nextQty = batch.remainingQty + data.quantityChange;
    if (nextQty < 0) {
      return apiError(
        `Adjustment would result in negative stock (current remaining: ${batch.remainingQty}).`,
        400
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedBatch = await tx.stockBatch.update({
        where: { id: batch.id },
        data: { remainingQty: nextQty },
      });

      const adjustment = await tx.stockAdjustment.create({
        data: {
          batchId: batch.id,
          bookId: batch.bookId,
          userId: admin.id,
          quantityChange: data.quantityChange,
          reason: data.reason.trim(),
          notes: data.notes?.trim() || null,
        },
      });

      return { updatedBatch, adjustment };
    });

    await logActivity({
      userId: admin.id,
      action: "ADJUST_STOCK",
      entityType: "STOCK_BATCH",
      entityId: batch.id,
      description: `Adjusted batch ${batch.batchNumber} for "${batch.book.title}" by ${
        data.quantityChange > 0 ? `+${data.quantityChange}` : data.quantityChange
      } (${data.reason}).`,
    });

    invalidateCache(CACHE_TAGS.books);
    return apiSuccess(result, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
