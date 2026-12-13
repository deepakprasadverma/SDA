"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Check, ShoppingCart, Sparkles, Star } from "lucide-react";
import { useCart } from "@/components/providers";

export function EnrollButton({
  course,
}: {
  course: {
    id: string;
    slug: string;
    title: string;
    categoryName: string;
    durationMonths: number;
    strikePrice: number;
    discountPrice: number;
    instructorName: string;
  };
}) {
  const { data: session } = useSession();
  const { addItem, isInCart } = useCart();
  const router = useRouter();
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inCart = isInCart(course.id);
  const isFree = course.discountPrice === 0;

  const handlePrimaryClick = async () => {
    setError(null);
    if (isFree) {
      if (session?.user) {
        setEnrolling(true);
        const res = await fetch("/api/enroll/free", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ courseId: course.id }),
        });
        const json = await res.json();
        setEnrolling(false);
        if (!res.ok) {
          setError(json.error || "Could not enroll");
          return;
        }
        router.push("/dashboard");
        router.refresh();
        return;
      }
      addItem(course);
      router.push("/login");
      return;
    }

    addItem(course);
    router.push("/checkout");
  };

  return (
    <div className="space-y-2.5">
      {error && (
        <p className="rounded-xl bg-red-500/15 px-3 py-2 text-xs text-red-700">{error}</p>
      )}
      <button
        type="button"
        disabled={enrolling}
        onClick={handlePrimaryClick}
        className={`w-full inline-flex items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold text-white transition-colors disabled:opacity-60 ${
          isFree
            ? "bg-emerald-600 hover:bg-emerald-500"
            : "bg-brand-600 hover:bg-brand-700"
        }`}
      >
        {isFree ? (
          <Sparkles className="h-4 w-4" />
        ) : inCart ? (
          <Check className="h-4 w-4" />
        ) : (
          <ShoppingCart className="h-4 w-4" />
        )}
        {enrolling
          ? "Unlocking Trial & Offer Letter..."
          : isFree
          ? session?.user
            ? "Start Free Trial & Unlock Offer Letter"
            : "Sign In to Start Free Trial"
          : inCart
          ? "Go to Trial Checkout"
          : "Enroll Now"}
      </button>
      <button
        type="button"
        onClick={() => addItem(course)}
        className="w-full rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-700 hover:bg-[#F8FAFC]"
      >
        {inCart
          ? isFree
            ? "Added to Cart (Trial)"
            : "Added to Cart"
          : isFree
          ? "Add to Cart (Free Trial)"
          : "Add to Cart & Continue Browsing"}
      </button>
    </div>
  );
}

export function CourseReviewForm({ slug }: { slug: string }) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    const res = await fetch(`/api/courses/${slug}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, comment }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setStatus(data.error || "Please sign in to post a review.");
      return;
    }
    setComment("");
    setStatus("Thank you! Your review has been published.");
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-3">
      <h3 className="font-heading text-sm font-bold text-slate-900">Write a Student Review</h3>
      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`Rate ${n} stars`}
            onClick={() => setRating(n)}
            className="p-0.5"
          >
            <Star
              className={`h-5 w-5 ${
                n <= rating ? "fill-amber-400 text-amber-500" : "text-slate-700"
              }`}
            />
          </button>
        ))}
      </div>
      <textarea
        required
        rows={3}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share your experience with the curriculum and mentor reviews..."
        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
      />
      {status && <p className="text-xs font-medium text-brand-600">{status}</p>}
      <button
        type="submit"
        disabled={loading}
        className="rounded-xl bg-brand-700 border border-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {loading ? "Submitting..." : "Submit Review"}
      </button>
    </form>
  );
}
