"use client";

import * as React from "react";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart";
import { toast } from "@/store/toast";

interface AddToCartProps {
  book: {
    id: string;
    title: string;
    slug: string;
    isbn: string;
    author: string;
    coverImage: string | null;
    effectivePrice: number;
    totalStock: number;
  };
}

export function AddToCartButton({ book }: AddToCartProps) {
  const addItem = useCartStore((s) => s.addItem);
  const [qty, setQty] = React.useState(1);
  const outOfStock = book.totalStock <= 0;

  function handleAdd() {
    if (outOfStock) return;
    addItem(
      {
        bookId: book.id,
        title: book.title,
        slug: book.slug,
        isbn: book.isbn,
        author: book.author,
        coverImage: book.coverImage,
        price: book.effectivePrice,
        maxStock: book.totalStock,
      },
      qty
    );
    toast(`Added ${qty} copy of "${book.title}" to your bag.`, "success");
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center rounded-md border border-[#D8D1C5] bg-white dark:border-[#2E3238] dark:bg-[#1B1D20]">
        <button
          type="button"
          aria-label="Decrease quantity"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          className="px-3 py-2 text-sm text-[#4A453F] hover:text-[#181614] dark:text-[#A8A39B] dark:hover:text-[#F1EFEA]"
        >
          −
        </button>
        <span aria-live="polite" className="w-10 text-center font-mono text-sm tabular-nums">
          {qty}
        </span>
        <button
          type="button"
          aria-label="Increase quantity"
          onClick={() => setQty((q) => Math.min(book.totalStock || 1, q + 1))}
          className="px-3 py-2 text-sm text-[#4A453F] hover:text-[#181614] dark:text-[#A8A39B] dark:hover:text-[#F1EFEA]"
        >
          +
        </button>
      </div>

      <Button size="lg" disabled={outOfStock} onClick={handleAdd} className="min-w-[200px]">
        <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
        {outOfStock ? "Out of Stock" : "Add to Reading Bag"}
      </Button>
    </div>
  );
}
