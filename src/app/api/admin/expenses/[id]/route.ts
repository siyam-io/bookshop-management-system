import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const existing = await prisma.expense.delete({ where: { id } });

    await logActivity({
      userId: admin.id,
      action: "DELETE_EXPENSE",
      entityType: "EXPENSE",
      entityId: id,
      description: `Deleted expense "${existing.title}".`,
    });

    return apiSuccess({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
