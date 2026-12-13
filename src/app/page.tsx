import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bookmark,
  Bot,
  Building2,
  CheckCircle2,
  Cloud,
  Code2,
  FileDown,
  FileText,
  Gift,
  Globe,
  MessageCircle,
  QrCode,
  Rocket,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { BRAND_CONFIG, getWhatsAppUrl } from "@/config/brand";
import { getLiveMetrics } from "@/lib/metrics";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { FeaturedInternshipsGrid } from "@/components/home/FeaturedInternshipsGrid";
import { InlineSignInCard } from "@/components/home/InlineSignInCard";
import { FaqAccordion } from "@/components/home/FaqAccordion";

export const revalidate = 60;

const ABOUT_CARDS = [
  {
    icon: Target,
    title: "Our Mission",
    desc: `At ${BRAND_CONFIG.name}, our mission is to empower students and organizations through practical technology internships, real-world projects, and digital solutions.`,
    highlight: false,
  },
  {
    icon: Bookmark,
    title: "Our Vision",
    desc: "We strive to bridge the gap between campus talent and industry expectations, connecting learners with guided roadmaps, mentors, and verified portfolios.",
    highlight: false,
  },
  {
    icon: Globe,
    title: "Global Impact",
    desc: `${BRAND_CONFIG.name} proudly delivers online technical training, sequential project mentorship, and digital services from Hazaribag across India and beyond.`,
    highlight: true,
  },
  {
    icon: Building2,
    title: "Certified Provider",
    desc: "Structured internship programs with instant Offer Letters, task-by-task mentor verification, LOR PDFs, and publicly QR-verifiable certificates.",
    highlight: false,
  },
];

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
    desc: "Watch domain roadmap videos and complete tasks sequentially — each milestone unlocks the next.",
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
    <div className="bg-white text-slate-900">
      {/* 1. HERO MATCHING SCREENSHOT LAYOUT */}
      <section className="py-10 sm:py-16 bg-white">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Hero Column */}
          <div className="lg:col-span-6 space-y-6">
            <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950 leading-[1.15]">
              Maximize your potential with technology today!
            </h1>

            {/* Soft Lavender-Blue Gradient Trust Pill Card */}
            <div className="rounded-3xl bg-gradient-to-r from-[#F4EDFF] via-[#F2F5FF] to-[#EAF5FF] border border-purple-100 shadow-soft px-5 py-6 text-center space-y-2.5">
              <p className="text-sm sm:text-base font-medium text-slate-700">
                Your{" "}
                <span className="font-extrabold text-brand-600 tracking-wide">
                  TRUSTED, CERTIFIED PARTNER
                </span>
              </p>
              <p className="text-sm sm:text-base font-semibold text-slate-800">
                in IT &amp; Technical Training. Delivering Success Across
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5 text-sm font-semibold text-slate-800">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400 bg-white px-4 py-1 text-xs sm:text-sm font-bold text-sky-600 shadow-xs">
                  <Globe className="h-3.5 w-3.5" />
                  Hazaribag &amp; India
                </span>
                <span>with Simple &amp; Seamless Services.</span>
              </div>
            </div>

            {/* 3 Outlined Rounded Pill CTAs matching screenshot */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
              <Link
                href="/services"
                className="inline-flex items-center justify-center rounded-full border border-sky-400 bg-white px-7 py-2.5 text-sm font-medium text-sky-600 hover:bg-sky-50 transition-colors min-w-[130px]"
              >
                Services
              </Link>
              <Link
                href="/internships"
                className="inline-flex items-center justify-center rounded-full border border-sky-400 bg-white px-7 py-2.5 text-sm font-medium text-sky-600 hover:bg-sky-50 transition-colors min-w-[130px]"
              >
                Internships
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-full border border-sky-400 bg-white px-7 py-2.5 text-sm font-medium text-sky-600 hover:bg-sky-50 transition-colors min-w-[130px]"
              >
                Login
              </Link>
            </div>
          </div>

          {/* Right Special Offer / Free Internship Kit Card matching screenshot promo visual */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#120E1E] via-[#1B1330] to-[#0E0E14] text-white border-2 border-amber-400/50 shadow-card p-6 sm:p-8 space-y-5">
              {/* Top Offer Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 font-heading font-extrabold shadow-md">
                    <span className="text-lg leading-none">₹0</span>
                    <span className="text-[9px] uppercase tracking-wider">Free</span>
                  </div>
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-amber-300">
                      SPECIAL OFFER
                    </p>
                    <h2 className="font-heading text-lg sm:text-xl font-extrabold text-white">
                      JOIN INTERNSHIP PROGRAM TODAY!
                    </h2>
                  </div>
                </div>
                <span className="rounded-full bg-amber-400/15 border border-amber-400/40 px-3 py-1 text-[11px] font-bold text-amber-300">
                  LIMITED TIME FREE
                </span>
              </div>

              {/* Golden Ribbon Bar */}
              <div className="rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 px-4 py-2.5 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm">
                <Gift className="h-4 w-4 shrink-0" />
                <span>Get a FREE Internship Kit + Full LMS &amp; Roadmaps</span>
              </div>

              {/* Benefits Grid inside dark-gold card */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-200">
                <div className="space-y-1.5">
                  <p className="font-bold text-amber-300 uppercase tracking-wider text-[11px]">
                    Program Benefits
                  </p>
                  <p className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" /> Instant Offer Letter PDF
                  </p>
                  <p className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" /> Sequential Tasks &amp; Video Guides
                  </p>
                  <p className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" /> QR-Verified Completion Certificate
                  </p>
                  <p className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" /> Letter of Recommendation (LOR)
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="font-bold text-amber-300 uppercase tracking-wider text-[11px]">
                    Get FREE Internship Kit
                  </p>
                  <p className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-amber-300 shrink-0" /> 16 Domain Career Roadmaps
                  </p>
                  <p className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-amber-300 shrink-0" /> ATS Resume &amp; Portfolio Guide
                  </p>
                  <p className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-amber-300 shrink-0" /> Placement Prep Material
                  </p>
                  <p className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-amber-300 shrink-0" /> 100% Free Enrollment (₹0 Now)
                  </p>
                </div>
              </div>

              {/* Bottom Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <Link
                  href="/internships"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-red-600 to-rose-500 px-6 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-md hover:from-red-500 hover:to-rose-400 transition-all"
                >
                  ENROLL NOW <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/free-internship-kit"
                  className="rounded-xl border border-amber-400/50 bg-amber-400/15 px-4 py-2 text-xs font-bold text-amber-200 hover:bg-amber-400/25 transition-colors"
                >
                  Claim Free Internship Kit →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Thin Horizontal Divider matching screenshot */}
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <hr className="border-slate-300" />
      </div>

      {/* 2. ABOUT SECTION MATCHING SCREENSHOT (Lavender Container + 4 Cards + Warm Gold 3rd Card) */}
      <section className="py-10 sm:py-14 bg-white">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="rounded-3xl bg-gradient-to-br from-[#EFE9FE] via-[#F2F2FF] to-[#E8F1FE] border border-purple-100 p-6 sm:p-10 lg:p-12 shadow-soft">
            <div className="text-center space-y-2.5">
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold uppercase tracking-wide text-brand-600">
                ABOUT {BRAND_CONFIG.name}
              </h2>
              <div className="mx-auto h-1 w-14 rounded-full bg-brand-600" />
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {ABOUT_CARDS.map((card) => (
                <div
                  key={card.title}
                  className={`rounded-2xl p-6 text-center shadow-soft transition-transform hover:-translate-y-0.5 ${
                    card.highlight
                      ? "bg-[#FFF7DC] border border-amber-200"
                      : "bg-white border border-purple-100/80"
                  }`}
                >
                  <div
                    className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full mb-4 ${
                      card.highlight
                        ? "bg-amber-100 text-amber-600"
                        : "bg-purple-100 text-brand-600"
                    }`}
                  >
                    <card.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-heading text-base font-bold text-slate-900">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. QUICK ACCESS BY INTERNSHIP DOMAIN */}
      <section aria-label="Quick Internship Domains" className="py-6 bg-[#F8F7FC] border-y border-slate-200">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-sm font-bold text-slate-800">
              Quick Access by Internship Domain
            </h2>
            <Link href="/internships" className="text-xs font-semibold text-brand-600 hover:underline">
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
                className="shrink-0 rounded-full border border-purple-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:border-brand-500 hover:text-brand-700 transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURED FREE INTERNSHIPS GRID */}
      <FeaturedInternshipsGrid courses={featuredCourses} />

      {/* 5. SIMPLE 4-STEP INTERNSHIP WORKFLOW */}
      <section className="py-14 bg-[#F8F7FC] border-y border-slate-200">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                Simple Student Journey
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                How Your Internship Works
              </h2>
            </div>
            <Link
              href="/dashboard"
              className="text-xs font-semibold text-brand-600 hover:underline"
            >
              Open Student Portal →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {INTERNSHIP_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-heading text-xl font-extrabold text-brand-600">
                    {item.step}
                  </span>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-brand-600">
                    <item.icon className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="font-heading text-base font-bold text-slate-900">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PILLAR 2: DIGITAL SERVICES */}
      <section className="py-14 bg-white">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-sky-600">
                Digital Services
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Custom Software, Apps, Cloud &amp; AI Solutions
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Need a website, mobile app, portal, or automation system built by {BRAND_CONFIG.name}?
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-full border border-sky-400 bg-sky-50 px-5 py-2.5 text-xs font-semibold text-sky-700 hover:bg-sky-100 shrink-0"
            >
              Request Digital Service <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {DIGITAL_SERVICES.map((srv) => (
              <div
                key={srv.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-sky-600 mb-4">
                  <srv.icon className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-base font-bold text-slate-900">{srv.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">{srv.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. LIVE STATS & QUICK TOOLS */}
      <section className="py-14 bg-[#F8F7FC] border-y border-slate-200">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Free Internship Tracks", value: metrics.ecosystem.courses, suffix: "+" },
              { label: "Industry Mentors", value: metrics.ecosystem.instructors, suffix: "" },
              { label: "Enrolled Interns (Live DB)", value: metrics.stats.totalInterns, suffix: "" },
              { label: "Verified Certificates (Live DB)", value: metrics.stats.certificatesIssued, suffix: "" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-purple-100 bg-white p-5 text-center shadow-soft"
              >
                <p className="font-heading text-3xl font-extrabold text-brand-600">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-xs text-slate-600 mt-1.5">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Link
              href="/verify-certificate"
              className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-brand-500 transition-colors flex items-center gap-4 shadow-soft"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-brand-600 shrink-0">
                <QrCode className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-slate-900">Verify Certificate</h3>
                <p className="text-xs text-slate-600 mt-0.5">Instant public ID &amp; QR verification</p>
              </div>
            </Link>

            <Link
              href="/free-internship-kit"
              className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-brand-500 transition-colors flex items-center gap-4 shadow-soft"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-sky-600 shrink-0">
                <FileDown className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-slate-900">Free Internship Kit</h3>
                <p className="text-xs text-slate-600 mt-0.5">Roadmaps, ATS resume &amp; project checklist</p>
              </div>
            </Link>

            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl border border-emerald-200 bg-white p-5 hover:border-emerald-400 transition-colors flex items-center gap-4 shadow-soft"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-slate-900">24/7 WhatsApp Helpline</h3>
                <p className="text-xs text-emerald-700 font-semibold mt-0.5">{BRAND_CONFIG.supportPhone}</p>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* 8. INLINE SIGN-IN + FAQ */}
      <section className="py-12 bg-white">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
          <InlineSignInCard />

          <div className="max-w-4xl mx-auto space-y-6">
            <div className="text-center">
              <h2 className="font-heading text-2xl font-bold text-slate-900">
                Frequently Asked Questions
              </h2>
            </div>
            <FaqAccordion />
          </div>

          <div className="rounded-2xl border border-purple-100 bg-gradient-to-r from-purple-50 to-sky-50 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-700">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-brand-600 shrink-0" />
              <span>
                {BRAND_CONFIG.name} • HQ: Near Vinoba Bhave University, Hazaribag, Jharkhand •{" "}
                {BRAND_CONFIG.accreditation.companyRegistrationId}
              </span>
            </div>
            <div className="flex gap-4 shrink-0">
              <Link href="/demo-certificates" className="text-brand-700 hover:underline font-semibold">
                Demo Certificates
              </Link>
              <Link href="/placements" className="text-brand-700 hover:underline font-semibold">
                Placements
              </Link>
              <Link href="/about" className="text-brand-700 hover:underline font-semibold">
                About Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
