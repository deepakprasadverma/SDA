import React from "react";
import { BRAND_CONFIG } from "@/config/brand";

export const metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <div className="py-14 bg-[#0B0D11]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 rounded-3xl border border-[#242936] bg-[#12151C] p-8 sm:p-10 shadow-soft space-y-6">
        <h1 className="font-heading text-3xl font-bold text-slate-50">Terms &amp; Conditions</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          By accessing {BRAND_CONFIG.name}, registering an account, or enrolling in any program,
          you agree to uphold academic integrity and follow our platform usage terms.
        </p>
        <section className="space-y-2 text-sm text-slate-300">
          <h2 className="font-heading text-lg font-bold text-slate-50">1. Program Access &amp; Certification</h2>
          <p>
            Certificates are awarded only upon completing required lessons, quizzes, and an
            original capstone project review. Plagiarized submissions may be rejected.
          </p>
        </section>
        <section className="space-y-2 text-sm text-slate-300">
          <h2 className="font-heading text-lg font-bold text-slate-50">2. Intellectual Property</h2>
          <p>
            Course videos, notes, and placement materials are licensed solely for individual
            student learning and may not be redistributed commercially.
          </p>
        </section>
      </div>
    </div>
  );
}
