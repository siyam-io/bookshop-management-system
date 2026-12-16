"use client";

import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { formatBDT } from "@/lib/utils";
import { toast } from "@/store/toast";

export interface BookCardData {
  id: string;
  title: string;
  slug: string;
  isbn: string;
  author: string;
  categoryName?: string;
  price: number;
  discountPrice: number | null;
  effectivePrice: number;
  coverImage: string | null;
  totalStock: number;
}

export function BookCard({
  book,
  priority = false,
}: {
  book: BookCardData;
  priority?: boolean;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const outOfStock = book.totalStock <= 0;

  function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    if (outOfStock) return;
    addItem({
      bookId: book.id,
      title: book.title,
      slug: book.slug,
      author: book.author,
      isbn: book.isbn,
      coverImage: book.coverImage,
      price: book.effectivePrice,
      maxStock: book.totalStock,
    });
    toast(`Added "${book.title}" to your bag.`, "success");
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-[#E5DFD5] bg-white transition-colors hover:border-[#C5BCB0] dark:border-[#262A30] dark:bg-[#1B1D20] dark:hover:border-[#3A3F47]">
      <Link
        href={`/shop/${book.slug}`}
        className="relative aspect-[3/4] w-full overflow-hidden bg-[#F2EDE4] dark:bg-[#23262A]"
      >
        {book.coverImage ? (
          <Image
            src={book.coverImage}
            alt={`${book.title} by ${book.author} — book cover`}
            fill
            priority={priority}
            fetchPriority={priority ? "high" : undefined}
            loading={priority ? "eager" : "lazy"}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-6 text-center font-serif text-lg text-[#5C564E] dark:text-[#A6A199]">
            {book.title}
          </div>
        )}
        {outOfStock && (
          <span className="absolute left-3 top-3 rounded border border-[#181614]/20 bg-[#FAF8F5]/95 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#181614] dark:bg-[#141517]/95 dark:text-[#F1EFEA]">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        {book.categoryName && (
          <p className="text-[11px] font-medium uppercase tracking-widest text-[#8C3B2B] dark:text-[#D97A66]">
            {book.categoryName}
          </p>
        )}
        <Link href={`/shop/${book.slug}`} className="mt-1">
          <h3 className="line-clamp-1 font-serif text-base font-medium text-[#181614] group-hover:underline dark:text-[#F1EFEA]">
            {book.title}
          </h3>
        </Link>
        <p className="mt-0.5 truncate text-xs text-[#5C564E] dark:text-[#A6A199]">
          {book.author}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-[#EDE8DF] pt-3.5 dark:border-[#262A30]">
          <div className="font-mono tabular-nums">
            <span className="text-sm font-semibold text-[#181614] dark:text-[#F1EFEA]">
              {formatBDT(book.effectivePrice)}
            </span>
            {book.discountPrice && (
              <span className="ml-1.5 text-xs text-[#5C564E] line-through dark:text-[#A6A199]">
                {formatBDT(book.price)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={handleQuickAdd}
            aria-label={`Add ${book.title} to reading bag`}
            className="inline-flex items-center gap-1 rounded border border-[#D8D1C5] px-2.5 py-1 text-xs font-medium text-[#181614] transition-colors hover:border-[#181614] hover:bg-[#181614] hover:text-[#FAF8F5] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2E3238] dark:text-[#F1EFEA] dark:hover:border-[#F1EFEA] dark:hover:bg-[#F1EFEA] dark:hover:text-[#141517]"
          >
            <Plus className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
