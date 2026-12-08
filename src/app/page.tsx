import React from "react";
import Link from "next/link";
import {
  Award,
  BadgeCheck,
  BookOpen,
  Box,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  FileCheck2,
  Gift,
  Globe2,
  Headphones,
  Layers,
  MessageCircle,
  QrCode,
  Rocket,
  ShieldCheck,
  Star,
  Target,
  Users,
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
import { HeroHighlightCarousel } from "@/components/home/HeroHighlightCarousel";

export const revalidate = 60;

const PARTNER_NETWORKS = [
  "Spark Digital Labs",
  "VBU Hazaribag Tech Circle",
  "Campus Tech Cells",
  "Open Source Guild",
  "Cloud Sandbox Partners",
  "University T&P Network",
  "Startup Hiring Partners",
  "Mentor Engineering Council",
];

const ACCREDITATION_SLIDES = [
  {
    title: "Registration / NCS ID",
    caption: "Configure your verified corporate or NCS registration ID before launch.",
  },
  {
    title: "ISO Quality Standard",
    caption: "Placeholder for verified ISO 9001:2015 certification number.",
  },
  {
    title: "Academic & NEP Alignment",
    caption: "1, 2 & 3-month project tracks structured for university credit.",
  },
  {
    title: "Education Partner Program",
    caption: "Configure verified institutional or cloud education partnerships.",
  },
  {
    title: "QR Certificate Registry",
    caption: "Every issued certificate includes a live public verification URL.",
  },
  {
    title: "College Documentation",
    caption: "Signed offer letters, progress summaries & completion credentials.",
  },
];

const BENEFITS = [
  {
    icon: Rocket,
    title: "Industrial Training",
    desc: "Hands-on exposure to industry tools, production Git workflows, and modern architectures.",
  },
  {
    icon: Users,
    title: "Expert 1-to-1 Mentors",
    desc: "Guidance from practicing engineers with live code reviews and 1-to-1 project evaluation.",
  },
  {
    icon: Briefcase,
    title: "Placement Support",
    desc: "Resume workshops, hiring drives, mock technical interviews, and career counseling.",
  },
  {
    icon: Clock,
    title: "Flexible Hours",
    desc: "Self-paced modules that fit smoothly around your college lectures and semester exams.",
  },
  {
    icon: Headphones,
    title: "24/7 Support + College Docs",
    desc: "Round-the-clock helpline plus offer letters and internship documentation for universities.",
  },
  {
    icon: BookOpen,
    title: "College-Valid Curriculum",
    desc: "Structured 40 to 140-hour syllabi compliant with university internship guidelines.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Register",
    desc: "Create your student profile and choose a 1, 2, or 3-month internship domain.",
  },
  {
    step: "02",
    title: "Learn",
    desc: "Complete video modules, guided labs, and checkpoint competency quizzes.",
  },
  {
    step: "03",
    title: "Submit Project",
    desc: "Build your capstone project and book a 1-on-1 evaluation review.",
  },
  {
    step: "04",
    title: "Certificate",
    desc: "Download your QR-verified certificate and unlock placement drives.",
  },
];

async function getHomepageData() {
  try {
    const [featuredCourses, metrics, testimonials, blogs] = await Promise.all([
      prisma.course.findMany({
        where: { status: "PUBLISHED", isFeatured: true },
        orderBy: { enrolledCount: "desc" },
        take: 12,
        select: {
          id: true,
          title: true,
          slug: true,
          shortDescription: true,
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

  const ecosystemItems = [
    { label: "Qualified Instructors", value: metrics.ecosystem.instructors, suffix: "" },
    { label: "GB Free Study Material", value: metrics.ecosystem.materialGb, suffix: " GB" },
    { label: "Structured Courses & Tracks", value: metrics.ecosystem.courses, suffix: "" },
    { label: "Learning Libraries & Labs", value: metrics.ecosystem.libraries, suffix: "" },
  ];

  return (
    <div className="bg-[#0B0D11]">
      {/* 1. HERO (Full-screen viewport on mobile & desktop) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#0B0D11] to-[#111524] min-h-[calc(100dvh-70px)] flex items-center py-10 sm:py-16 border-b border-[#242936]">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h1 className="font-heading text-3xl sm:text-5xl xl:text-6xl font-extrabold tracking-tight text-slate-50 leading-tight">
              Maximize your potential with{" "}
              <span className="text-brand-400">technology today!</span>
            </h1>

            {/* Glassmorphic partner badge */}
            <div className="rounded-2xl border border-white/15 bg-white/5 backdrop-blur-md p-4 sm:p-5 text-xs sm:text-sm text-slate-200 leading-relaxed shadow-soft">
              Your{" "}
              <span className="font-bold text-violet-400">TRUSTED, CERTIFIED PARTNER</span> in IT
              &amp; Technical Training. Delivering Practical Internships &amp; Digital Solutions from{" "}
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 border border-sky-400/30 px-2.5 py-0.5 text-xs font-semibold text-sky-300">
                <Globe2 className="h-3 w-3" /> Hazaribag, Jharkhand
              </span>{" "}
              with simple &amp; seamless services.
            </div>

            {/* 3 Hero Buttons: Services, Internships, Login */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:max-w-lg pt-1">
              <Link
                href="/services"
                className="text-center rounded-xl bg-brand-600 px-4 py-3 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-brand-700 transition-colors"
              >
                Services
              </Link>
              <Link
                href="/internships"
                className="text-center rounded-xl border border-brand-500/40 bg-[#12151C] px-4 py-3 text-xs sm:text-sm font-semibold text-brand-300 hover:bg-brand-500/15 transition-colors"
              >
                Internships
              </Link>
              <Link
                href="/login"
                className="text-center rounded-xl border border-[#2F374A] bg-[#1E2432] px-4 py-3 text-xs sm:text-sm font-semibold text-white hover:bg-[#262E40] transition-colors"
              >
                Login
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Instant LMS Access
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> GST Tax Invoice
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> QR-Verified Certificates
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <HeroHighlightCarousel />
          </div>
        </div>
      </section>

      {/* 2. ABOUT SPARK DIGITAL ARCHITECTURE (4-column cards with Global Impact amber highlight) */}
      <section className="py-16 bg-[#0B0D11]">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10">
          <div className="rounded-3xl border border-[#242936] bg-gradient-to-b from-[#161829]/80 to-[#12151C] p-6 sm:p-10 shadow-card">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-50">
                About {BRAND_CONFIG.name}
              </h2>
              <div className="mx-auto mt-3 h-1 w-20 rounded-full bg-gradient-to-r from-brand-500 to-violet-500" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400 mb-4">
                  <Target className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-base font-bold text-slate-50">Our Mission</h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed">
                  Empower students and organizations through practical software architecture,
                  mentored internships, and transformative learning experiences.
                </p>
              </div>

              <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400 mb-4">
                  <Compass className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-base font-bold text-slate-50">Our Vision</h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed">
                  Bridge the gap between campus theory and industry engineering by connecting learners
                  with real projects and mentor code reviews.
                </p>
              </div>

              {/* Amber-gold highlight card matching reference */}
              <div className="rounded-2xl border border-amber-500/40 bg-gradient-to-br from-amber-500/15 via-[#171612] to-[#12151C] p-6 shadow-soft">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400 mb-4">
                  <Globe2 className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-base font-bold text-amber-200">Regional &amp; Global Reach</h3>
                <p className="mt-2 text-xs sm:text-sm text-amber-100/80 leading-relaxed">
                  Headquartered in Hazaribag, Jharkhand (Near Vinoba Bhave University), serving
                  learners remotely across colleges nationwide.
                </p>
              </div>

              <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400 mb-4">
                  <BadgeCheck className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-base font-bold text-slate-50">Certified Provider</h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed">
                  Structured internship documentation, verifiable QR certificates, and transparent
                  institutional registration placeholders.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR WORKFORCE & DEVELOPMENT NETWORK */}
      <section aria-label="Our Workforce and Development Network" className="py-10 bg-[#0B0D11] border-y border-[#242936] overflow-hidden">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 mb-5 text-center">
          <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-100">
            Our Workforce &amp; Development Network
          </h2>
        </div>
        <div className="overflow-hidden">
          <div className="animate-marquee gap-4">
            {[...PARTNER_NETWORKS, ...PARTNER_NETWORKS].map((name, idx) => (
              <div
                key={`${name}-${idx}`}
                className="mx-2 flex items-center gap-2 rounded-xl border border-[#242936] bg-[#12151C] px-5 py-3 text-xs font-semibold text-slate-300 shadow-sm whitespace-nowrap"
              >
                <Building2 className="h-4 w-4 text-brand-400" />
                {name}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. QUICK ACTION BUTTONS: PLACEMENT DRIVE REGISTRATION + PROJECT SUBMISSION MEETING */}
      <ProjectMeetingSection />

      {/* 5. HONEST APPROVAL / CREDENTIAL BANNER */}
      <section aria-label="Training credentials and standards" className="py-8 bg-[#0B0D11]">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 text-center space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Structured Internship Training Standards
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-brand-400">
            Verified Registration &amp; Quality Tracks
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-3xl mx-auto">
            Enroll directly with zero complicated steps — complete your lessons, submit your
            project, and receive your QR-verified certificate. ({BRAND_CONFIG.accreditation.companyRegistrationId})
          </p>
        </div>
      </section>

      {/* 6. FEATURED INTERNSHIPS GRID WITH PAGINATION */}
      <FeaturedInternshipsGrid courses={featuredCourses} />

      {/* 7. ACCREDITATION & TRUST BADGE CAROUSEL */}
      <section className="py-12 bg-[#0B0D11] border-y border-[#242936]">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ACCREDITATION_SLIDES.map((badge) => (
              <div
                key={badge.title}
                className="flex items-start gap-3 rounded-2xl border border-[#242936] bg-[#12151C] p-5 shadow-soft"
              >
                <BadgeCheck className="h-5 w-5 text-brand-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-heading text-sm font-bold text-slate-50">{badge.title}</h3>
                  <p className="text-xs text-slate-400 mt-1">{badge.caption}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. RESOURCE ECOSYSTEM MARQUEE BANNER (DB-DRIVEN) */}
      <section className="py-14 bg-[#0B0D11]">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-8">
          <div className="rounded-3xl border border-sky-500/30 bg-gradient-to-r from-[#0F1E3A] via-[#121829] to-[#171933] p-6 sm:p-10 shadow-card overflow-hidden">
            <div className="text-center mb-8">
              <span className="font-heading text-xl sm:text-2xl font-extrabold uppercase tracking-wider bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">
                Resource Ecosystem
              </span>
            </div>

            <div className="overflow-hidden">
              <div className="animate-marquee gap-5">
                {[...ecosystemItems, ...ecosystemItems].map((item, idx) => (
                  <div
                    key={`${item.label}-${idx}`}
                    className="mx-2 min-w-[220px] rounded-2xl border border-[#283247] bg-[#12151C] p-6 text-center shadow-soft"
                  >
                    <p className="font-heading text-3xl font-extrabold text-sky-400">
                      <AnimatedCounter value={item.value} suffix={item.suffix} />
                    </p>
                    <p className="mt-2 text-xs font-semibold text-slate-300">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 9. LIVE COUNT STATS (DB-DRIVEN with green LIVE COUNT pills) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-7 text-center shadow-card">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Count
              </span>
              <p className="font-heading text-4xl sm:text-5xl font-extrabold text-slate-50 mt-3">
                <AnimatedCounter value={metrics.stats.totalInterns} />
              </p>
              <p className="text-xs font-bold uppercase tracking-widest text-sky-400 mt-2">
                Total Interns
              </p>
            </div>

            <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-7 text-center shadow-card">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Count
              </span>
              <p className="font-heading text-4xl sm:text-5xl font-extrabold text-slate-50 mt-3">
                <AnimatedCounter value={metrics.stats.certificatesIssued} />
              </p>
              <p className="text-xs font-bold uppercase tracking-widest text-sky-400 mt-2">
                Certifications Issued
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 10. INTERNSHIP BENEFITS (3x2 grid + full-width amber guarantee card) */}
      <section className="py-14 bg-[#0B0D11]">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10">
          <div className="rounded-3xl border border-[#242936] bg-gradient-to-b from-[#17162A]/80 to-[#12151C] p-6 sm:p-10 shadow-card space-y-6">
            <div className="text-center">
              <h2 className="font-heading text-xl sm:text-2xl font-extrabold uppercase tracking-wide text-violet-300">
                {BRAND_CONFIG.name} Internship Benefits
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {BENEFITS.map((b) => (
                <div
                  key={b.title}
                  className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400 mb-4">
                    <b.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-heading text-base font-bold text-slate-50">{b.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed">{b.desc}</p>
                </div>
              ))}
            </div>

            {/* Full-width amber Satisfaction & Refund Guarantee card */}
            <div className="rounded-2xl border border-amber-500/40 bg-gradient-to-r from-amber-500/15 via-[#19160E] to-[#12151C] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400 shrink-0">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold text-amber-200">
                    100% Satisfaction &amp; Refund Guarantee
                  </h3>
                  <p className="text-xs sm:text-sm text-amber-100/80 mt-1">
                    If you aren&apos;t satisfied with the program quality, we offer a transparent
                    One Click Refund policy with live status tracking.
                  </p>
                </div>
              </div>
              <Link
                href="/refund"
                className="shrink-0 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors"
              >
                Refund Portal →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 11. INLINE SIGN-IN CARD */}
      <section className="py-10 bg-[#0B0D11]">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10">
          <InlineSignInCard />
        </div>
      </section>

      {/* 12. COMPLETION CERTIFICATES (Side-by-side sample previews + gradient Demo Certificates & Free Kit buttons) */}
      <section className="py-16 bg-[#0B0D11] border-y border-[#242936]">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-50">
              Completion Certificates
            </h2>
            <p className="text-sm text-slate-400">
              Tamper-evident internship and training credentials with unique verification IDs &amp; QR codes.
            </p>
          </div>

          {/* 2 Side-by-Side Certificate Preview Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[
              {
                title: "Internship Completion Certificate",
                student: "Ananya Verma",
                course: "Full Stack TypeScript SaaS Internship",
                code: "CERT-2026-DEMO01",
                badge: "INTERNSHIP SAMPLE",
              },
              {
                title: "Training & Capstone Evaluation Certificate",
                student: "Rohan Mehta (Sample)",
                course: "Generative AI, RAG & LLM App Engineering",
                code: "CERT-2026-DEMO02",
                badge: "TRAINING SAMPLE",
              },
            ].map((sample) => (
              <div
                key={sample.code}
                className="rounded-2xl border-2 border-brand-500/60 bg-gradient-to-br from-[#12151C] to-[#0F172A] p-6 sm:p-8 shadow-card"
              >
                <div className="flex items-center justify-between border-b border-brand-500/20 pb-4">
                  <div>
                    <p className="font-heading text-xs font-bold uppercase tracking-widest text-brand-400">
                      {BRAND_CONFIG.name}
                    </p>
                    <p className="text-base sm:text-lg font-heading font-extrabold text-slate-50 mt-0.5">
                      {sample.title}
                    </p>
                  </div>
                  <span className="rounded-lg bg-brand-500/20 px-2.5 py-1 text-[10px] font-bold text-brand-300">
                    {sample.badge}
                  </span>
                </div>
                <div className="py-5 space-y-1.5">
                  <p className="text-xs text-slate-400">This certifies that</p>
                  <p className="font-heading text-2xl font-bold text-brand-400">{sample.student}</p>
                  <p className="text-xs text-slate-400">
                    successfully completed practical training &amp; project evaluation in{" "}
                    <span className="font-semibold text-slate-50">{sample.course}</span>
                  </p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-brand-500/20 text-xs text-slate-400">
                  <span className="font-mono">ID: {sample.code}</span>
                  <Link
                    href={`/verify-certificate?code=${sample.code}`}
                    className="font-semibold text-brand-400 hover:underline"
                  >
                    Verify Online →
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link
              href="/verify-certificate"
              className="inline-flex items-center gap-2 text-xs font-semibold text-brand-400 hover:underline"
            >
              <QrCode className="h-4 w-4" /> Verify Any Certificate Online
            </Link>
          </div>

          {/* Gradient CTA pair matching reference */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/demo-certificates"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-7 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-card hover:opacity-95 transition-opacity"
            >
              <Award className="h-4 w-4" /> Demo Certificates
            </Link>
            <Link
              href="/free-internship-kit"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-600 to-cyan-500 px-7 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-card hover:opacity-95 transition-opacity"
            >
              <Box className="h-4 w-4" /> Free Internship Kit
            </Link>
          </div>
        </div>
      </section>

      {/* 13. STUDENT HELPLINE (24/7) + 14. AUTHORIZED TRAINING PARTNER */}
      <section className="py-14 bg-[#0B0D11]">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-10">
          {/* Student Helpline Card */}
          <div className="max-w-2xl mx-auto rounded-3xl border border-emerald-500/30 bg-[#12151C] p-8 text-center shadow-card space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              System Online
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-50">
              Student Helpline (24/7)
            </h2>
            <p className="text-sm text-slate-400">
              Instant WhatsApp assistance for syllabus selection, college NOC letters, and technical support.
            </p>
            <div className="pt-2">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full bg-emerald-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg hover:bg-emerald-500 transition-colors"
              >
                <MessageCircle className="h-5 w-5" /> {BRAND_CONFIG.supportPhone}
              </a>
            </div>
          </div>

          {/* Authorized Training Partner / Accreditation 2x2 Card */}
          <div className="rounded-3xl border border-[#242936] bg-[#12151C] p-6 sm:p-10 shadow-card space-y-6">
            <div className="text-center space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                ✓ Registration &amp; Verification
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-50">
                Authorized Training Partner Credentials
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  icon: ShieldCheck,
                  label: "Company Registration / NCS ID",
                  value: BRAND_CONFIG.accreditation.companyRegistrationId,
                  pill: "✓ GOVT. REG PLACEHOLDER",
                },
                {
                  icon: FileCheck2,
                  label: "Institutional Approval ID",
                  value: BRAND_CONFIG.accreditation.approvalId,
                  pill: "✓ APPROVAL PLACEHOLDER",
                },
                {
                  icon: Award,
                  label: "ISO Certificate No.",
                  value: BRAND_CONFIG.accreditation.isoNumber,
                  pill: "✓ QUALITY STANDARD",
                },
                {
                  icon: BookOpen,
                  label: "Education Partner",
                  value: BRAND_CONFIG.accreditation.educationPartner,
                  pill: "EDU PARTNER",
                },
              ].map((cred) => (
                <div
                  key={cred.label}
                  className="rounded-2xl border border-[#242936] bg-[#161922] p-5 flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400 shrink-0">
                      <cred.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">{cred.label}</p>
                      <p className="font-heading text-sm font-bold text-slate-100 mt-0.5">
                        {cred.value}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-400">
                    {cred.pill}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 15. REFER & EARN AMBER BANNER */}
          <Link
            href="/refer-and-earn"
            className="group rounded-3xl bg-gradient-to-r from-amber-600 via-orange-600 to-amber-500 p-6 sm:p-8 text-white shadow-card flex items-center justify-between gap-6 hover:brightness-105 transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 shrink-0">
                <Gift className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-heading text-xl sm:text-2xl font-extrabold">
                  Refer &amp; Earn {formatINR(metrics.referralRewardInr)}
                </h2>
                <p className="text-xs sm:text-sm text-amber-50 mt-0.5">
                  Get rewarded instantly after every successful internship enrollment!
                </p>
              </div>
            </div>
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-orange-600 shrink-0 group-hover:translate-x-1 transition-transform">
              <ChevronRight className="h-5 w-5" />
            </span>
          </Link>
        </div>
      </section>

      {/* 16. HOW IT WORKS + TESTIMONIALS + FAQ + BLOG */}
      <section className="py-14 bg-[#0B0D11] border-t border-[#242936]">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10">
          <div className="text-center mb-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-400">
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
                <span className="font-heading text-2xl font-extrabold text-brand-400">
                  {item.step}
                </span>
                <h3 className="font-heading text-lg font-bold text-slate-50 mt-2">{item.title}</h3>
                <p className="text-sm text-slate-400 mt-1.5">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#0B0D11]">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10">
          <div className="text-center mb-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-400">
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
                className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-3">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#1E2330]">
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

      <section className="py-14 bg-[#0B0D11] border-y border-[#242936]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-400">
              Common Questions
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
              Frequently Asked Questions
            </h2>
          </div>
          <FaqAccordion />
        </div>
      </section>

      <section className="py-14 bg-[#0B0D11]">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-400">
                Career Resources
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
                Latest from Our Blog
              </h2>
            </div>
            <Link href="/blog" className="text-xs font-semibold text-brand-400 hover:underline">
              View all articles →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogs.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft hover:shadow-card hover:border-brand-500/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                    <span className="rounded-full bg-brand-500/15 px-2.5 py-1 font-semibold text-brand-400">
                      {post.category}
                    </span>
                    <span>{post.readTimeMinutes} min read</span>
                  </div>
                  <h3 className="font-heading text-base font-bold text-slate-50 group-hover:text-brand-400">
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
