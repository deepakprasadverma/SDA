"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { CourseCard, CourseCardData } from "@/components/CourseCard";

export function FeaturedInternshipsGrid({ courses }: { courses: CourseCardData[] }) {
  const pageSize = 6;
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(courses.length / pageSize));
  const current = courses.slice((page - 1) * pageSize, page * pageSize);

  return (
    <section aria-labelledby="featured-internships-heading" className="py-16 sm:py-24 bg-white">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-1.5">
            <span className="inline-block rounded-full bg-[#EEF4FF] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Curated Programs
            </span>
            <h2
              id="featured-internships-heading"
              className="font-heading text-2xl sm:text-3xl font-bold text-[#0F172A]"
            >
              Featured Internships &amp; Training Tracks
            </h2>
            <p className="text-sm text-[#475569] max-w-2xl">
              Domain-aligned tracks with real YouTube roadmap tutorials, mentor reviews, and
              QR-verified certificates.
            </p>
          </div>
          <Link
            href="/internships"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-5 py-2.5 min-h-[42px] text-xs font-semibold text-white shadow-xs hover:bg-[#1D4ED8] hover:-translate-y-0.5 transition-all shrink-0"
          >
            Explore All 50 Tracks <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {current.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>

        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] disabled:opacity-40 hover:bg-slate-50"
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </button>
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setPage(idx + 1)}
                className={`h-9 w-9 rounded-xl text-xs font-semibold transition-colors ${
                  page === idx + 1
                    ? "bg-[#2563EB] text-white"
                    : "border border-slate-200 bg-white text-[#475569] hover:bg-slate-50"
                }`}
              >
                {idx + 1}
              </button>
            ))}
            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] disabled:opacity-40 hover:bg-slate-50"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
