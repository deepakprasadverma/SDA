import React from "react";
import Link from "next/link";
import { BRAND_CONFIG } from "@/config/brand";

export const metadata = { title: "Refund Policy" };

export default function RefundPolicyPage() {
  return (
    <div className="py-14 bg-[#0B0D11]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 rounded-3xl border border-[#242936] bg-[#12151C] p-8 sm:p-10 shadow-soft space-y-6">
        <h1 className="font-heading text-3xl font-bold text-slate-50">Refund Policy</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          {BRAND_CONFIG.name} offers a transparent Satisfaction &amp; Refund Guarantee on eligible
          internship and course enrollments.
        </p>
        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-300">
          <li>Refund requests must be submitted within 7 calendar days of purchase.</li>
          <li>Course progress must be below 20% and no certificate must have been issued.</li>
          <li>Digital bundles (such as Placement Material) are eligible prior to download/access.</li>
          <li>Approved refunds are settled within 5–7 business days via UPI or Bank transfer.</li>
        </ul>
        <Link
          href="/refund"
          className="inline-block rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-700"
        >
          Go to One Click Refund Form
        </Link>
      </div>
    </div>
  );
}
