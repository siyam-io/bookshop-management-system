import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { apiError, apiSuccess, handleApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

function getCloudinaryCredentials(): {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
} | null {
  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    return {
      cloudName: process.env.CLOUDINARY_CLOUD_NAME.trim(),
      apiKey: process.env.CLOUDINARY_API_KEY.trim(),
      apiSecret: process.env.CLOUDINARY_API_SECRET.trim(),
    };
  }

  // Fallback: parse standard CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
  if (process.env.CLOUDINARY_URL) {
    try {
      const parsed = new URL(process.env.CLOUDINARY_URL.trim());
      if (parsed.username && parsed.password && parsed.hostname) {
        return {
          cloudName: parsed.hostname,
          apiKey: decodeURIComponent(parsed.username),
          apiSecret: decodeURIComponent(parsed.password),
        };
      }
    } catch {
      return null;
    }
  }

  return null;
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const creds = getCloudinaryCredentials();
    if (!creds) {
      return apiError(
        "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your environment variables.",
        503
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const rawFolder = formData.get("folder");
    const folder =
      typeof rawFolder === "string" && rawFolder.trim()
        ? rawFolder.trim().replace(/[^a-zA-Z0-9/_-]/g, "")
        : "folio-bookshop/books";

    if (!(file instanceof File)) {
      return apiError("Please provide an image file to upload.", 400);
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return apiError("Unsupported image format. Upload JPG, PNG, WebP, or AVIF.", 400);
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return apiError("Image size must be 5MB or smaller.", 400);
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
    const signature = crypto
      .createHash("sha1")
      .update(`${paramsToSign}${creds.apiSecret}`)
      .digest("hex");

    const uploadBody = new FormData();
    uploadBody.append("file", file);
    uploadBody.append("api_key", creds.apiKey);
    uploadBody.append("timestamp", String(timestamp));
    uploadBody.append("folder", folder);
    uploadBody.append("signature", signature);

    const cloudinaryRes = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(creds.cloudName)}/image/upload`,
      {
        method: "POST",
        body: uploadBody,
      }
    );

    const cloudinaryJson = (await cloudinaryRes.json()) as {
      secure_url?: string;
      public_id?: string;
      width?: number;
      height?: number;
      error?: { message?: string };
    };

    if (!cloudinaryRes.ok || !cloudinaryJson.secure_url) {
      return apiError(
        cloudinaryJson.error?.message || "Cloudinary upload failed.",
        502
      );
    }

    return apiSuccess(
      {
        url: cloudinaryJson.secure_url,
        publicId: cloudinaryJson.public_id,
        width: cloudinaryJson.width,
        height: cloudinaryJson.height,
      },
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}
