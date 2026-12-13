import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose/jwt/verify";

const ACCESS_COOKIE = "folio_access_token";
const REFRESH_COOKIE = "folio_refresh_token";

async function readRoleFromRequest(request: NextRequest): Promise<string | null> {
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  if (accessToken) {
    try {
      const secret = new TextEncoder().encode(
        process.env.JWT_SECRET || "dev-folio-access-secret-change-me"
      );
      const { payload } = await jwtVerify(accessToken, secret);
      if (payload.role) return String(payload.role);
    } catch {
      // fall through to refresh token check
    }
  }

  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (refreshToken) {
    try {
      const secret = new TextEncoder().encode(
        process.env.JWT_REFRESH_SECRET || "dev-folio-refresh-secret-change-me"
      );
      const { payload } = await jwtVerify(refreshToken, secret);
      if (payload.role) return String(payload.role);
    } catch {
      return null;
    }
  }

  return null;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminPage = pathname.startsWith("/admin");
  const isAdminApi = pathname.startsWith("/api/admin");

  if (!isAdminPage && !isAdminApi) {
    return NextResponse.next();
  }

  const role = await readRoleFromRequest(request);

  if (!role) {
    if (isAdminApi) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      );
    }
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (role !== "SUPER_ADMIN" && role !== "STAFF") {
    if (isAdminApi) {
      return NextResponse.json(
        { success: false, error: "Insufficient permissions for admin area." },
        { status: 403 }
      );
    }
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
