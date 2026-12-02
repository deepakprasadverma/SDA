import React from "react";
import { BRAND_CONFIG } from "@/config/brand";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <div className="py-14 bg-[#0B0D11]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 rounded-3xl border border-[#242936] bg-[#12151C] p-8 sm:p-10 shadow-soft space-y-6">
        <h1 className="font-heading text-3xl font-bold text-slate-50">Privacy Policy (GDPR)</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          {BRAND_CONFIG.name} collects only the personal information necessary to deliver online
          training, issue verifiable certificates, generate GST invoices, and provide student
          support.
        </p>
        <section className="space-y-2 text-sm text-slate-300">
          <h2 className="font-heading text-lg font-bold text-slate-50">1. Data We Collect</h2>
          <p>
            Account details (name, email, phone, college, year, branch), course progress, project
            submissions, and billing records for paid enrollments.
          </p>
        </section>
        <section className="space-y-2 text-sm text-slate-300">
          <h2 className="font-heading text-lg font-bold text-slate-50">2. Your GDPR Rights</h2>
          <p>
            You may request access, correction, export, or deletion of your personal data at any
            time by contacting {BRAND_CONFIG.supportEmail}. Certificate verification records retain
            only the minimum credential metadata needed for authenticity checks.
          </p>
        </section>
        <section className="space-y-2 text-sm text-slate-300">
          <h2 className="font-heading text-lg font-bold text-slate-50">3. Cookies</h2>
          <p>
            Essential cookies maintain your authenticated session and shopping cart. Optional
            analytics are stored only with your consent.
          </p>
        </section>
      </div>
    </div>
  );
}
