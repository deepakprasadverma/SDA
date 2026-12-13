"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Clock, ShoppingCart, Sparkles, Star, Users, Check } from "lucide-react";
import { useCart } from "@/components/providers";
import { formatINR } from "@/lib/format";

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
  const isFree = course.discountPrice === 0;
  const imgSrc = course.thumbnailUrl || `/images/domains/${course.category.slug}.svg`;

  const handleEnroll = async () => {
    if (isFree) {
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
    <article className="group flex flex-col justify-between rounded-2xl border border-[#242936] bg-[#12151C] overflow-hidden shadow-soft hover:shadow-card hover:border-brand-500/40 transition-all">
      <div>
        {/* Domain Artwork Thumbnail with Level & FREE pills */}
        <Link
          href={`/courses/${course.slug}`}
          className="relative block aspect-[16/9] bg-[#0B0D11] border-b border-[#242936] overflow-hidden"
        >
          <img
            src={imgSrc}
            alt={`${course.category.name} — ${course.title}`}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-lg bg-brand-600/95 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold text-white uppercase tracking-wide shadow-sm">
              {course.level}
            </span>
            {isFree && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/95 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold text-white uppercase tracking-wide shadow-sm">
                <Sparkles className="h-3 w-3" /> 100% FREE
              </span>
            )}
          </div>
          <span className="absolute bottom-2.5 right-3 rounded-md bg-[#0B0D11]/85 border border-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-200">
            {course.durationMonths} {course.durationMonths === 1 ? "Month" : "Months"}
          </span>
        </Link>

        <div className="p-4 sm:p-5">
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

      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 border-t border-[#1E2330] flex items-center justify-between gap-3">
        <div>
          <span className="text-xs text-slate-500 line-through block">
            {formatINR(course.strikePrice)}
          </span>
          {isFree ? (
            <span className="font-heading text-lg font-extrabold text-emerald-400">
              FREE <span className="text-xs font-normal text-slate-400">(₹0)</span>
            </span>
          ) : (
            <span className="font-heading text-lg font-bold text-slate-50">
              {formatINR(course.discountPrice)}
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={enrolling}
          onClick={handleEnroll}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
            isFree
              ? "bg-emerald-600 text-white hover:bg-emerald-500"
              : inCart
              ? "bg-emerald-600 text-white hover:bg-emerald-700"
              : "border border-brand-500/60 bg-brand-600/15 text-brand-300 hover:bg-brand-600 hover:text-white"
          }`}
        >
          {inCart && !isFree ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <ShoppingCart className="h-3.5 w-3.5" />
          )}
          {enrolling
            ? "Unlocking..."
            : isFree
            ? "Enroll Free"
            : inCart
            ? "In Cart"
            : "Enroll Now"}
        </button>
      </div>
    </article>
  );
}
