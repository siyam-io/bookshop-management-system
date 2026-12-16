import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { settingsUpdateSchema, storefrontUpdateSchema } from "@/validators/schemas";
import { toNumber } from "@/lib/utils";
import { logActivity } from "@/lib/activity";
import { CACHE_TAGS, invalidateCache } from "@/lib/cache";

async function ensureSettings() {
  return prisma.storeSetting.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });
}

export async function GET() {
  try {
    await requireAdmin();
    const s = await ensureSettings();
    return apiSuccess({
      ...s,
      taxRate: toNumber(s.taxRate),
      shippingCharge: toNumber(s.shippingCharge),
      freeShippingMin: toNumber(s.freeShippingMin),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();

    if (body.scope === "storefront") {
      const data = storefrontUpdateSchema.parse(body);
      const updated = await prisma.storeSetting.upsert({
        where: { id: "default" },
        update: {
          heroTitle: data.heroTitle.trim(),
          heroSubtitle: data.heroSubtitle.trim(),
          featuredBookIds: data.featuredBookIds,
        },
        create: {
          id: "default",
          heroTitle: data.heroTitle.trim(),
          heroSubtitle: data.heroSubtitle.trim(),
          featuredBookIds: data.featuredBookIds,
        },
      });

      await logActivity({
        userId: admin.id,
        action: "UPDATE_STOREFRONT",
        entityType: "SETTINGS",
        entityId: "default",
        description: `Updated storefront hero copy and ${data.featuredBookIds.length} featured books.`,
      });

      invalidateCache(CACHE_TAGS.settings);
      return apiSuccess(updated);
    }

    const data = settingsUpdateSchema.parse(body);
    const updated = await prisma.storeSetting.upsert({
      where: { id: "default" },
      update: {
        storeName: data.storeName.trim(),
        tagline: data.tagline.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        address: data.address.trim(),
        currency: data.currency.trim().toUpperCase(),
        currencySymbol: data.currencySymbol.trim(),
        taxRate: data.taxRate,
        shippingCharge: data.shippingCharge,
        freeShippingMin: data.freeShippingMin,
        sslStoreId: data.sslStoreId.trim(),
        sslStorePasswd: data.sslStorePasswd.trim(),
        sslIsLive: data.sslIsLive,
      },
      create: {
        id: "default",
        storeName: data.storeName.trim(),
        tagline: data.tagline.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        address: data.address.trim(),
        currency: data.currency.trim().toUpperCase(),
        currencySymbol: data.currencySymbol.trim(),
        taxRate: data.taxRate,
        shippingCharge: data.shippingCharge,
        freeShippingMin: data.freeShippingMin,
        sslStoreId: data.sslStoreId.trim(),
        sslStorePasswd: data.sslStorePasswd.trim(),
        sslIsLive: data.sslIsLive,
      },
    });

    await logActivity({
      userId: admin.id,
      action: "UPDATE_SETTINGS",
      entityType: "SETTINGS",
      entityId: "default",
      description: `Updated store configuration (${updated.storeName}, tax ${data.taxRate}%, shipping ${data.shippingCharge}).`,
    });

    invalidateCache(CACHE_TAGS.settings);
    return apiSuccess({
      ...updated,
      taxRate: toNumber(updated.taxRate),
      shippingCharge: toNumber(updated.shippingCharge),
      freeShippingMin: toNumber(updated.freeShippingMin),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
