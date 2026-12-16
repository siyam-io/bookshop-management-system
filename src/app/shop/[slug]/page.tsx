import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StoreShell } from "@/components/features/store-shell";
import { AddToCartButton } from "@/components/features/add-to-cart-button";
import { BookCard } from "@/components/features/book-card";
import { StatusTag } from "@/components/ui/status-tag";
import { JsonLd } from "@/components/shared/JsonLd";
import { buildMetadata } from "@/lib/seo";
import {
  buildBookProductSchema,
  buildBreadcrumbSchema,
} from "@/lib/structured-data";
import { formatBDT, toNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const book = await prisma.book.findUnique({
    where: { slug },
    include: { category: { select: { name: true } } },
  });

  if (!book || book.isArchived) {
    return buildMetadata({ title: "Book Not Found", path: `/shop/${slug}`, noIndex: true });
  }

  return buildMetadata({
    title: book.metaTitle || `${book.title} by ${book.author}`,
    description:
      book.metaDescription ||
      `${book.description.slice(0, 145)} — ISBN ${book.isbn}, published by ${book.publisher}.`,
    path: `/shop/${book.slug}`,
    image: book.ogImage || book.coverImage,
    keywords: [book.title, book.author, book.publisher, book.isbn, book.category.name],
  });
}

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

  const schemas = [
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Shop", path: "/shop" },
      { name: book.category.name, path: `/shop?category=${book.category.slug}` },
      { name: book.title, path: `/shop/${book.slug}` },
    ]),
    buildBookProductSchema({
      title: book.title,
      slug: book.slug,
      isbn: book.isbn,
      author: book.author,
      publisher: book.publisher,
      categoryName: book.category.name,
      description: book.description,
      coverImage: book.coverImage,
      effectivePrice,
      totalStock,
      currency: "BDT",
    }),
  ];

  return (
    <StoreShell>
      <JsonLd data={schemas} />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Visible Semantic Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#5C564E] dark:text-[#A6A199]">
            <li>
              <Link href="/" className="hover:text-[#181614] dark:hover:text-[#F1EFEA]">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3 w-3" />
            </li>
            <li>
              <Link href="/shop" className="hover:text-[#181614] dark:hover:text-[#F1EFEA]">
                Shop
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3 w-3" />
            </li>
            <li>
              <Link
                href={`/shop?category=${book.category.slug}`}
                className="hover:text-[#181614] dark:hover:text-[#F1EFEA]"
              >
                {book.category.name}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3 w-3" />
            </li>
            <li aria-current="page" className="font-medium text-[#181614] dark:text-[#F1EFEA]">
              {book.title}
            </li>
          </ol>
        </nav>

        <Link
          href="/shop"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#5C564E] hover:text-[#181614] dark:text-[#A6A199] dark:hover:text-[#F1EFEA]"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          Back to Catalog
        </Link>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Primary LCP Cover Preview */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[3/4] overflow-hidden rounded-lg border border-[#E5DFD5] bg-[#F2EDE4] dark:border-[#262A30] dark:bg-[#1B1D20]">
              {book.coverImage ? (
                <Image
                  src={book.coverImage}
                  alt={`${book.title} by ${book.author} — front cover`}
                  fill
                  priority
                  fetchPriority="high"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center p-10 text-center font-serif text-2xl text-[#5C564E] dark:text-[#A6A199]">
                  {book.title}
                </div>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-widest text-[#8C3B2B] dark:text-[#D97A66]">
              {book.category.name}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#181614] sm:text-4xl dark:text-[#F1EFEA]">
              {book.title}
            </h1>
            <p className="mt-2 text-base text-[#433E38] dark:text-[#CBC6BE]">
              By <span className="font-medium text-[#181614] dark:text-[#F1EFEA]">{book.author}</span>
            </p>

            <div className="mt-6 flex items-baseline gap-3">
              <span className="font-mono text-2xl font-semibold tabular-nums">
                {formatBDT(effectivePrice)}
              </span>
              {discountPrice && (
                <span className="font-mono text-base text-[#5C564E] line-through tabular-nums dark:text-[#A6A199]">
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
              <p className="text-sm leading-relaxed text-[#433E38] dark:text-[#CBC6BE]">
                {book.description}
              </p>
            </div>

            {/* Machine-Readable Bibliographic Specifications Table */}
            <div className="mt-6 overflow-hidden rounded-md border border-[#E5DFD5] bg-white dark:border-[#262A30] dark:bg-[#1B1D20]">
              <table className="w-full text-left text-xs">
                <caption className="sr-only">Edition specifications for {book.title}</caption>
                <tbody className="divide-y divide-[#EDE8DF] dark:divide-[#262A30]">
                  <tr>
                    <th scope="row" className="w-40 bg-[#FAF8F5] px-4 py-2.5 font-medium uppercase tracking-wider text-[#5C564E] dark:bg-[#141517] dark:text-[#A6A199]">
                      ISBN
                    </th>
                    <td className="px-4 py-2.5 font-mono font-medium">{book.isbn}</td>
                  </tr>
                  <tr>
                    <th scope="row" className="bg-[#FAF8F5] px-4 py-2.5 font-medium uppercase tracking-wider text-[#5C564E] dark:bg-[#141517] dark:text-[#A6A199]">
                      Author
                    </th>
                    <td className="px-4 py-2.5">{book.author}</td>
                  </tr>
                  <tr>
                    <th scope="row" className="bg-[#FAF8F5] px-4 py-2.5 font-medium uppercase tracking-wider text-[#5C564E] dark:bg-[#141517] dark:text-[#A6A199]">
                      Publisher
                    </th>
                    <td className="px-4 py-2.5">{book.publisher}</td>
                  </tr>
                  <tr>
                    <th scope="row" className="bg-[#FAF8F5] px-4 py-2.5 font-medium uppercase tracking-wider text-[#5C564E] dark:bg-[#141517] dark:text-[#A6A199]">
                      Department
                    </th>
                    <td className="px-4 py-2.5">{book.category.name}</td>
                  </tr>
                  <tr>
                    <th scope="row" className="bg-[#FAF8F5] px-4 py-2.5 font-medium uppercase tracking-wider text-[#5C564E] dark:bg-[#141517] dark:text-[#A6A199]">
                      Availability
                    </th>
                    <td className="px-4 py-2.5">
                      {totalStock > 0 ? `In Stock (${totalStock} copies ready to dispatch)` : "Currently Out of Stock"}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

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
          <section
            aria-labelledby="related-heading"
            className="mt-20 border-t border-[#E5DFD5] pt-12 dark:border-[#262A30]"
          >
            <h2 id="related-heading" className="mb-6 font-serif text-2xl font-medium">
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
