import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) notFound();

  return (
    <article className="py-14 bg-[#0B0D11]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 rounded-3xl border border-[#242936] bg-[#12151C] p-8 sm:p-10 shadow-soft space-y-6">
        <Link href="/blog" className="text-xs font-semibold text-brand-600 hover:underline">
          ← All Blog Articles
        </Link>
        <div className="space-y-2">
          <span className="rounded-full bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-400">
            {post.category}
          </span>
          <h1 className="font-heading text-2xl sm:text-4xl font-bold text-slate-50">
            {post.title}
          </h1>
          <p className="text-xs text-slate-400">
            By {post.authorName} • {formatDate(post.publishedAt)} • {post.readTimeMinutes} min read
          </p>
        </div>
        <div className="prose prose-slate max-w-none text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line">
          {post.content}
        </div>
      </div>
    </article>
  );
}
