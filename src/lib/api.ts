import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiErrorResponse {
  success: false;
  error: string;
  details?: Record<string, string[]>;
}

export function apiSuccess<T>(
  data: T,
  status = 200,
  meta?: ApiSuccessResponse<T>["meta"]
) {
  return NextResponse.json<ApiSuccessResponse<T>>(
    meta ? { success: true, data, meta } : { success: true, data },
    { status }
  );
}

export function apiError(
  message: string,
  status = 400,
  details?: Record<string, string[]>
) {
  return NextResponse.json<ApiErrorResponse>(
    details ? { success: false, error: message, details } : { success: false, error: message },
    { status }
  );
}

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of error.issues) {
      const key = issue.path.join(".") || "root";
      if (!fieldErrors[key]) fieldErrors[key] = [];
      fieldErrors[key].push(issue.message);
    }
    return apiError("Validation failed. Please check the submitted fields.", 422, fieldErrors);
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      const target = (error.meta?.target as string[] | undefined)?.join(", ") || "record";
      return apiError(`A record with this ${target} already exists.`, 409);
    }
    if (error.code === "P2025") {
      return apiError("Requested record was not found.", 404);
    }
    if (error.code === "P2003") {
      return apiError("Cannot complete operation because related records depend on this item.", 409);
    }
  }

  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") {
      return apiError("Authentication required.", 401);
    }
    if (error.message === "FORBIDDEN") {
      return apiError("You do not have permission to perform this action.", 403);
    }
    return apiError(error.message || "Unexpected server error.", 500);
  }

  return apiError("Unexpected server error.", 500);
}

export function parsePagination(searchParams: URLSearchParams, defaultLimit = 20) {
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || String(defaultLimit), 10) || defaultLimit));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}
