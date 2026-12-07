"use client";

import * as React from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart";
import { formatBDT } from "@/lib/utils";

export function CartDrawer() {
  const { items, isOpen, closeDrawer, updateQty, removeItem } = useCartStore();
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <Drawer
      open={isOpen}
      onClose={closeDrawer}
      title="Your Reading Bag"
      subtitle={`${items.reduce((s, i) => s + i.quantity, 0)} item(s) selected`}
      footer={
        items.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#78716A] dark:text-[#9B968E]">Subtotal</span>
              <span className="font-mono text-base font-semibold tabular-nums">
                {formatBDT(subtotal)}
              </span>
            </div>
            <p className="text-xs text-[#78716A] dark:text-[#8E8A84]">
              Shipping and applicable VAT are calculated at checkout.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Link href="/cart" onClick={closeDrawer}>
                <Button variant="outline" className="w-full">
                  View Bag
                </Button>
              </Link>
              <Link href="/checkout" onClick={closeDrawer}>
                <Button className="w-full">
                  Checkout
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Button>
              </Link>
            </div>
          </div>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <div className="py-16 text-center">
          <p className="font-serif text-base text-[#181614] dark:text-[#F1EFEA]">
            Your reading bag is empty.
          </p>
          <p className="mt-1 text-xs text-[#78716A] dark:text-[#9B968E]">
            Explore our catalog to add editions to your bag.
          </p>
          <Link href="/shop" onClick={closeDrawer} className="mt-5 inline-block">
            <Button variant="outline" size="sm">
              Browse Books
            </Button>
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-[#E5DFD5] dark:divide-[#2A2E34]">
          {items.map((item) => (
            <li key={item.bookId} className="flex gap-3.5 py-4 first:pt-0">
              <div className="h-20 w-14 shrink-0 overflow-hidden rounded border border-[#E5DFD5] bg-[#EFEAE0] dark:border-[#2E3238] dark:bg-[#23262A]">
                {item.coverImage && (
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <Link
                    href={`/shop/${item.slug}`}
                    onClick={closeDrawer}
                    className="line-clamp-1 font-serif text-sm font-medium hover:underline"
                  >
                    {item.title}
                  </Link>
                  <p className="truncate text-xs text-[#78716A]">{item.author}</p>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateQty(item.bookId, item.quantity - 1)}
                      className="rounded border border-[#D8D1C5] p-1 hover:bg-white dark:border-[#2E3238] dark:hover:bg-[#23262A]"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3 w-3" strokeWidth={1.75} />
                    </button>
                    <span className="w-6 text-center font-mono text-xs tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.bookId, item.quantity + 1)}
                      className="rounded border border-[#D8D1C5] p-1 hover:bg-white dark:border-[#2E3238] dark:hover:bg-[#23262A]"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3 w-3" strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.bookId)}
                      className="ml-1 text-[#78716A] hover:text-red-600"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                  <span className="font-mono text-xs font-semibold tabular-nums">
                    {formatBDT(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}
