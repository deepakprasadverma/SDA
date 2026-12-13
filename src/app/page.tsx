import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  Bot,
  Briefcase,
  CheckCircle2,
  Cloud,
  Code2,
  FileDown,
  FileText,
  GraduationCap,
  Layers,
  MessageCircle,
  QrCode,
  Rocket,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { BRAND_CONFIG, getWhatsAppUrl } from "@/config/brand";
import { getLiveMetrics } from "@/lib/metrics";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { FeaturedInternshipsGrid } from "@/components/home/FeaturedInternshipsGrid";
import { InlineSignInCard } from "@/components/home/InlineSignInCard";
import { FaqAccordion } from "@/components/home/FaqAccordion";

export const revalidate = 60;

const INTERNSHIP_STEPS = [
  {
    step: "01",
    icon: Sparkles,
    title: "Enroll Free",
    desc: "Pick any 1, 2, or 3-month internship domain and unlock the course in 1 click.",
  },
  {
    step: "02",
    icon: FileText,
    title: "Offer Letter Opens",
    desc: "Download your official Internship Offer Letter PDF immediately from your dashboard.",
  },
  {
    step: "03",
    icon: Rocket,
    title: "Complete Tasks 1 → 4",
    desc: "Submit tasks sequentially one by one — each verified task unlocks the next milestone.",
  },
  {
    step: "04",
    icon: Award,
    title: "LOR & Certificate",
    desc: "Once all tasks are complete, download your LOR PDF and QR-verified Certificate.",
  },
];

const DIGITAL_SERVICES = [
  {
    icon: Code2,
    title: "Web & Full Stack Platforms",
    desc: "Custom Next.js websites, student/admin portals, e-commerce, and scalable PostgreSQL APIs.",
  },
  {
    icon: Smartphone,
    title: "Mobile App Development",
    desc: "Fast Android, iOS, Flutter, and React Native apps designed for clean mobile UX.",
  },
  {
    icon: Cloud,
    title: "Cloud, DevOps & Hosting",
    desc: "Production cloud deployments, Vercel/AWS architecture, CI/CD, and SSL security.",
  },
  {
    icon: Bot,
    title: "AI & Business Automation",
    desc: "Custom AI chatbots, workflow automation, dashboards, and digital transformation.",
  },
];

async function getHomepageData() {
  try {
    const [featuredCourses, categories, metrics] = await Promise.all([
      prisma.course.findMany({
        where: { status: "PUBLISHED", isFeatured: true, isInternship: true },
        orderBy: { enrolledCount: "desc" },
        take: 6,
        select: {
          id: true,
          title: true,
          slug: true,
          shortDescription: true,
          thumbnailUrl: true,
          level: true,
          durationMonths: true,
          totalHours: true,
          strikePrice: true,
          discountPrice: true,
          rating: true,
          reviewCount: true,
          enrolledCount: true,
          category: { select: { name: true, slug: true } },
          instructor: { select: { name: true, slug: true } },
        },
      }),
      prisma.category.findMany({
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true, slug: true },
      }),
      getLiveMetrics(),
    ]);

    return { featuredCourses, categories, metrics };
  } catch {
    return {
      featuredCourses: [],
      categories: [],
      metrics: {
        ecosystem: { instructors: 6, materialGb: 120, courses: 50, libraries: 48 },
        stats: { totalInterns: 0, certificatesIssued: 0 },
        referralRewardInr: BRAND_CONFIG.defaultReferralRewardInr,
      },
    };
  }
}

