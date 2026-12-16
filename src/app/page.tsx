import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StoreShell } from "@/components/features/store-shell";
import { BookCard, type BookCardData } from "@/components/features/book-card";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/shared/JsonLd";
import {
  getCachedActiveBooks,
  getCachedCategories,
  getCachedStoreSettings,
} from "@/lib/cache";
import { buildMetadata } from "@/lib/seo";
import {
  buildItemListSchema,
  buildOrganizationSchema,
  buildWebSiteSchema,
} from "@/lib/structured-data";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const store = await getCachedStoreSettings();
  return buildMetadata({
    title: `${store.storeName} — Independent Bookshop`,
    description: store.heroSubtitle,
    path: "/",
    storeName: store.storeName,
  });
}

export default async function HomePage() {
  const [store, allCategories, allBooks] = await Promise.all([
    getCachedStoreSettings(),
    getCachedCategories(),
    getCachedActiveBooks(),
  ]);

  const topCategories = allCategories.filter((c) => !c.parentId);
  const mapped: BookCardData[] = allBooks.map((b) => ({
    id: b.id,
    title: b.title,
    slug: b.slug,
    isbn: b.isbn,
    author: b.author,
    categoryName: b.categoryName,
    price: b.price,
    discountPrice: b.discountPrice,
    effectivePrice: b.effectivePrice,
    coverImage: b.coverImage,
    totalStock: b.totalStock,
  }));

  const featuredIds = store.featuredBookIds ?? [];
  const featuredBooks =
    featuredIds.length > 0
      ? mapped.filter((b) => featuredIds.includes(b.id)).slice(0, 4)
      : allBooks
          .filter((b) => b.isFeatured)
          .slice(0, 4)
          .map((b) => ({
            id: b.id,
            title: b.title,
            slug: b.slug,
            isbn: b.isbn,
            author: b.author,
            categoryName: b.categoryName,
            price: b.price,
            discountPrice: b.discountPrice,
            effectivePrice: b.effectivePrice,
            coverImage: b.coverImage,
            totalStock: b.totalStock,
          }));

  const newArrivals = mapped.slice(0, 4);
  const bestsellers = allBooks
    .filter((b) => b.isBestseller)
    .slice(0, 4)
    .map((b) => ({
      id: b.id,
      title: b.title,
      slug: b.slug,
      isbn: b.isbn,
      author: b.author,
      categoryName: b.categoryName,
      price: b.price,
      discountPrice: b.discountPrice,
      effectivePrice: b.effectivePrice,
      coverImage: b.coverImage,
      totalStock: b.totalStock,
    }));

  const schemas = [
    buildOrganizationSchema(store),
    buildWebSiteSchema(store.storeName),
    buildItemListSchema(
      "Featured Editions",
      featuredBooks.map((b) => ({
        name: b.title,
        path: `/shop/${b.slug}`,
        image: b.coverImage,
      }))
    ),
  ];

  return (
    <StoreShell>
      <JsonLd data={schemas} />

      {/* Editorial Hero */}
      <section className="border-b border-[#E5DFD5] bg-white dark:border-[#262A30] dark:bg-[#1B1D20]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#8C3B2B] dark:text-[#D97A66]">
              Folio &amp; Spine · Est. Dhaka
            </p>
            <h1 className="mt-4 font-serif text-4xl font-medium leading-[1.12] tracking-tight text-[#181614] sm:text-5xl lg:text-[54px] dark:text-[#F1EFEA]">
              {store.heroTitle}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#433E38] dark:text-[#CBC6BE]">
              {store.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/shop">
                <Button size="lg">
                  Explore the Catalog
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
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
              <p className="font-mono text-[11px] uppercase tracking-widest text-[#5C564E] dark:text-[#A6A199]">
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
                  <p className="text-[11px] uppercase tracking-wider text-[#5C564E] dark:text-[#A6A199]">
                    Titles
                  </p>
                </div>
                <div>
                  <p className="text-lg font-semibold tabular-nums">{topCategories.length}</p>
                  <p className="text-[11px] uppercase tracking-wider text-[#5C564E] dark:text-[#A6A199]">
                    Shelves
                  </p>
                </div>
                <div>
                  <p className="text-lg font-semibold tabular-nums">BDT</p>
                  <p className="text-[11px] uppercase tracking-wider text-[#5C564E] dark:text-[#A6A199]">
                    COD + Online
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collection */}
      <section
        aria-labelledby="featured-heading"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mb-8 flex items-end justify-between border-b border-[#E5DFD5] pb-4 dark:border-[#262A30]">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#8C3B2B] dark:text-[#D97A66]">
              Curated Shelf
            </p>
            <h2 id="featured-heading" className="mt-1 font-serif text-2xl font-medium sm:text-3xl">
              Featured Editions
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-[#433E38] hover:text-[#181614] dark:text-[#CBC6BE] dark:hover:text-[#F1EFEA]"
          >
            View All
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredBooks.map((book, idx) => (
            <BookCard key={book.id} book={book} priority={idx === 0} />
          ))}
        </div>
      </section>

      {/* Curated Categories */}
      <section
        aria-labelledby="departments-heading"
        className="border-y border-[#E5DFD5] bg-white py-16 dark:border-[#262A30] dark:bg-[#1B1D20]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#8C3B2B] dark:text-[#D97A66]">
              Departments
            </p>
            <h2 id="departments-heading" className="mt-1 font-serif text-2xl font-medium sm:text-3xl">
              Browse by Subject
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {topCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="group flex flex-col justify-between rounded-lg border border-[#E5DFD5] bg-[#FAF8F5] p-5 transition-colors hover:border-[#8C3B2B] dark:border-[#2E3238] dark:bg-[#141517] dark:hover:border-[#D97A66]"
              >
                <div>
                  <h3 className="font-serif text-lg font-medium text-[#181614] group-hover:text-[#8C3B2B] dark:text-[#F1EFEA] dark:group-hover:text-[#D97A66]">
                    {cat.name}
                  </h3>
                  {cat.description && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5C564E] dark:text-[#A6A199]">
                      {cat.description}
                    </p>
                  )}
                </div>
                <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-[#5C564E] dark:text-[#A6A199]">
                  Explore Shelf →
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section
        aria-labelledby="new-arrivals-heading"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mb-8 flex items-end justify-between border-b border-[#E5DFD5] pb-4 dark:border-[#262A30]">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#8C3B2B] dark:text-[#D97A66]">
              Just Shelved
            </p>
            <h2 id="new-arrivals-heading" className="mt-1 font-serif text-2xl font-medium sm:text-3xl">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop?sort=newest"
            className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-[#433E38] hover:text-[#181614] dark:text-[#CBC6BE] dark:hover:text-[#F1EFEA]"
          >
            All New
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>

      {/* Bestsellers */}
      <section
        aria-labelledby="bestsellers-heading"
        className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8"
      >
        <div className="mb-8 flex items-end justify-between border-b border-[#E5DFD5] pb-4 dark:border-[#262A30]">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#8C3B2B] dark:text-[#D97A66]">
              Reader Favorites
            </p>
            <h2 id="bestsellers-heading" className="mt-1 font-serif text-2xl font-medium sm:text-3xl">
              Bestsellers
            </h2>
          </div>
          <Link
            href="/shop?sort=bestsellers"
            className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-[#433E38] hover:text-[#181614] dark:text-[#CBC6BE] dark:hover:text-[#F1EFEA]"
          >
            View Bestsellers
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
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
