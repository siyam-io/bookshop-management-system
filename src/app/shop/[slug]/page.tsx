import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StoreShell } from "@/components/features/store-shell";
import { AddToCartButton } from "@/components/features/add-to-cart-button";
import { BookCard } from "@/components/features/book-card";
import { StatusTag } from "@/components/ui/status-tag";
import { formatBDT, toNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const book = await prisma.book.findUnique({
    where: { slug },
    include: {
      category: true,
      batches: { select: { remainingQty: true } },
    },
  });

  if (!book || book.isArchived) {
    notFound();
  }

  const price = toNumber(book.price);
  const discountPrice = book.discountPrice !== null ? toNumber(book.discountPrice) : null;
  const effectivePrice = discountPrice ?? price;
  const totalStock = book.batches.reduce((s, b) => s + b.remainingQty, 0);

  const related = await prisma.book.findMany({
    where: {
      categoryId: book.categoryId,
      id: { not: book.id },
      isArchived: false,
    },
    take: 4,
    include: {
      category: { select: { name: true } },
      batches: { select: { remainingQty: true } },
    },
  });

  return (
    <StoreShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href="/shop"
          className="mb-8 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#78716A] hover:text-[#181614] dark:hover:text-[#F1EFEA]"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Back to Catalog
        </Link>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Cover Preview */}
          <div className="lg:col-span-5">
            <div className="aspect-[3/4] overflow-hidden rounded-lg border border-[#E5DFD5] bg-[#F2EDE4] dark:border-[#262A30] dark:bg-[#1B1D20]">
              {book.coverImage ? (
                <img
                  src={book.coverImage}
                  alt={book.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center p-10 text-center font-serif text-2xl text-[#78716A]">
                  {book.title}
                </div>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-widest text-[#8C3B2B] dark:text-[#C86B56]">
              {book.category.name}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#181614] sm:text-4xl dark:text-[#F1EFEA]">
              {book.title}
            </h1>
            <p className="mt-2 text-base text-[#5C564E] dark:text-[#A8A39B]">
              By <span className="font-medium text-[#181614] dark:text-[#F1EFEA]">{book.author}</span>
            </p>

            <div className="mt-6 flex items-baseline gap-3">
              <span className="font-mono text-2xl font-semibold tabular-nums">
                {formatBDT(effectivePrice)}
              </span>
              {discountPrice && (
                <span className="font-mono text-base text-[#78716A] line-through tabular-nums">
                  {formatBDT(price)}
                </span>
              )}
              <StatusTag
                tone={
                  totalStock === 0 ? "danger" : totalStock <= 5 ? "warning" : "success"
                }
              >
                {totalStock === 0
                  ? "Out of Stock"
                  : totalStock <= 5
                    ? `Only ${totalStock} left`
                    : `${totalStock} in stock`}
              </StatusTag>
            </div>

            <div className="mt-6 border-y border-[#E5DFD5] py-5 dark:border-[#262A30]">
              <p className="text-sm leading-relaxed text-[#4A453F] dark:text-[#C5C0B8]">
                {book.description}
              </p>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-4 text-xs sm:grid-cols-3">
              <div>
                <dt className="uppercase tracking-wider text-[#78716A]">ISBN</dt>
                <dd className="mt-1 font-mono font-medium">{book.isbn}</dd>
              </div>
              <div>
                <dt className="uppercase tracking-wider text-[#78716A]">Publisher</dt>
                <dd className="mt-1 font-medium">{book.publisher}</dd>
              </div>
              <div>
                <dt className="uppercase tracking-wider text-[#78716A]">Department</dt>
                <dd className="mt-1 font-medium">{book.category.name}</dd>
              </div>
            </dl>

            <div className="mt-8">
              <AddToCartButton
                book={{
                  id: book.id,
                  title: book.title,
                  slug: book.slug,
                  isbn: book.isbn,
                  author: book.author,
                  coverImage: book.coverImage,
                  effectivePrice,
                  totalStock,
                }}
              />
            </div>
          </div>
        </div>

        {/* Related Books */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-[#E5DFD5] pt-12 dark:border-[#262A30]">
            <h2 className="mb-6 font-serif text-2xl font-medium">
              More in {book.category.name}
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((r) => {
                const p = toNumber(r.price);
                const dp = r.discountPrice !== null ? toNumber(r.discountPrice) : null;
                return (
                  <BookCard
                    key={r.id}
                    book={{
                      id: r.id,
                      title: r.title,
                      slug: r.slug,
                      isbn: r.isbn,
                      author: r.author,
                      categoryName: r.category.name,
                      price: p,
                      discountPrice: dp,
                      effectivePrice: dp ?? p,
                      coverImage: r.coverImage,
                      totalStock: r.batches.reduce((s, b) => s + b.remainingQty, 0),
                    }}
                  />
                );
              })}
            </div>
          </section>
        )}
      </div>
    </StoreShell>
  );
}
