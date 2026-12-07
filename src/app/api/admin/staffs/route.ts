import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api";
import { requireAdmin, requireSuperAdmin } from "@/lib/auth";
import { staffCreateSchema } from "@/validators/schemas";
import { logActivity } from "@/lib/activity";

export async function GET() {
  try {
    await requireAdmin();
    const staffs = await prisma.user.findMany({
      where: { role: { in: [Role.SUPER_ADMIN, Role.STAFF] } },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
    return apiSuccess(staffs);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const superAdmin = await requireSuperAdmin();
    const body = await request.json();
    const data = staffCreateSchema.parse(body);
    const email = data.email.toLowerCase().trim();

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return apiError("A user with this email already exists.", 409);

    const passwordHash = await bcrypt.hash(data.password, 12);
    const created = await prisma.user.create({
      data: {
        name: data.name.trim(),
        email,
        passwordHash,
        phone: data.phone?.trim() || null,
        role: data.role,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    await logActivity({
      userId: superAdmin.id,
      action: "CREATE_STAFF",
      entityType: "STAFF",
      entityId: created.id,
      description: `Added staff account ${created.name} (${created.role}).`,
    });

    return apiSuccess(created, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
