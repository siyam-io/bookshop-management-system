import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api";
import { requireSuperAdmin } from "@/lib/auth";
import { staffUpdateSchema } from "@/validators/schemas";
import { logActivity } from "@/lib/activity";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const superAdmin = await requireSuperAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const data = staffUpdateSchema.parse(body);

    if (id === superAdmin.id && data.isActive === false) {
      return apiError("You cannot deactivate your own Super Admin account.", 400);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name.trim() } : {}),
        ...(data.phone !== undefined ? { phone: data.phone.trim() || null } : {}),
        ...(data.role !== undefined ? { role: data.role } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
      },
    });

    await logActivity({
      userId: superAdmin.id,
      action: "UPDATE_STAFF",
      entityType: "STAFF",
      entityId: updated.id,
      description: `Updated staff account ${updated.name} (role: ${updated.role}, active: ${updated.isActive}).`,
    });

    return apiSuccess(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
