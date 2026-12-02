"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Are the internship and training certificates valid for college credit?",
    a: "Yes. Every program follows a structured syllabus with documented training hours, project evaluation, and a QR-verified certificate that colleges and employers can validate online anytime.",
  },
  {
    q: "How does the 1-to-1 mentor support and project submission work?",
    a: "Inside the Student Portal, you submit your GitHub repository and live preview link or book a Project Submission Meeting slot for live walkthrough feedback from an industry mentor.",
  },
  {
    q: "Can I enroll in multiple durations (1, 2, or 3 months)?",
    a: "Yes! Every domain offers 1-month foundation tracks, 2-month applied internships, and 3-month advanced capstone tracks with flexible self-paced plus mentor-guided schedules.",
  },
  {
    q: "How does the One Click Refund Guarantee work?",
    a: "If you are unsatisfied within our published eligibility window, submit your Order ID and UPI/bank details on the One Click Refund page and track the status transparently.",
  },
  {
    q: "How do I earn rewards with Refer & Earn?",
    a: "Once registered, share your unique referral link from the Student Dashboard. Whenever a peer enrolls using your link, your referral wallet is credited automatically and can be withdrawn via UPI or bank transfer.",
  },
];

export function FaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {FAQS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={item.q}
            className="rounded-2xl border border-[#242936] bg-[#12151C] overflow-hidden shadow-soft"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-heading text-sm sm:text-base font-semibold text-slate-50 hover:bg-[#0B0D11]"
            >
              <span>{item.q}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-brand-600 transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-5 pb-4 text-sm text-slate-400 leading-relaxed border-t border-[#1E2330] pt-3">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
