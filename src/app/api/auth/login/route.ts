import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api";
import { setAuthCookies } from "@/lib/auth";
import { loginSchema } from "@/validators/schemas";
import { logActivity } from "@/lib/activity";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = loginSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user || !user.isActive) {
      return apiError("Invalid email or password.", 401);
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return apiError("Invalid email or password.", 401);
    }

    await setAuthCookies({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    if (user.role === "SUPER_ADMIN" || user.role === "STAFF") {
      await logActivity({
        userId: user.id,
        action: "AUTH_LOGIN",
        entityType: "USER",
        entityId: user.id,
        description: `${user.name} signed into the back-office.`,
      });
    }

    return apiSuccess({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
