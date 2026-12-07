import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api";
import { getSessionUser, requireAuth } from "@/lib/auth";
import { passwordUpdateSchema, profileUpdateSchema } from "@/validators/schemas";

export async function GET() {
  try {
    const user = await getSessionUser();
    return apiSuccess({ user });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();

    if (body.currentPassword && body.newPassword) {
      const parsed = passwordUpdateSchema.parse(body);
      const record = await prisma.user.findUnique({ where: { id: session.id } });
      if (!record) return apiError("Account not found.", 404);

      const matches = await bcrypt.compare(parsed.currentPassword, record.passwordHash);
      if (!matches) {
        return apiError("Current password is incorrect.", 400);
      }

      const passwordHash = await bcrypt.hash(parsed.newPassword, 12);
      await prisma.user.update({
        where: { id: session.id },
        data: { passwordHash },
      });

      return apiSuccess({ message: "Password updated successfully." });
    }

    const parsed = profileUpdateSchema.parse(body);
    const updated = await prisma.user.update({
      where: { id: session.id },
      data: {
        name: parsed.name.trim(),
        phone: parsed.phone?.trim() || null,
        address: parsed.address?.trim() || null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        isActive: true,
      },
    });

    return apiSuccess({ user: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
