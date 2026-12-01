import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Blog & Career Guides",
  description: "Articles on internships, capstone projects, ATS resumes, and campus placements.",
};

export default async function BlogIndexPage() {
  let posts: Awaited<ReturnType<typeof prisma.blogPost.findMany>> = [];
  try {
    posts = await prisma.blogPost.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: "desc" },
    });
  } catch {
    posts = [];
  }

  return (
    <div className="py-14 bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Learning Hub
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
            Career &amp; Internship Blog
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-soft hover:shadow-card transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 font-semibold text-brand-700">
                    {post.category}
                  </span>
                  <span>{post.readTimeMinutes} min read</span>
                </div>
                <h2 className="font-heading text-lg font-bold text-slate-900 group-hover:text-brand-600">
                  {post.title}
                </h2>
                <p className="mt-2 text-xs text-slate-600">{post.excerpt}</p>
              </div>
              <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
                {post.authorName} • {formatDate(post.publishedAt)}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
