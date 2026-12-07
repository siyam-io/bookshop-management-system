import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StoreShell } from "@/components/features/store-shell";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) notFound();

  const paragraphs = post.content.split(/\n\n+/).filter(Boolean);

  return (
    <StoreShell>
      <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <Link
          href="/blog"
          className="mb-8 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#78716A] hover:text-[#181614] dark:hover:text-[#F1EFEA]"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Back to Journal
        </Link>

        <p className="font-mono text-xs uppercase tracking-widest text-[#8C3B2B] dark:text-[#C86B56]">
          {post.category} · {formatDate(post.publishedAt)}
        </p>
        <h1 className="mt-3 font-serif text-3xl font-medium leading-tight sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-3 text-sm text-[#78716A]">By {post.authorName}</p>

        {post.coverImage && (
          <div className="mt-8 aspect-[16/9] overflow-hidden rounded-lg border border-[#E5DFD5] bg-[#EFEAE0] dark:border-[#262A30] dark:bg-[#1B1D20]">
            <img
              src={post.coverImage}
              alt={post.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="mt-10 space-y-5 text-base leading-relaxed text-[#38342F] dark:text-[#CFCBC4]">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </article>
    </StoreShell>
  );
}
