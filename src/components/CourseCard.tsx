"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Clock, ShoppingCart, Sparkles, Star, Users, Check, ArrowUpRight } from "lucide-react";
import { useCart } from "@/components/providers";
import { formatINR } from "@/lib/format";
import { SITE_CONFIG } from "@/config/site";

export interface CourseCardData {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  thumbnailUrl?: string | null;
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
  const { data: session } = useSession();
  const { addItem, isInCart } = useCart();
  const router = useRouter();
  const [enrolling, setEnrolling] = useState(false);
  const inCart = isInCart(course.id);
  const isTrialFree = course.discountPrice === 0;
  const imgSrc = course.thumbnailUrl || `/images/domains/${course.category.slug}.svg`;
  const originalFee = course.strikePrice || course.discountPrice;

  const handleEnroll = async () => {
    if (isTrialFree) {
      if (session?.user) {
        setEnrolling(true);
        const res = await fetch("/api/enroll/free", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ courseId: course.id }),
        });
        setEnrolling(false);
        if (res.ok) {
          router.push("/dashboard");
          router.refresh();
          return;
        }
      }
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
      router.push(session?.user ? "/checkout" : "/login");
      return;
    }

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
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-soft saas-card-hover">
      <div>
        <Link
          href={`/courses/${course.slug}`}
          className="relative block aspect-[16/9] bg-slate-900 border-b border-slate-200 overflow-hidden"
        >
          <img
            src={imgSrc}
            alt={`${course.category.name} — ${course.title}`}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-lg bg-[#2563EB]/95 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold text-white uppercase tracking-wide shadow-sm">
              {course.level}
            </span>
            {isTrialFree && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#10B981] px-2.5 py-1 text-[10px] font-bold text-white tracking-wide shadow-sm">
                <Sparkles className="h-3 w-3" /> {SITE_CONFIG.trial.badgeText}
              </span>
            )}
          </div>
          <span className="absolute bottom-2.5 right-3 rounded-md bg-slate-900/85 border border-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-white">
            {course.durationMonths} {course.durationMonths === 1 ? "Month" : "Months"}
          </span>
        </Link>

        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 text-xs mb-2.5">
            {course.reviewCount > 0 ? (
              <div className="flex items-center gap-1.5">
                <Star className="h-3.5 w-3.5 fill-[#F97316] text-[#F97316]" />
                <span className="font-bold text-[#0F172A]">{course.rating.toFixed(1)}</span>
                <span className="text-[#475569]">({course.reviewCount})</span>
              </div>
            ) : (
              <span className="text-[11px] font-medium text-slate-500">
                No reviews yet
              </span>
            )}
            <span className="rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
              {course.category.name}
            </span>
          </div>

          <Link href={`/courses/${course.slug}`} className="block">
            <h3 className="font-heading text-base font-bold text-[#0F172A] group-hover:text-[#2563EB] transition-colors line-clamp-2 min-h-[48px]">
              {course.title}
            </h3>
          </Link>

          <p className="mt-2 text-xs text-[#475569] line-clamp-2 min-h-[38px] leading-relaxed">
            {course.shortDescription}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-4 text-xs text-[#475569]">
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-[#2563EB]" />
              {course.enrolledCount === 0
                ? "0 enrolled so far"
                : `${course.enrolledCount} enrolled`}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#10B981]" />
              {course.totalHours} hours
            </span>
          </div>

          <p className="mt-2.5 text-xs text-[#475569]">
            Mentor:{" "}
            <Link
              href={`/instructors/${course.instructor.slug}`}
              className="font-medium text-[#0F172A] hover:text-[#2563EB] underline decoration-slate-300"
            >
              {course.instructor.name}
            </Link>
          </p>
        </div>
      </div>

      <div className="px-5 sm:px-6 pb-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
        <div>
          {isTrialFree ? (
            <>
              <span className="text-xs font-medium text-slate-600 block">
                Program fee: <strong className="text-[#0F172A]">{formatINR(originalFee)}</strong>
              </span>
              <span className="font-heading text-sm font-extrabold text-[#10B981] block mt-0.5">
                {SITE_CONFIG.trial.badgeText}
              </span>
            </>
          ) : (
            <div>
              {course.strikePrice > course.discountPrice && (
                <span className="text-xs font-medium text-slate-600 block">
                  Program fee: <strong className="text-[#0F172A]">{formatINR(course.strikePrice)}</strong>
                </span>
              )}
              <span className="font-heading text-xl font-extrabold text-[#0F172A] block leading-tight">
                {formatINR(course.discountPrice)}
              </span>
              <span className="text-[11px] font-semibold text-[#10B981] block mt-0.5">
                7-day 100% money-back
              </span>
            </div>
          )}
        </div>

        <button
          type="button"
          disabled={enrolling}
          onClick={handleEnroll}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 min-h-[40px] text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-60 shrink-0 ${
            isTrialFree
              ? "bg-[#2563EB] hover:bg-[#1D4ED8]"
              : inCart
              ? "bg-[#10B981] hover:bg-emerald-600"
              : "bg-[#2563EB] hover:bg-[#1D4ED8]"
          }`}
        >
          {inCart && !isTrialFree ? (
            <Check className="h-3.5 w-3.5" />
          ) : isTrialFree ? (
            <ArrowUpRight className="h-3.5 w-3.5" />
          ) : (
            <ShoppingCart className="h-3.5 w-3.5" />
          )}
          {enrolling
            ? "Unlocking..."
            : isTrialFree
            ? "Start Free Trial"
            : inCart
            ? "In Cart"
            : "Enroll Now"}
        </button>
      </div>
    </article>
  );
}
