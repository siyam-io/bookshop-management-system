import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { orderUpdateSchema } from "@/validators/schemas";
import { restoreBookStock } from "@/services/inventory";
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
    const data = orderUpdateSchema.parse(body);

    const existing = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!existing) return apiError("Order not found.", 404);

    const updated = await prisma.$transaction(async (tx) => {
      // Restore stock if transitioning into CANCELLED from a non-cancelled state
      if (data.status === "CANCELLED" && existing.status !== "CANCELLED") {
        for (const item of existing.items) {
          await restoreBookStock(tx, item.bookId, item.quantity, item.batchId);
        }
      }

      return tx.order.update({
        where: { id },
        data: {
          ...(data.status ? { status: data.status } : {}),
          ...(data.paymentStatus ? { paymentStatus: data.paymentStatus } : {}),
          ...(data.notes !== undefined ? { notes: data.notes } : {}),
        },
      });
    });

    await logActivity({
      userId: admin.id,
      action: "UPDATE_ORDER",
      entityType: "ORDER",
      entityId: updated.id,
      description: `Updated order ${updated.orderNumber} -> status: ${updated.status}, payment: ${updated.paymentStatus}.`,
    });

    invalidateCache(CACHE_TAGS.books);
    return apiSuccess(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
