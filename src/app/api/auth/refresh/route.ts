import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError } from "@/lib/api";
import { REFRESH_COOKIE_NAME, setAuthCookies, verifyRefreshToken } from "@/lib/auth";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;
    if (!refreshToken) return apiError("No refresh token present.", 401);

    const payload = await verifyRefreshToken(refreshToken);
    if (!payload) return apiError("Invalid or expired refresh token.", 401);

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, name: true, email: true, role: true, isActive: true },
    });

    if (!user || !user.isActive) {
      return apiError("Account inactive or not found.", 401);
    }

    await setAuthCookies({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return apiSuccess({ refreshed: true });
  } catch (error) {
    return handleApiError(error);
  }
}
