import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StoreShell } from "@/components/features/store-shell";
import { BookCard, type BookCardData } from "@/components/features/book-card";
import { Button } from "@/components/ui/button";
import { toNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

function mapBook(b: {
  id: string;
  title: string;
  slug: string;
  isbn: string;
  author: string;
  price: unknown;
  discountPrice: unknown;
  coverImage: string | null;
  category: { name: string };
  batches: Array<{ remainingQty: number }>;
}): BookCardData {
  const price = toNumber(b.price);
  const discountPrice = b.discountPrice !== null ? toNumber(b.discountPrice) : null;
  return {
    id: b.id,
    title: b.title,
    slug: b.slug,
    isbn: b.isbn,
    author: b.author,
    categoryName: b.category.name,
    price,
    discountPrice,
    effectivePrice: discountPrice ?? price,
    coverImage: b.coverImage,
    totalStock: b.batches.reduce((s, bt) => s + bt.remainingQty, 0),
  };
}

export default async function HomePage() {
  const [settings, categories, allBooks] = await Promise.all([
    prisma.storeSetting.findUnique({ where: { id: "default" } }),
    prisma.category.findMany({
      where: { parentId: null },
      orderBy: { name: "asc" },
      include: { _count: { select: { books: true } } },
    }),
    prisma.book.findMany({
      where: { isArchived: false },
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { name: true } },
        batches: { select: { remainingQty: true } },
      },
    }),
  ]);

  const mapped = allBooks.map(mapBook);
  const featuredIds = settings?.featuredBookIds ?? [];
  const featuredBooks =
    featuredIds.length > 0
      ? mapped.filter((b) => featuredIds.includes(b.id)).slice(0, 4)
      : allBooks.filter((b) => b.isFeatured).slice(0, 4).map(mapBook);

  const newArrivals = mapped.slice(0, 4);
  const bestsellers = allBooks
    .filter((b) => b.isBestseller)
    .slice(0, 4)
    .map(mapBook);

  const heroTitle =
    settings?.heroTitle || "Books chosen for permanence, read for clarity.";
  const heroSubtitle =
    settings?.heroSubtitle ||
    "An independent Dhaka bookshop curating literary fiction, history, essays, design monographs, and enduring translated editions.";

  return (
    <StoreShell>
      {/* Editorial Hero */}
      <section className="border-b border-[#E5DFD5] bg-white dark:border-[#262A30] dark:bg-[#1B1D20]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#8C3B2B] dark:text-[#C86B56]">
              Folio &amp; Spine · Est. Dhaka
            </p>
            <h1 className="mt-4 font-serif text-4xl font-medium leading-[1.12] tracking-tight text-[#181614] sm:text-5xl lg:text-[54px] dark:text-[#F1EFEA]">
              {heroTitle}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#5C564E] dark:text-[#A8A39B]">
              {heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/shop">
                <Button size="lg">
                  Explore the Catalog
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Button>
              </Link>
              <Link href="/services">
                <Button variant="outline" size="lg">
                  Reading Room &amp; Services
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-lg border border-[#E5DFD5] bg-[#FAF8F5] p-6 dark:border-[#2E3238] dark:bg-[#141517]">
              <p className="font-mono text-[11px] uppercase tracking-widest text-[#78716A]">
                Curator&apos;s Note
              </p>
              <p className="mt-3 font-serif text-lg leading-relaxed text-[#181614] dark:text-[#F1EFEA]">
                &ldquo;Every title on our shelves is stocked directly from verified publishers
                with batch-level provenance, delivered across Bangladesh with Cash on Delivery
                and SSLCommerz.&rdquo;
              </p>
              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-[#E5DFD5] pt-4 font-mono dark:border-[#262A30]">
                <div>
                  <p className="text-lg font-semibold tabular-nums">{mapped.length}+</p>
                  <p className="text-[10px] uppercase tracking-wider text-[#78716A]">Titles</p>
                </div>
                <div>
                  <p className="text-lg font-semibold tabular-nums">{categories.length}</p>
                  <p className="text-[10px] uppercase tracking-wider text-[#78716A]">Shelves</p>
                </div>
                <div>
                  <p className="text-lg font-semibold tabular-nums">BDT</p>
                  <p className="text-[10px] uppercase tracking-wider text-[#78716A]">COD + Online</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collection */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between border-b border-[#E5DFD5] pb-4 dark:border-[#262A30]">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#8C3B2B] dark:text-[#C86B56]">
              Curated Shelf
            </p>
            <h2 className="mt-1 font-serif text-2xl font-medium sm:text-3xl">
              Featured Editions
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-[#4A453F] hover:text-[#181614] dark:text-[#A8A39B] dark:hover:text-[#F1EFEA]"
          >
            View All
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>

      {/* Curated Categories */}
      <section className="border-y border-[#E5DFD5] bg-white py-16 dark:border-[#262A30] dark:bg-[#1B1D20]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#8C3B2B] dark:text-[#C86B56]">
              Departments
            </p>
            <h2 className="mt-1 font-serif text-2xl font-medium sm:text-3xl">
              Browse by Subject
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="group flex flex-col justify-between rounded-lg border border-[#E5DFD5] bg-[#FAF8F5] p-5 transition-colors hover:border-[#8C3B2B] dark:border-[#2E3238] dark:bg-[#141517] dark:hover:border-[#C86B56]"
              >
                <div>
                  <h3 className="font-serif text-lg font-medium text-[#181614] group-hover:text-[#8C3B2B] dark:text-[#F1EFEA] dark:group-hover:text-[#C86B56]">
                    {cat.name}
                  </h3>
                  {cat.description && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#78716A] dark:text-[#9B968E]">
                      {cat.description}
                    </p>
                  )}
                </div>
                <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-[#78716A]">
                  Explore Shelf →
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between border-b border-[#E5DFD5] pb-4 dark:border-[#262A30]">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#8C3B2B] dark:text-[#C86B56]">
              Just Shelved
            </p>
            <h2 className="mt-1 font-serif text-2xl font-medium sm:text-3xl">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop?sort=newest"
            className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-[#4A453F] hover:text-[#181614] dark:text-[#A8A39B] dark:hover:text-[#F1EFEA]"
          >
            All New
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>

      {/* Bestsellers */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between border-b border-[#E5DFD5] pb-4 dark:border-[#262A30]">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#8C3B2B] dark:text-[#C86B56]">
              Reader Favorites
            </p>
            <h2 className="mt-1 font-serif text-2xl font-medium sm:text-3xl">
              Bestsellers
            </h2>
          </div>
          <Link
            href="/shop?sort=bestsellers"
            className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-[#4A453F] hover:text-[#181614] dark:text-[#A8A39B] dark:hover:text-[#F1EFEA]"
          >
            View Bestsellers
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {bestsellers.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>
    </StoreShell>
  );
}
