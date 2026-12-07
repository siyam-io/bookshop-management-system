import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { StoreShell } from "@/components/features/store-shell";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <StoreShell>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl border-b border-[#E5DFD5] pb-8 dark:border-[#262A30]">
          <p className="font-mono text-xs uppercase tracking-widest text-[#8C3B2B] dark:text-[#C86B56]">
            Editorial Journal
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium">Notes on Reading &amp; Craft</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5C564E] dark:text-[#A8A39B]">
            Essays, seasonal reading lists, and dispatches from our booksellers in Dhaka.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
          {posts.map((post) => (
            <article
              key={post.id}
              className="group flex flex-col overflow-hidden rounded-lg border border-[#E5DFD5] bg-white dark:border-[#262A30] dark:bg-[#1B1D20]"
            >
              <Link
                href={`/blog/${post.slug}`}
                className="aspect-[16/10] overflow-hidden bg-[#EFEAE0] dark:bg-[#23262A]"
              >
                {post.coverImage && (
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                )}
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#8C3B2B] dark:text-[#C86B56]">
                  {post.category} · {formatDate(post.publishedAt)}
                </p>
                <Link href={`/blog/${post.slug}`} className="mt-2">
                  <h2 className="font-serif text-xl font-medium leading-snug group-hover:underline">
                    {post.title}
                  </h2>
                </Link>
                <p className="mt-2 text-sm leading-relaxed text-[#5C564E] dark:text-[#A8A39B]">
                  {post.excerpt}
                </p>
                <p className="mt-auto pt-4 text-xs text-[#78716A]">By {post.authorName}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </StoreShell>
  );
}
