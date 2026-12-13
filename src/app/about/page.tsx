import React from "react";
import Link from "next/link";
import { BadgeCheck, Building2, Compass, Globe2, ShieldCheck, Target } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";

export const metadata = {
  title: "About Us",
  description: `Learn about ${BRAND_CONFIG.name}'s mission, vision, verified registrations, and practical training methodology.`,
};

export default function AboutPage() {
  return (
    <div className="py-14 bg-[#F8FAFC]">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              About {BRAND_CONFIG.name}
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900">
              Empowering Students with Practical, Verifiable Engineering Experience
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              {BRAND_CONFIG.name} partners with industry practitioners to offer structured 1, 2, and
              3-month online internships, capstone code reviews, and placement preparation across 16+
              core and software domains.
            </p>
          </div>
          <div className="lg:col-span-5 overflow-hidden rounded-3xl border border-slate-200 bg-white p-2 shadow-card">
            <img
              src="/images/showcase/workshop-mentorship.jpg"
              alt="Technical mentor guiding internship cohort"
              className="aspect-[16/10] w-full rounded-2xl object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: Target, title: "Mission", desc: "Bridge college curricula and real-world engineering workflows." },
            { icon: Compass, title: "Vision", desc: "Accessible, mentor-guided internships for every learner." },
            { icon: Globe2, title: "Global Impact", desc: "Remote cohorts across universities and engineering branches." },
            { icon: BadgeCheck, title: "Verified Outcomes", desc: "Every certificate is backed by a public QR registry." },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
              <c.icon className="h-6 w-6 text-brand-600 mb-3" />
              <h2 className="font-heading text-base font-bold text-slate-900">{c.title}</h2>
              <p className="text-xs text-slate-600 mt-1.5">{c.desc}</p>
            </div>
          ))}
        </div>

        <section
          id="accreditation"
          className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-brand-600" />
            <h2 className="font-heading text-2xl font-bold text-slate-900">
              Registration &amp; Accreditation Details
            </h2>
          </div>
          <p className="text-sm text-slate-600">
            {BRAND_CONFIG.accreditation.approvalsSummary}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl bg-[#F8FAFC] p-4 border border-slate-200">
              <strong className="block text-xs text-slate-600">CIN / Registration ID</strong>
              <span className="text-slate-900 font-medium">
                {BRAND_CONFIG.compliance.cin || "Updating soon"}
              </span>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] p-4 border border-slate-200">
              <strong className="block text-xs text-slate-600">Approval ID</strong>
              <span className="text-slate-900 font-medium">
                {BRAND_CONFIG.compliance.approvalId || "Updating soon"}
              </span>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] p-4 border border-slate-200">
              <strong className="block text-xs text-slate-600">ISO Certificate No.</strong>
              <span className="text-slate-900 font-medium">
                {BRAND_CONFIG.compliance.isoNumber || "Updating soon"}
              </span>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] p-4 border border-slate-200">
              <strong className="block text-xs text-slate-600">Official Support Contact</strong>
              <span className="text-slate-900 font-medium">
                {BRAND_CONFIG.supportEmail} • {BRAND_CONFIG.supportPhone}
              </span>
            </div>
          </div>
          <div className="pt-2">
            <Link
              href="/internships"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-700"
            >
              <Building2 className="h-4 w-4" /> Explore Internships
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
