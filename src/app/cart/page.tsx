"use client";

import * as React from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import { StoreHeader } from "@/components/features/store-header";
import { StoreFooter } from "@/components/features/store-footer";
import { CartDrawer } from "@/components/features/cart-drawer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useCartStore } from "@/store/cart";
import { formatBDT } from "@/lib/utils";
import type { SessionUser } from "@/types";

export default function CartPage() {
  const { items, updateQty, removeItem, clearCart } = useCartStore();
  const [user, setUser] = React.useState<SessionUser | null>(null);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setUser(j.data.user);
      });
  }, []);

  const subtotal = mounted ? items.reduce((s, i) => s + i.price * i.quantity, 0) : 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] dark:bg-[#141517]">
      <StoreHeader user={user} />
      <CartDrawer />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between border-b border-[#E5DFD5] pb-5 dark:border-[#262A30]">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#8C3B2B] dark:text-[#C86B56]">
              Reading Bag
            </p>
            <h1 className="mt-1 font-serif text-3xl font-medium">Shopping Cart</h1>
          </div>
          {mounted && items.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clearCart}>
              Clear Bag
            </Button>
          )}
        </div>

        {!mounted ? (
          <p className="text-sm text-[#78716A]">Loading bag...</p>
        ) : items.length === 0 ? (
          <Card>
            <EmptyState
              title="Your reading bag is empty"
              description="Browse our curated catalog to select titles for delivery."
              action={
                <Link href="/shop">
                  <Button>Browse Books</Button>
                </Link>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <Card className="lg:col-span-8">
              <ul className="divide-y divide-[#EDE8DF] dark:divide-[#262A30]">
                {items.map((item) => (
                  <li key={item.bookId} className="flex gap-4 p-5">
                    <div className="h-24 w-16 shrink-0 overflow-hidden rounded border border-[#E5DFD5] bg-[#EFEAE0] dark:border-[#2E3238] dark:bg-[#23262A]">
                      {item.coverImage && (
                        <img
                          src={item.coverImage}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <Link
                            href={`/shop/${item.slug}`}
                            className="font-serif text-base font-medium hover:underline"
                          >
                            {item.title}
                          </Link>
                          <p className="text-xs text-[#78716A]">{item.author}</p>
                          <p className="mt-0.5 font-mono text-[11px] text-[#78716A]">
                            ISBN {item.isbn}
                          </p>
                        </div>
                        <span className="font-mono text-sm font-semibold tabular-nums">
                          {formatBDT(item.price * item.quantity)}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateQty(item.bookId, item.quantity - 1)}
                            className="rounded border border-[#D8D1C5] p-1 hover:bg-[#FAF8F5] dark:border-[#2E3238] dark:hover:bg-[#23262A]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                          <span className="w-8 text-center font-mono text-xs tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.bookId, item.quantity + 1)}
                            className="rounded border border-[#D8D1C5] p-1 hover:bg-[#FAF8F5] dark:border-[#2E3238] dark:hover:bg-[#23262A]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.bookId)}
                          className="inline-flex items-center gap-1 text-xs text-[#78716A] hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="h-fit lg:col-span-4">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-[#78716A]">Subtotal</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {formatBDT(subtotal)}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#78716A]">
                  Orders over ৳2,000 qualify for complimentary nationwide shipping. Tax and
                  courier charges are finalized at checkout.
                </p>
                <Link href="/checkout" className="block">
                  <Button size="lg" className="w-full">
                    Proceed to Checkout
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
      <StoreFooter />
    </div>
  );
}
