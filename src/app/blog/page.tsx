import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { StoreShell } from "@/components/features/store-shell";
import { JsonLd } from "@/components/shared/JsonLd";
import { getCachedPublishedBlogs } from "@/lib/cache";
import { buildMetadata } from "@/lib/seo";
import { buildBreadcrumbSchema, buildItemListSchema } from "@/lib/structured-data";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Editorial Journal",
  description:
    "Essays on bookcraft, personal libraries, South Asian history, and seasonal reading lists from Folio & Spine in Dhaka.",
  path: "/blog",
});

export default async function BlogPage() {
  const posts = await getCachedPublishedBlogs();

  const schemas = [
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Journal", path: "/blog" },
    ]),
    buildItemListSchema(
      "Folio & Spine Editorial Journal",
      posts.map((p) => ({
        name: p.title,
        path: `/blog/${p.slug}`,
        image: p.coverImage,
      }))
    ),
  ];

  return (
    <StoreShell>
      <JsonLd data={schemas} />

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl border-b border-[#E5DFD5] pb-8 dark:border-[#262A30]">
          <p className="font-mono text-xs uppercase tracking-widest text-[#8C3B2B] dark:text-[#D97A66]">
            Editorial Journal
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium">Notes on Reading &amp; Craft</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#433E38] dark:text-[#CBC6BE]">
            Essays, seasonal reading lists, and dispatches from our booksellers in Dhaka.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
          {posts.map((post, idx) => (
            <article
              key={post.id}
              className="group flex flex-col overflow-hidden rounded-lg border border-[#E5DFD5] bg-white dark:border-[#262A30] dark:bg-[#1B1D20]"
            >
              <Link
                href={`/blog/${post.slug}`}
                className="relative aspect-[16/10] overflow-hidden bg-[#EFEAE0] dark:bg-[#23262A]"
              >
                {post.coverImage && (
                  <Image
                    src={post.coverImage}
                    alt={`${post.title} — editorial cover`}
                    fill
                    priority={idx === 0}
                    loading={idx === 0 ? "eager" : "lazy"}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                )}
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#8C3B2B] dark:text-[#D97A66]">
                  {post.category} · {formatDate(post.publishedAt)}
                </p>
                <Link href={`/blog/${post.slug}`} className="mt-2">
                  <h2 className="font-serif text-xl font-medium leading-snug group-hover:underline">
                    {post.title}
                  </h2>
                </Link>
                <p className="mt-2 text-sm leading-relaxed text-[#433E38] dark:text-[#CBC6BE]">
                  {post.excerpt}
                </p>
                <p className="mt-auto pt-4 text-xs text-[#5C564E] dark:text-[#A6A199]">
                  By {post.authorName}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </StoreShell>
  );
}
