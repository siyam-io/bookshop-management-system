import * as React from "react";
import { StoreShell } from "@/components/features/store-shell";
import { ShopCatalogClient } from "@/components/features/shop-catalog-client";

export const dynamic = "force-dynamic";

export default function ShopPage() {
  return (
    <StoreShell>
      <React.Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-[#78716A]">
            Loading catalog...
          </div>
        }
      >
        <ShopCatalogClient />
      </React.Suspense>
    </StoreShell>
  );
}
