import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StoreShell } from "@/components/features/store-shell";
import { JsonLd } from "@/components/shared/JsonLd";
import { buildMetadata } from "@/lib/seo";
import {
  buildBlogPostingSchema,
  buildBreadcrumbSchema,
} from "@/lib/structured-data";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) {
    return buildMetadata({ title: "Article Not Found", path: `/blog/${slug}`, noIndex: true });
  }

  return buildMetadata({
    title: post.metaTitle || post.title,
    description: post.metaDescription || post.excerpt,
    path: `/blog/${post.slug}`,
    image: post.ogImage || post.coverImage,
    type: "article",
    publishedTime: post.publishedAt.toISOString(),
    modifiedTime: post.updatedAt.toISOString(),
    authors: [post.authorName],
  });
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) notFound();

  const paragraphs = post.content.split(/\n\n+/).filter(Boolean);

  const schemas = [
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Journal", path: "/blog" },
      { name: post.title, path: `/blog/${post.slug}` },
    ]),
    buildBlogPostingSchema(post),
  ];

  return (
    <StoreShell>
      <JsonLd data={schemas} />

      <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <Link
          href="/blog"
          className="mb-8 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#5C564E] hover:text-[#181614] dark:text-[#A6A199] dark:hover:text-[#F1EFEA]"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          Back to Journal
        </Link>

        <p className="font-mono text-xs uppercase tracking-widest text-[#8C3B2B] dark:text-[#D97A66]">
          {post.category} · {formatDate(post.publishedAt)}
        </p>
        <h1 className="mt-3 font-serif text-3xl font-medium leading-tight sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-3 text-sm text-[#5C564E] dark:text-[#A6A199]">By {post.authorName}</p>

        {post.coverImage && (
          <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-lg border border-[#E5DFD5] bg-[#EFEAE0] dark:border-[#262A30] dark:bg-[#1B1D20]">
            <Image
              src={post.coverImage}
              alt={`${post.title} — featured photograph`}
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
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
