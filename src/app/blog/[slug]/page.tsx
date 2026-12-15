import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { SITE_CONFIG } from "@/config/site";
import { absoluteUrl, buildBreadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({
    where: { slug },
    select: { title: true, excerpt: true, authorName: true, publishedAt: true },
  });
  if (!post) return { title: "Article" };

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: absoluteUrl(`/blog/${slug}`) },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url: absoluteUrl(`/blog/${slug}`),
      publishedTime: post.publishedAt.toISOString(),
      authors: [post.authorName],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) notFound();

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: { "@type": "Person", name: post.authorName },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.siteUrl,
    },
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
  };

  return (
    <article className="py-14 bg-[#F8FAFC]">
      <JsonLd
        data={[
          articleSchema,
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
        ]}
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 shadow-soft space-y-6">
        <Link href="/blog" className="text-xs font-semibold text-brand-600 hover:underline">
          ← All Blog Articles
        </Link>
        <div className="space-y-2">
          <span className="rounded-full bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-600">
            {post.category}
          </span>
          <h1 className="font-heading text-2xl sm:text-4xl font-bold text-slate-900">
            {post.title}
          </h1>
          <p className="text-xs text-slate-600">
            By {post.authorName} • {formatDate(post.publishedAt)} • {post.readTimeMinutes} min read
          </p>
        </div>
        <div className="prose prose-slate max-w-none text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
          {post.content}
        </div>
      </div>
    </article>
  );
}
