"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CourseCard, CourseCardData } from "@/components/CourseCard";

export function FeaturedInternshipsGrid({ courses }: { courses: CourseCardData[] }) {
  const pageSize = 6;
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(courses.length / pageSize));
  const current = courses.slice((page - 1) * pageSize, page * pageSize);

  return (
    <section aria-labelledby="featured-internships-heading" className="py-16 bg-white">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Curated Programs
            </span>
            <h2
              id="featured-internships-heading"
              className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 mt-1"
            >
              Featured Internships &amp; Training Tracks
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Mentor-guided tracks with domain roadmap videos, live project reviews, and verifiable certificates.
            </p>
          </div>
          <Link
            href="/internships"
            className="inline-flex items-center justify-center rounded-full border border-brand-200 bg-purple-50 px-5 py-2 text-xs font-semibold text-brand-700 hover:bg-purple-100"
          >
            Explore All ~50 Tracks →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {current.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>

        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 hover:bg-slate-50"
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </button>
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setPage(idx + 1)}
                className={`h-8 w-8 rounded-lg text-xs font-semibold ${
                  page === idx + 1
                    ? "bg-brand-600 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {idx + 1}
              </button>
            ))}
            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 hover:bg-slate-50"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
