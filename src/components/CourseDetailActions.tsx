"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ShoppingCart, Star } from "lucide-react";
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
  const { addItem, isInCart } = useCart();
  const router = useRouter();
  const inCart = isInCart(course.id);

  return (
    <div className="space-y-2.5">
      <button
        type="button"
        onClick={() => {
          addItem(course);
          router.push("/checkout");
        }}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 py-3.5 text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
      >
        {inCart ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
        {inCart ? "Go to Checkout" : "Enroll Now"}
      </button>
      <button
        type="button"
        onClick={() => addItem(course)}
        className="w-full rounded-xl border border-[#242936] py-2.5 text-xs font-semibold text-slate-300 hover:bg-[#0B0D11]"
      >
        {inCart ? "Added to Cart" : "Add to Cart & Continue Browsing"}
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
    <form onSubmit={submit} className="rounded-2xl border border-[#242936] bg-[#0B0D11] p-5 space-y-3">
      <h3 className="font-heading text-sm font-bold text-slate-50">Write a Student Review</h3>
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
                n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"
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
        className="w-full rounded-xl border border-[#242936] bg-[#12151C] px-3.5 py-2.5 text-sm"
      />
      {status && <p className="text-xs font-medium text-brand-400">{status}</p>}
      <button
        type="submit"
        disabled={loading}
        className="rounded-xl bg-[#1E2432] border border-[#2F374A] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {loading ? "Submitting..." : "Submit Review"}
      </button>
    </form>
  );
}