export default async function HomePage() {
  const { featuredCourses, categories, metrics } = await getHomepageData();

  return (
    <div className="bg-[#0B0D11]">
      {/* 1. CLEAN, SIMPLE HERO (Two clear pillars: 1. Internships, 2. Digital Services) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#0B0D11] to-[#111524] min-h-[calc(100dvh-70px)] flex items-center py-10 sm:py-16 border-b border-[#242936]">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3.5 py-1.5 text-xs font-semibold text-brand-300">
              <Sparkles className="h-3.5 w-3.5" />
              {BRAND_CONFIG.name} • Hazaribag, Jharkhand
            </span>

            <h1 className="font-heading text-3xl sm:text-5xl xl:text-6xl font-extrabold tracking-tight text-slate-50 leading-tight">
              Simple, Practical{" "}
              <span className="text-brand-400">Online Internships</span> &amp;{" "}
              <span className="text-sky-400">Digital Services</span>
            </h1>

            <p className="text-sm sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              Built for easy access: pick an internship domain, enroll free in one click, download
              your Offer Letter, complete sequential tasks, and earn your LOR &amp; QR-verified
              certificate — or partner with us for modern web, app, and cloud services.
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/internships"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 transition-colors"
              >
                <GraduationCap className="h-4 w-4" />
                Explore Internships (Free)
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-xl border border-[#2F374A] bg-[#161A23] px-6 py-3.5 text-sm font-semibold text-slate-100 hover:bg-[#1E2432] transition-colors"
              >
                <Layers className="h-4 w-4 text-sky-400" />
                Digital Services
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-3.5 text-sm font-semibold text-brand-400 hover:text-brand-300 transition-colors"
              >
                Student Portal <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> 100% Free Enrollment
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Instant Offer Letter PDF
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Sequential Tasks + LOR + Certificate
              </span>
            </div>
          </div>

          {/* Right: Clean Two-Pillar Quick Access Card */}
          <div className="lg:col-span-5 space-y-4">
            <Link
              href="/internships"
              className="block rounded-2xl border border-brand-500/40 bg-[#12151C] p-6 shadow-card hover:border-brand-400 transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  Pillar 1 • For Students
                </span>
                <ArrowRight className="h-4 w-4 text-brand-400 group-hover:translate-x-1 transition-transform" />
              </div>
              <h2 className="font-heading text-xl font-bold text-slate-50 mt-3">
                Online Internships (1, 2 &amp; 3 Months)
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1.5 leading-relaxed">
                50+ tracks across Web Dev, Python, AI, Data Science, Cloud, Cyber Security, EV &amp;
                VLSI. Enroll → Offer Letter → Tasks → LOR &amp; Certificate.
              </p>
            </Link>

            <Link
              href="/services"
              className="block rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-card hover:border-sky-500/50 transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-sky-500/15 border border-sky-500/30 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-sky-400">
                  Pillar 2 • For Businesses
                </span>
                <ArrowRight className="h-4 w-4 text-sky-400 group-hover:translate-x-1 transition-transform" />
              </div>
              <h2 className="font-heading text-xl font-bold text-slate-50 mt-3">
                Digital Architecture &amp; IT Services
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1.5 leading-relaxed">
                Custom web portals, mobile apps, cloud deployments, and AI automation delivered from
                our Hazaribag engineering desk.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. 1-CLICK INTERNSHIP DOMAIN STRIP */}
      <section aria-label="Quick Internship Domains" className="py-6 bg-[#0B0D11] border-b border-[#242936]">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-sm font-bold text-slate-200">
              Quick Access by Internship Domain
            </h2>
            <Link href="/internships" className="text-xs font-semibold text-brand-400 hover:underline">
              View All Domains →
            </Link>
          </div>
          <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-1">
            <Link
              href="/internships"
              className="shrink-0 rounded-full bg-brand-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
            >
              All Internships
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/internships?cat=${cat.slug}`}
                className="shrink-0 rounded-full border border-[#242936] bg-[#12151C] px-3.5 py-1.5 text-xs font-medium text-slate-300 hover:border-brand-500/50 hover:text-white transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED FREE INTERNSHIPS GRID */}
      <FeaturedInternshipsGrid courses={featuredCourses} />

      {/* 4. SIMPLE 4-STEP INTERNSHIP WORKFLOW */}
      <section className="py-14 bg-[#0B0D11] border-t border-[#242936]">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-400">
                Simple Student Journey
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
                How Your Internship Works
              </h2>
            </div>
            <Link
              href="/dashboard"
              className="text-xs font-semibold text-brand-400 hover:underline"
            >
              Open Student Portal →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {INTERNSHIP_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-heading text-xl font-extrabold text-brand-400">
                    {item.step}
                  </span>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400">
                    <item.icon className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="font-heading text-base font-bold text-slate-50">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1.5 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. PILLAR 2: DIGITAL SERVICES */}
      <section className="py-14 bg-[#0E1117] border-y border-[#242936]">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                Digital Services
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
                Custom Software, Apps, Cloud &amp; AI Solutions
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Need a website, mobile app, portal, or automation system built by {BRAND_CONFIG.name}?
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-sky-500 shrink-0"
            >
              Request Digital Service <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {DIGITAL_SERVICES.map((srv) => (
              <div
                key={srv.title}
                className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400 mb-4">
                  <srv.icon className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-base font-bold text-slate-50">{srv.title}</h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">{srv.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. LIVE STATS & QUICK TOOLS (Verify Certificate, Demo Certificates, 24/7 Helpline) */}
      <section className="py-14 bg-[#0B0D11]">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Free Internship Tracks", value: metrics.ecosystem.courses, suffix: "+" },
              { label: "Industry Mentors", value: metrics.ecosystem.instructors, suffix: "" },
              { label: "Enrolled Interns (Live DB)", value: metrics.stats.totalInterns, suffix: "" },
              { label: "Verified Certificates (Live DB)", value: metrics.stats.certificatesIssued, suffix: "" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#242936] bg-[#12151C] p-5 text-center shadow-soft"
              >
                <p className="font-heading text-3xl font-extrabold text-brand-400">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-xs text-slate-400 mt-1.5">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Link
              href="/verify-certificate"
              className="rounded-2xl border border-[#242936] bg-[#12151C] p-5 hover:border-brand-500/40 transition-colors flex items-center gap-4"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400 shrink-0">
                <QrCode className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-slate-50">Verify Certificate</h3>
                <p className="text-xs text-slate-400 mt-0.5">Instant public ID &amp; QR verification</p>
              </div>
            </Link>

            <Link
              href="/free-internship-kit"
              className="rounded-2xl border border-[#242936] bg-[#12151C] p-5 hover:border-brand-500/40 transition-colors flex items-center gap-4"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400 shrink-0">
                <FileDown className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-slate-50">Free Internship Kit</h3>
                <p className="text-xs text-slate-400 mt-0.5">Roadmaps, ATS resume &amp; project checklist</p>
              </div>
            </Link>

            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl border border-emerald-500/30 bg-[#12151C] p-5 hover:border-emerald-400 transition-colors flex items-center gap-4"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 shrink-0">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-slate-50">24/7 WhatsApp Helpline</h3>
                <p className="text-xs text-emerald-400 mt-0.5">{BRAND_CONFIG.supportPhone}</p>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* 7. INLINE SIGN-IN + FAQ */}
      <section className="py-10 bg-[#0B0D11] border-t border-[#242936]">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-12">
          <InlineSignInCard />

          <div className="max-w-4xl mx-auto space-y-6">
            <div className="text-center">
              <h2 className="font-heading text-2xl font-bold text-slate-50">
                Frequently Asked Questions
              </h2>
            </div>
            <FaqAccordion />
          </div>

          {/* Transparent Registration Strip */}
          <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-brand-400 shrink-0" />
              <span>
                {BRAND_CONFIG.name} • HQ: Near Vinoba Bhave University, Hazaribag, Jharkhand •{" "}
                {BRAND_CONFIG.accreditation.companyRegistrationId}
              </span>
            </div>
            <div className="flex gap-4 shrink-0">
              <Link href="/demo-certificates" className="text-brand-400 hover:underline font-semibold">
                Demo Certificates
              </Link>
              <Link href="/placements" className="text-brand-400 hover:underline font-semibold">
                Placements
              </Link>
              <Link href="/about" className="text-brand-400 hover:underline font-semibold">
                About Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
