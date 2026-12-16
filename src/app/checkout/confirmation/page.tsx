import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { StoreShell } from "@/components/features/store-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Order Confirmation",
  path: "/checkout/confirmation",
  noIndex: true,
});

export default async function CheckoutConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; order?: string; method?: string }>;
}) {
  const { status = "success", order = "", method = "" } = await searchParams;
  const isSuccess = status === "success";

  return (
    <StoreShell>
      <div className="mx-auto max-w-xl px-4 py-20 sm:px-6">
        <Card>
          <CardContent className="p-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#E5DFD5] bg-[#FAF8F5] dark:border-[#2E3238] dark:bg-[#141517]">
              {isSuccess ? (
                <CheckCircle2
                  className="h-6 w-6 text-emerald-700 dark:text-emerald-400"
                  strokeWidth={1.75}
                />
              ) : (
                <AlertCircle
                  className="h-6 w-6 text-red-700 dark:text-red-400"
                  strokeWidth={1.75}
                />
              )}
            </div>

            <h1 className="font-serif text-2xl font-medium">
              {isSuccess
                ? "Thank you. Your order is confirmed."
                : status === "cancelled"
                  ? "Payment was cancelled."
                  : "Payment could not be completed."}
            </h1>

            {order && (
              <p className="mt-2 font-mono text-xs uppercase tracking-wider text-[#78716A]">
                Order Reference: <span className="font-semibold text-[#181614] dark:text-[#F1EFEA]">{order}</span>
              </p>
            )}

            <p className="mt-3 text-sm leading-relaxed text-[#5C564E] dark:text-[#A8A39B]">
              {isSuccess
                ? method === "COD"
                  ? "Your Cash on Delivery order has been logged and inventory has been reserved. Our courier desk will contact you prior to dispatch."
                  : "Your online payment has been verified and your parcel is entering preparation."
                : "No stock was deducted for this unsuccessful payment. You may retry checkout or select Cash on Delivery."}
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/shop">
                <Button>Continue Browsing</Button>
              </Link>
              <Link href="/account">
                <Button variant="outline">View My Orders</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </StoreShell>
  );
}
