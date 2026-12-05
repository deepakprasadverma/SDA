"use client";

import React from "react";
import Link from "next/link";
import { Clock, Code2, ShoppingCart, Star, Users, Check } from "lucide-react";
import { useCart } from "@/components/providers";
import { formatINR } from "@/lib/format";

export interface CourseCardData {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  level: string;
  durationMonths: number;
  totalHours: number;
  strikePrice: number;
  discountPrice: number;
  rating: number;
  reviewCount: number;
  enrolledCount: number;
  category: { name: string; slug: string };
  instructor: { name: string; slug: string };
}

export function CourseCard({ course }: { course: CourseCardData }) {
  const { addItem, isInCart } = useCart();
  const inCart = isInCart(course.id);

  const handleEnroll = () => {
    addItem({
      id: course.id,
      slug: course.slug,
      title: course.title,
      categoryName: course.category.name,
      durationMonths: course.durationMonths,
      strikePrice: course.strikePrice,
      discountPrice: course.discountPrice,
      instructorName: course.instructor.name,
    });
  };

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-[#242936] bg-[#12151C] overflow-hidden shadow-soft hover:shadow-card hover:border-brand-500/40 transition-all">
      <div>
        {/* 16:9 Matte visual thumbnail header with level pill overlay */}
        <Link
          href={`/courses/${course.slug}`}
          className="relative block aspect-[16/9] bg-gradient-to-br from-[#172138] via-[#121726] to-[#0B0D11] p-5 border-b border-[#242936]"
        >
          <span className="inline-flex items-center rounded-lg bg-brand-600 px-2.5 py-1 text-[10px] font-bold text-white uppercase tracking-wide shadow-sm">
            {course.level}
          </span>
          <div className="mt-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/20 border border-brand-400/30 text-brand-300 shrink-0">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-300 block">
                {course.category.name}
              </span>
              <span className="text-xs text-slate-300">
                {course.durationMonths}-{course.durationMonths === 1 ? "Month" : "Months"} Track
              </span>
            </div>
          </div>
        </Link>

        <div className="p-5">
          {/* Stars & review count */}
          <div className="flex items-center gap-1.5 text-xs mb-2">
            <div className="flex items-center gap-0.5 text-amber-400">
              <Star className="h-3.5 w-3.5 fill-amber-400" />
              <Star className="h-3.5 w-3.5 fill-amber-400" />
              <Star className="h-3.5 w-3.5 fill-amber-400" />
              <Star className="h-3.5 w-3.5 fill-amber-400" />
              <Star className="h-3.5 w-3.5 fill-amber-400" />
            </div>
            <span className="font-bold text-slate-100">{course.rating.toFixed(2)}</span>
            <span className="text-slate-400">({course.reviewCount})</span>
          </div>

          <Link href={`/courses/${course.slug}`} className="block">
            <h3 className="font-heading text-base font-bold text-slate-50 group-hover:text-brand-400 transition-colors line-clamp-2 min-h-[48px]">
              {course.title}
            </h3>
          </Link>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-brand-400" />
              {course.enrolledCount}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-brand-400" />
              {course.totalHours} hours
            </span>
          </div>

          <p className="mt-2.5 text-xs text-slate-400">
            By{" "}
            <Link
              href={`/instructors/${course.instructor.slug}`}
              className="font-medium text-slate-200 hover:text-brand-400 underline decoration-[#2E3547]"
            >
              {course.instructor.name}
            </Link>{" "}
            • In <span className="text-brand-400">{course.category.name}</span>
          </p>
        </div>
      </div>

      <div className="px-5 pb-5 pt-3 border-t border-[#1E2330] flex items-center justify-between gap-3">
        <div>
          <span className="text-xs text-slate-500 line-through block">
            {formatINR(course.strikePrice)}
          </span>
          <span className="font-heading text-lg font-bold text-slate-50">
            {formatINR(course.discountPrice)}
          </span>
        </div>

        <button
          type="button"
          onClick={handleEnroll}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
            inCart
              ? "bg-emerald-600 text-white hover:bg-emerald-700"
              : "border border-brand-500/60 bg-brand-600/15 text-brand-300 hover:bg-brand-600 hover:text-white"
          }`}
        >
          {inCart ? <Check className="h-3.5 w-3.5" /> : <ShoppingCart className="h-3.5 w-3.5" />}
          {inCart ? "In Cart" : "Enroll Now"}
        </button>
      </div>
    </article>
  );
}
