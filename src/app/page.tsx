import React from "react";
import Link from "next/link";
import {
  Award,
  BadgeCheck,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  FileCheck2,
  Gift,
  Globe2,
  GraduationCap,
  Headphones,
  Layers,
  MessageCircle,
  QrCode,
  Rocket,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Users,
  Video,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { BRAND_CONFIG, getWhatsAppUrl } from "@/config/brand";
import { getLiveMetrics } from "@/lib/metrics";
import { formatDate, formatINR } from "@/lib/format";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { FeaturedInternshipsGrid } from "@/components/home/FeaturedInternshipsGrid";
import { InlineSignInCard } from "@/components/home/InlineSignInCard";
import { ProjectMeetingSection } from "@/components/home/ProjectMeetingSection";
import { FaqAccordion } from "@/components/home/FaqAccordion";

export const dynamic = "force-dynamic";

const PARTNER_NETWORKS = [
  "Campus Tech Cells",
  "Open Source Labs",
  "Cloud Sandbox Partners",
  "University T&P Networks",
  "Engineering Chapters",
  "Startup Hiring Partners",
  "Developer Communities",
  "Industry Mentor Guild",
];

const TRUST_BADGES = [
  { title: "QR-Verified Certificates", caption: "Instant online authenticity verification" },
  { title: "1-on-1 Mentor Code Reviews", caption: "Practical project feedback from engineers" },
  { title: "College-Valid Documentation", caption: "Offer letter, training log & completion certificate" },
  { title: "GST Compliant Billing", caption: "Instant invoice & transparent refund workflow" },
];

const BENEFITS = [
  {
    icon: Rocket,
    title: "Industrial Training",
    desc: "Production-style projects aligned with real software, AI, cloud, and core engineering workflows.",
  },
  {
    icon: Users,
    title: "Expert 1-to-1 Mentors",
    desc: "Get direct guidance on architecture, debugging, and capstone project evaluation.",
  },
  {
    icon: Briefcase,
    title: "Placement Support",
    desc: "Resume workshops, hiring drives, mock interviews, and personalized career counseling.",
  },
  {
    icon: Clock,
    title: "Flexible Hours",
    desc: "Self-paced lessons paired with weekend/evening mentor syncs that fit your college timetable.",
  },
  {
    icon: Headphones,
    title: "24/7 Support + College Docs",
    desc: "Round-the-clock helpline plus signed internship offer letters and NOC support for colleges.",
  },
  {
    icon: BookOpen,
    title: "College-Valid Curriculum",
    desc: "Structured 1, 2, and 3-month syllabi mapped to academic credit and seminar requirements.",
  },
  {
    icon: ShieldCheck,
    title: "Satisfaction & Refund Guarantee",
    desc: "Transparent One Click Refund policy with online status tracking and clear eligibility terms.",
  },
];

const HOW_IT_WORKS = [
  { step: "01", title: "Register", desc: "Create your student profile and choose a 1, 2, or 3-month internship domain." },
  { step: "02", title: "Learn", desc: "Complete video modules, guided labs, and checkpoint competency quizzes." },
  { step: "03", title: "Submit Project", desc: "Build your capstone project and book a 1-on-1 evaluation review." },
  { step: "04", title: "Certificate", desc: "Download your QR-verified certificate and unlock placement drives." },
];

async function getHomepageData() {
  try {
    const [featuredCourses, metrics, testimonials, blogs] = await Promise.all([
      prisma.course.findMany({
        where: { status: "PUBLISHED", isFeatured: true },
        orderBy: { enrolledCount: "desc" },
        take: 12,
        include: { category: true, instructor: true },
      }),
      getLiveMetrics(),
      prisma.testimonial.findMany({
        where: { isApproved: true, isFeatured: true },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
      prisma.blogPost.findMany({
        where: { isPublished: true },
        orderBy: { publishedAt: "desc" },
        take: 3,
      }),
    ]);

    return { featuredCourses, metrics, testimonials, blogs };
  } catch {
    return {
      featuredCourses: [],
      metrics: {
        ecosystem: { instructors: 6, materialGb: 120, courses: 50, libraries: 48 },
        stats: { totalInterns: 0, certificatesIssued: 0 },
        referralRewardInr: BRAND_CONFIG.defaultReferralRewardInr,
      },
      testimonials: [],
      blogs: [],
    };
  }
}

export default async function HomePage() {
  const { featuredCourses, metrics, testimonials, blogs } = await getHomepageData();

  return (
    <div>
      {/* 1. HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#0F172A] via-[#0B0D11] to-[#0B0D11] py-16 sm:py-22 border-b border-[#242936]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-[#12151C] px-3.5 py-1.5 text-xs font-semibold text-brand-400 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-brand-400" />
              Practical Online Internships • 16+ Engineering &amp; Tech Domains
            </div>
            <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-50 leading-tight">
              Launch Your Tech Career with{" "}
              <span className="text-brand-400">Project-First Internships</span> &amp; Verified
              Training
            </h1>
            <p className="text-base sm:text-lg text-slate-400 max-w-2xl leading-relaxed">
              {BRAND_CONFIG.name} delivers 1, 2, and 3-month mentored internships across Full Stack,
              AI, Data Science, Cloud, Cyber Security, EV, and VLSI — complete with real capstone
              reviews, college documentation, and QR-verified certificates.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/services"
                className="rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 transition-colors"
              >
                Services
              </Link>
              <Link
                href="/internships"
                className="rounded-xl border border-brand-500/30 bg-[#12151C] px-6 py-3.5 text-sm font-semibold text-brand-400 hover:bg-brand-500/15 transition-colors"
              >
                Internships
              </Link>
              <Link
                href="/login"
                className="rounded-xl border border-[#2F374A] bg-[#1E2432] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#262E40] transition-colors"
              >
                Login
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Instant LMS Access
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> GST Tax Invoice
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Public QR Verification
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-brand-500/20 bg-[#12151C] p-6 shadow-card space-y-5">
              <div className="flex items-center justify-between border-b border-[#1E2330] pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                    Student Portal Preview
                  </p>
                  <h2 className="font-heading text-lg font-bold text-slate-50">
                    Everything in One Workspace
                  </h2>
                </div>
                <GraduationCap className="h-8 w-8 text-brand-600" />
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl bg-brand-500/15 p-4">
                  <Video className="h-5 w-5 text-brand-600 mb-2" />
                  <p className="font-semibold text-slate-50">Guided Video &amp; Labs</p>
                  <p className="text-slate-400 mt-0.5">Structured weekly tracks</p>
                </div>
                <div className="rounded-2xl bg-[#0B0D11] p-4 border border-[#1E2330]">
                  <FileCheck2 className="h-5 w-5 text-brand-600 mb-2" />
                  <p className="font-semibold text-slate-50">Project Evaluation</p>
                  <p className="text-slate-400 mt-0.5">Mentor code &amp; live review</p>
                </div>
                <div className="rounded-2xl bg-[#0B0D11] p-4 border border-[#1E2330]">
                  <QrCode className="h-5 w-5 text-brand-600 mb-2" />
                  <p className="font-semibold text-slate-50">QR Certificates</p>
                  <p className="text-slate-400 mt-0.5">Verifiable by employers</p>
                </div>
                <div className="rounded-2xl bg-emerald-500/15 p-4">
                  <Briefcase className="h-5 w-5 text-emerald-600 mb-2" />
                  <p className="font-semibold text-slate-50">Placement Support</p>
                  <p className="text-slate-400 mt-0.5">Drives &amp; resume clinics</p>
                </div>
              </div>
              <Link
                href="/free-internship-kit"
                className="block w-full text-center rounded-xl bg-slate-900 py-3 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
              >
                Download Free Internship Starter Kit →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT: MISSION, VISION, GLOBAL IMPACT, CERTIFIED PROVIDER */}
      <section className="py-16 bg-[#12151C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              About {BRAND_CONFIG.name}
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
              Built for Practical Skill Mastery &amp; Academic Trust
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Target,
                title: "Our Mission",
                body: "Bridge the gap between university theory and production engineering through hands-on mentored internships.",
              },
              {
                icon: Compass,
                title: "Our Vision",
                body: "Make high-quality practical tech mentorship and placement readiness accessible to every college learner.",
              },
              {
                icon: Globe2,
                title: "Global Impact",
                body: "Remote-first cohorts connecting students across campuses with real-world toolchains and peer hackathons.",
              },
              {
                icon: BadgeCheck,
                title: "Certified Provider",
                body: "Transparent training logs, verifiable QR certificates, and documented corporate registration details.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-[#242936] bg-[#161A23] p-6 shadow-soft hover:bg-[#12151C] hover:border-brand-500/30 transition-all"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400 mb-4">
                  <card.icon className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-base font-bold text-slate-50">{card.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. PARTNER / NETWORK LOGO SLIDER */}
      <section aria-label="Ecosystem and Partner Network" className="py-8 bg-[#0B0D11] border-y border-[#242936] overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 mb-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Academic &amp; Industry Collaboration Network
          </p>
        </div>
        <div className="overflow-hidden">
          <div className="animate-marquee gap-4">
            {[...PARTNER_NETWORKS, ...PARTNER_NETWORKS].map((name, idx) => (
              <div
                key={`${name}-${idx}`}
                className="mx-2 flex items-center gap-2 rounded-xl border border-[#242936] bg-[#12151C] px-5 py-3 text-xs font-semibold text-slate-300 shadow-sm whitespace-nowrap"
              >
                <Building2 className="h-4 w-4 text-brand-600" />
                {name}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. TWO CTA BUTTONS: PLACEMENT DRIVE REGISTRATION + PROJECT SUBMISSION MEETING */}
      <ProjectMeetingSection />

      {/* 5. APPROVAL BANNER (Honest, verifiable placeholder banner) */}
      <section aria-label="Approvals and registrations" className="py-6 bg-[#12151C] border-b border-[#242936]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-brand-500/30 bg-brand-500/10 px-5 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-6 w-6 text-brand-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-slate-50">
                  Verified Registration &amp; Institutional Compliance
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Approved / Registered Under: {BRAND_CONFIG.accreditation.companyRegistrationId} •{" "}
                  {BRAND_CONFIG.accreditation.approvalId} • {BRAND_CONFIG.accreditation.isoNumber}
                </p>
              </div>
            </div>
            <Link
              href="/about#accreditation"
              className="text-xs font-semibold text-brand-400 hover:underline shrink-0"
            >
              View Verification Details →
            </Link>
          </div>
        </div>
      </section>

      {/* 6. FEATURED INTERNSHIPS GRID WITH PAGINATION */}
      <FeaturedInternshipsGrid courses={featuredCourses} />

      {/* 7. INLINE SIGN-IN CARD */}
      <section className="py-14 bg-[#0B0D11]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <InlineSignInCard />
        </div>
      </section>

      {/* 8. TRUST BADGE ROW WITH CAPTIONS */}
      <section className="py-12 bg-[#12151C] border-y border-[#242936]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TRUST_BADGES.map((badge) => (
            <div
              key={badge.title}
              className="flex items-start gap-3 rounded-2xl border border-[#242936] p-4 bg-[#161A23]"
            >
              <BadgeCheck className="h-5 w-5 text-brand-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-heading text-sm font-bold text-slate-50">{badge.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{badge.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. RESOURCE ECOSYSTEM ANIMATED COUNTERS (DB-DRIVEN) */}
      <section className="py-14 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-400">
              Resource Ecosystem
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold mt-1">
              Curated Learning Infrastructure
            </h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { label: "Active Instructors & Mentors", value: metrics.ecosystem.instructors, suffix: "" },
              { label: "GB Structured Study Material", value: metrics.ecosystem.materialGb, suffix: " GB" },
              { label: "Published Courses & Internships", value: metrics.ecosystem.courses, suffix: "" },
              { label: "Curated Libraries & Toolkits", value: metrics.ecosystem.libraries, suffix: "" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-800 bg-slate-800/50 p-6 text-center"
              >
                <p className="font-heading text-3xl sm:text-4xl font-extrabold text-brand-400">
                  <AnimatedCounter value={item.value} suffix={item.suffix} />
                </p>
                <p className="mt-2 text-xs sm:text-sm text-slate-300">{item.label}</p>
              </div>
            ))}
          </div>

          {/* 10. LIVE STATS COUNTERS (DB-DRIVEN) */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl mx-auto">
            <div className="rounded-2xl border border-brand-500/30 bg-brand-950/60 p-6 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-300">
                Live Database Count
              </p>
              <p className="font-heading text-3xl sm:text-4xl font-extrabold text-white mt-1">
                <AnimatedCounter value={metrics.stats.totalInterns} />
              </p>
              <p className="text-sm text-slate-300 mt-1">Total Enrolled Interns</p>
            </div>
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/40 p-6 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Live Database Count
              </p>
              <p className="font-heading text-3xl sm:text-4xl font-extrabold text-white mt-1">
                <AnimatedCounter value={metrics.stats.certificatesIssued} />
              </p>
              <p className="text-sm text-slate-300 mt-1">Verified Certificates Issued</p>
            </div>
          </div>
        </div>
      </section>

      {/* 11. BENEFITS GRID */}
      <section className="py-16 bg-[#0B0D11]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Why Choose {BRAND_CONFIG.name}
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
              Designed Around Student Outcomes
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {BENEFITS.map((b) => (
              <div
                key={b.title}
                className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft hover:shadow-card transition-shadow"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-600 mb-4">
                  <b.icon className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-base font-bold text-slate-50">{b.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. CERTIFICATE SHOWCASE */}
      <section className="py-16 bg-[#12151C] border-y border-[#242936]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-400">
              <Award className="h-3.5 w-3.5" /> Tamper-Evident Credentials
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-50">
              QR-Verified Internship &amp; Training Certificates
            </h2>
            <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
              Every certificate carries a unique verification ID and scannable QR code linked to our
              public registry so colleges and recruiters can confirm authenticity in seconds.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/verify-certificate"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700"
              >
                <QrCode className="h-4 w-4" />
                Verified Certificates
              </Link>
              <Link
                href="/demo-certificates"
                className="rounded-xl border border-[#242936] bg-[#12151C] px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-[#0B0D11]"
              >
                Demo Certificates
              </Link>
              <Link
                href="/free-internship-kit"
                className="rounded-xl border border-brand-500/30 bg-brand-500/15 px-5 py-3 text-sm font-semibold text-brand-400 hover:bg-brand-500/25"
              >
                Free Internship Kit
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border-4 border-brand-600 bg-gradient-to-br from-[#12151C] to-[#0F172A] p-6 sm:p-8 shadow-card">
              <div className="flex items-center justify-between border-b border-brand-500/20 pb-4">
                <div>
                  <p className="font-heading text-xs font-bold uppercase tracking-widest text-brand-400">
                    {BRAND_CONFIG.name}
                  </p>
                  <p className="text-lg font-heading font-extrabold text-slate-50 mt-0.5">
                    Certificate of Internship Completion
                  </p>
                </div>
                <span className="rounded-lg bg-brand-500/20 px-2.5 py-1 text-[10px] font-bold text-brand-300">
                  SAMPLE
                </span>
              </div>
              <div className="py-5 space-y-2">
                <p className="text-xs text-slate-400">This certifies that</p>
                <p className="font-heading text-2xl font-bold text-brand-400">Ananya Verma</p>
                <p className="text-xs text-slate-400">
                  successfully completed practical training &amp; capstone evaluation in{" "}
                  <span className="font-semibold text-slate-50">
                    Full Stack TypeScript SaaS Internship
                  </span>
                </p>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-brand-500/20 text-xs text-slate-400">
                <span>ID: CERT-2026-DEMO01</span>
                <Link
                  href="/verify-certificate?code=CERT-2026-DEMO01"
                  className="font-semibold text-brand-600 hover:underline"
                >
                  Verify Sample →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 13. STUDENT HELPLINE CARD + 14. ACCREDITATION CARD */}
      <section className="py-14 bg-[#0B0D11]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 13. Student Helpline */}
          <div className="rounded-2xl border border-emerald-500/30 bg-[#12151C] p-6 sm:p-8 shadow-soft flex flex-col justify-between gap-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
                <MessageCircle className="h-3.5 w-3.5" /> 24/7 Student Helpline
              </span>
              <h2 className="font-heading text-2xl font-bold text-slate-50 mt-3">
                Need Guidance Choosing an Internship?
              </h2>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                Chat directly with our academic counselors on WhatsApp for syllabus guidance,
                college NOC letters, group enrollments, or technical support.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" /> Chat on WhatsApp Now
              </a>
              <Link
                href="/contact"
                className="rounded-xl border border-[#242936] px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-[#0B0D11]"
              >
                Contact Form
              </Link>
            </div>
          </div>

          {/* 14. Accreditation Card */}
          <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 sm:p-8 shadow-soft flex flex-col justify-between gap-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-400">
                <ShieldCheck className="h-3.5 w-3.5" /> Official Accreditation &amp; IDs
              </span>
              <h2 className="font-heading text-2xl font-bold text-slate-50 mt-3">
                Transparent Institutional Credentials
              </h2>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-[#0B0D11] p-3 border border-[#1E2330]">
                  <span className="text-slate-400 block">Company ID</span>
                  <span className="font-semibold text-slate-50">
                    {BRAND_CONFIG.accreditation.companyRegistrationId}
                  </span>
                </div>
                <div className="rounded-xl bg-[#0B0D11] p-3 border border-[#1E2330]">
                  <span className="text-slate-400 block">Approval ID</span>
                  <span className="font-semibold text-slate-50">
                    {BRAND_CONFIG.accreditation.approvalId}
                  </span>
                </div>
                <div className="rounded-xl bg-[#0B0D11] p-3 border border-[#1E2330]">
                  <span className="text-slate-400 block">ISO Certification</span>
                  <span className="font-semibold text-slate-50">
                    {BRAND_CONFIG.accreditation.isoNumber}
                  </span>
                </div>
                <div className="rounded-xl bg-[#0B0D11] p-3 border border-[#1E2330]">
                  <span className="text-slate-400 block">Education Partner</span>
                  <span className="font-semibold text-slate-50">
                    {BRAND_CONFIG.accreditation.educationPartner}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 15. REFER & EARN BANNER */}
      <section className="py-12 bg-[#12151C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-brand-900 to-brand-700 p-8 sm:p-10 text-white shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#12151C]/15 px-3 py-1 text-xs font-semibold text-brand-100">
                <Gift className="h-3.5 w-3.5" /> Student Referral Program
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold">
                Refer Peers &amp; Earn {formatINR(metrics.referralRewardInr)} Per Successful Enrollment
              </h2>
              <p className="text-sm text-brand-100">
                Share your unique referral link from your Student Dashboard and withdraw wallet
                earnings directly via UPI or bank transfer.
              </p>
            </div>
            <Link
              href="/refer-and-earn"
              className="shrink-0 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-brand-400 hover:bg-brand-500/15 transition-colors"
            >
              Start Referring →
            </Link>
          </div>
        </div>
      </section>

      {/* 16. HOW IT WORKS + TESTIMONIALS + FAQ + BLOG */}
      {/* How It Works */}
      <section className="py-16 bg-[#0B0D11] border-t border-[#242936]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Simple 4-Step Journey
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
              How {BRAND_CONFIG.name} Works
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft"
              >
                <span className="font-heading text-2xl font-extrabold text-brand-600">
                  {item.step}
                </span>
                <h3 className="font-heading text-lg font-bold text-slate-50 mt-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-400 mt-1.5">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-[#12151C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Learner Stories
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
              Student Testimonials
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl border border-[#242936] bg-[#161A23] p-6 shadow-soft flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-3">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#242936]">
                  <p className="font-heading text-sm font-bold text-slate-50">{t.name}</p>
                  <p className="text-xs text-slate-400">
                    {t.role} • {t.collegeOrCompany}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-[#0B0D11] border-y border-[#242936]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Common Questions
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
              Frequently Asked Questions
            </h2>
          </div>
          <FaqAccordion />
        </div>
      </section>

      {/* Blog */}
      <section className="py-16 bg-[#12151C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                Career Resources
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
                Latest from Our Blog
              </h2>
            </div>
            <Link href="/blog" className="text-xs font-semibold text-brand-600 hover:underline">
              View all articles →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogs.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft hover:shadow-card hover:border-brand-500/30 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                    <span className="rounded-full bg-brand-500/15 px-2.5 py-1 font-semibold text-brand-400">
                      {post.category}
                    </span>
                    <span>{post.readTimeMinutes} min read</span>
                  </div>
                  <h3 className="font-heading text-base font-bold text-slate-50 group-hover:text-brand-600">
                    {post.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-400 line-clamp-3">{post.excerpt}</p>
                </div>
                <p className="mt-4 pt-3 border-t border-[#1E2330] text-xs text-slate-400">
                  By {post.authorName} • {formatDate(post.publishedAt)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
