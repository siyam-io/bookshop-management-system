import { apiSuccess, handleApiError } from "@/lib/api";
import { clearAuthCookies } from "@/lib/auth";

export async function POST() {
  try {
    await clearAuthCookies();
    return apiSuccess({ message: "Signed out successfully." });
  } catch (error) {
    return handleApiError(error);
  }
}
