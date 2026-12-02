"use client";

import React from "react";
import Link from "next/link";
import { Clock, ShoppingCart, Star, Users, Check } from "lucide-react";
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
    <article className="group flex flex-col justify-between rounded-2xl border border-[#242936] bg-[#12151C] p-5 shadow-soft hover:shadow-card hover:border-brand-500/30 transition-all">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center rounded-full bg-brand-500/15 px-2.5 py-1 text-[11px] font-semibold text-brand-400">
            {course.category.name}
          </span>
          <span className="inline-flex items-center rounded-full bg-[#1A1E29] px-2.5 py-1 text-[11px] font-semibold text-slate-300 uppercase">
            {course.level}
          </span>
        </div>

        <Link href={`/courses/${course.slug}`} className="block">
          <h3 className="font-heading text-base font-bold text-slate-50 group-hover:text-brand-600 transition-colors line-clamp-2 min-h-[48px]">
            {course.title}
          </h3>
        </Link>

        <p className="mt-2 text-xs text-slate-400 line-clamp-2 min-h-[32px]">
          {course.shortDescription}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {course.rating.toFixed(1)}
            <span className="font-normal text-slate-400">({course.reviewCount})</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-brand-500" />
            {course.enrolledCount} enrolled
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-brand-500" />
            {course.durationMonths} {course.durationMonths === 1 ? "Month" : "Months"} ({course.totalHours}h)
          </span>
        </div>

        <p className="mt-2.5 text-xs text-slate-400">
          Mentor:{" "}
          <Link
            href={`/instructors/${course.instructor.slug}`}
            className="font-medium text-slate-200 hover:text-brand-600 underline decoration-slate-300"
          >
            {course.instructor.name}
          </Link>
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-[#1E2330] flex items-center justify-between gap-3">
        <div>
          <span className="text-xs text-slate-400 line-through block">
            {formatINR(course.strikePrice)}
          </span>
          <span className="font-heading text-lg font-bold text-slate-50">
            {formatINR(course.discountPrice)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/courses/${course.slug}`}
            className="rounded-xl border border-[#242936] px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-[#0B0D11]"
          >
            Syllabus
          </Link>
          <button
            type="button"
            onClick={handleEnroll}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
              inCart
                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                : "bg-brand-600 text-white hover:bg-brand-700"
            }`}
          >
            {inCart ? <Check className="h-3.5 w-3.5" /> : <ShoppingCart className="h-3.5 w-3.5" />}
            {inCart ? "In Cart" : "Enroll Now"}
          </button>
        </div>
      </div>
    </article>
  );
}
