import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bot,
  Briefcase,
  CheckCircle2,
  Clock,
  Cloud,
  Code2,
  ExternalLink,
  FileDown,
  FileText,
  FolderGit2,
  GraduationCap,
  Layers,
  MessageCircle,
  QrCode,
  Rocket,
  ShieldCheck,
  Smartphone,
  Star,
  Users,
  Video,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SITE_CONFIG, getWhatsAppUrl } from "@/config/site";
import { getLiveMetrics } from "@/lib/metrics";
import { buildFaqSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { FeaturedInternshipsGrid } from "@/components/home/FeaturedInternshipsGrid";
import { InlineSignInCard } from "@/components/home/InlineSignInCard";
import { FaqAccordion } from "@/components/home/FaqAccordion";

export const revalidate = 60;

const WHY_CHOOSE_US = [
  {
    icon: Rocket,
    tone: "blue",
    title: "Sequential Task Unlock Flow",
    desc: "Start your free trial to unlock your Offer Letter, then progress step-by-step from Task 1 to Task 4.",
  },
  {
    icon: Video,
    tone: "emerald",
    title: "Domain Roadmap Video Guides",
    desc: "Every internship and task includes domain roadmap tutorials and hands-on walkthrough videos.",
  },
  {
    icon: Users,
    tone: "orange",
    title: "1-on-1 Mentor Code Reviews",
    desc: "Submit GitHub repositories and get structured review feedback before unlocking your next milestone.",
  },
  {
    icon: QrCode,
    tone: "blue",
    title: "QR-Verified Certificates & LOR",
    desc: "Download instant PDFs backed by a public verification portal trusted by colleges and recruiters.",
  },
  {
    icon: FolderGit2,
    tone: "emerald",
    title: "Real Production Capstone Builds",
    desc: "Build portfolio-worthy apps, pipelines, or hardware designs instead of passive theory quizzes.",
  },
  {
    icon: Clock,
    tone: "orange",
    title: "Limited Trial + 7-Day Guarantee",
    desc: "Access programs free during the limited trial period, backed by 100% money back within 7 days.",
  },
];

const SHOWCASE_GALLERY = [
  {
    img: "/images/showcase/workshop-mentorship.jpg",
    badge: "Live Mentorship",
    title: "Interactive Workshops & Reviews",
    desc: "Guided architecture walkthroughs and milestone reviews designed around real engineering habits.",
  },
  {
    img: "/images/showcase/capstone-project.jpg",
    badge: "Hands-On Labs",
    title: "Real Projects & Portfolio Repos",
    desc: "Ship full-stack web apps, ML models, dashboards, and cloud deployments you can demo live.",
  },
  {
    img: "/images/showcase/certificate-success.jpg",
    badge: "College Valid",
    title: "Offer Letter, LOR & QR Certificate",
    desc: "Receive official internship documentation accepted for college academic credit and placements.",
  },
];

const DIGITAL_SERVICES = [
  {
    icon: Code2,
    tone: "blue",
    title: "Web & Full Stack Platforms",
    desc: "High-speed Next.js web applications, SaaS portals, and scalable PostgreSQL APIs.",
  },
  {
    icon: Smartphone,
    tone: "emerald",
    title: "Mobile App Development",
    desc: "Clean Android, iOS, Flutter, and React Native apps engineered for smooth mobile UX.",
  },
  {
    icon: Cloud,
    tone: "orange",
    title: "Cloud, DevOps & Hosting",
    desc: "Automated CI/CD pipelines, Vercel/AWS deployments, and hardened production infrastructure.",
  },
  {
    icon: Bot,
    tone: "blue",
    title: "AI & Workflow Automation",
    desc: "Custom RAG assistants, smart support tools, analytics dashboards, and business automation.",
  },
];

const BASE_ECOSYSTEM_ITEMS = [
  "Next.js & React Architecture",
  "Python & Applied AI Labs",
  "GitHub Version Control Workflow",
  "AWS & Docker Cloud Stack",
];

const STUDENT_AVATARS = [
  "/images/showcase/student-1.jpg",
  "/images/showcase/student-2.jpg",
  "/images/showcase/student-3.jpg",
];

async function getHomepageData() {
  try {
    const [featuredCourses, categories, metrics, testimonials, instructors] = await Promise.all([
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
      prisma.testimonial.findMany({
        where: { isApproved: true, isFeatured: true },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
      prisma.instructor.findMany({
        orderBy: { experienceYears: "desc" },
        take: 6,
        select: {
          id: true,
          name: true,
          slug: true,
          title: true,
          expertise: true,
          experienceYears: true,
          linkedinUrl: true,
          rating: true,
          totalStudents: true,
          _count: { select: { courses: true } },
        },
      }),
    ]);

    return {
      featuredCourses,
      categories,
      metrics,
      testimonials,
      instructors,
    };
  } catch {
    return {
      featuredCourses: [],
      categories: [],
      metrics: {
        ecosystem: { instructors: 0, materialGb: 0, courses: 0, libraries: 0 },
        stats: { totalInterns: 0, certificatesIssued: 0, totalReviews: 0, averageRating: null },
        referralRewardInr: SITE_CONFIG.defaultReferralRewardInr,
      },
      testimonials: [],
      instructors: [],
    };
  }
}

export default async function HomePage() {
  const { featuredCourses, categories, metrics, testimonials, instructors } =
    await getHomepageData();

  const partnerStrip = SITE_CONFIG.compliance.isoNumber
    ? [...BASE_ECOSYSTEM_ITEMS, `ISO ${SITE_CONFIG.compliance.isoNumber}`]
    : [...BASE_ECOSYSTEM_ITEMS, "TypeScript & PostgreSQL Stack"];

  return (
    <div className="bg-[#F8FAFC] text-[#475569]">
      <JsonLd data={buildFaqSchema()} />
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-white via-[#F6F9FF] to-[#EEF4FF] py-16 sm:py-24 border-b border-slate-200/80">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-6 animate-fade-in-up">
            <h1 className="font-heading text-4xl sm:text-5xl xl:text-[54px] font-extrabold tracking-tight text-[#0F172A] leading-[1.12]">
              Launch Your Tech Career with{" "}
              <span className="text-[#2563EB]">Real-World Internships</span>
            </h1>

            <p className="text-base sm:text-lg text-[#475569] max-w-xl leading-relaxed">
              Free during our limited trial across 16+ domains. Complete sequential tasks with
              roadmap videos and mentor feedback, backed by a 100% money-back guarantee within 7 days.
            </p>

            {/* Primary CTA Royal Blue (#2563EB) + Digital Services CTA */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/internships"
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-7 py-3.5 min-h-[48px] text-sm font-semibold text-white shadow-md hover:bg-[#1D4ED8] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
              >
                <GraduationCap className="h-4 w-4" />
                Start Free Trial
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/services"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 min-h-[48px] text-sm font-semibold text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB] hover:-translate-y-0.5 transition-all duration-200 shadow-xs"
              >
                <Layers className="h-4 w-4 text-[#10B981]" />
                Digital Services
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-medium text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#10B981]" /> {SITE_CONFIG.trial.badgeText}
                {SITE_CONFIG.trial.endDate ? ` (ends ${SITE_CONFIG.trial.endDate})` : ""}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#10B981]" /> {SITE_CONFIG.trial.refundPolicySummary}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#10B981]" /> Instant Offer Letter PDF
              </span>
            </div>
          </div>

          {/* Right Hero Real Photo Card */}
          <div className="lg:col-span-6 animate-fade-in-up">
            <div className="relative rounded-3xl border border-blue-100 bg-white p-3 shadow-card">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-slate-100">
                <img
                  src="/images/showcase/hero-students.jpg"
                  alt="Students collaborating on engineering projects and online internships"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 px-1 pb-1">
                <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-[#F8FAFC] p-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#10B981] shrink-0">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#0F172A]">Instant Offer Letter</p>
                    <p className="text-[11px] text-[#475569]">Unlocks right after enrollment</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-[#F8FAFC] p-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#F97316] shrink-0">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#0F172A]">LOR &amp; QR Certificate</p>
                    <p className="text-[11px] text-[#475569]">Issued on task completion</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SOCIAL PROOF BAR BELOW HERO (100% Real DB Data) */}
      <section aria-label="Social Proof" className="bg-white border-b border-slate-200 py-5">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4 sm:gap-6 text-xs sm:text-sm font-medium text-[#0F172A]">
            <div className="flex items-center gap-2">
              {metrics.stats.averageRating !== null && metrics.stats.totalReviews > 0 ? (
                <>
                  <Star className="h-4 w-4 fill-[#F97316] text-[#F97316]" />
                  <span className="font-bold">{metrics.stats.averageRating}/5</span>
                  <span className="text-[#475569]">
                    ({metrics.stats.totalReviews} verified reviews)
                  </span>
                </>
              ) : (
                <span className="text-[#475569]">No reviews yet. Be the first to review</span>
              )}
            </div>

            <div className="h-4 w-px bg-slate-200 hidden sm:block" />

            <div>
              <span className="font-bold text-[#2563EB]">{metrics.stats.totalInterns}</span>{" "}
              <span className="text-[#475569]">
                {metrics.stats.totalInterns === 0 ? "enrolled so far" : "Students Enrolled"}
              </span>
            </div>

            <div className="h-4 w-px bg-slate-200 hidden sm:block" />

            <div>
              <span className="font-bold text-[#10B981]">{metrics.stats.certificatesIssued}</span>{" "}
              <span className="text-[#475569]">Certificates Issued</span>
            </div>

            <div className="h-4 w-px bg-slate-200 hidden sm:block" />

            <div>
              <span className="font-bold text-[#0F172A]">{metrics.ecosystem.instructors}</span>{" "}
              <span className="text-[#475569]">Industry Mentors</span>
            </div>

            <div className="h-4 w-px bg-slate-200 hidden lg:block" />

            <div className="inline-flex items-center gap-1.5 text-[#475569]">
              <ShieldCheck className="h-4 w-4 text-[#2563EB]" />
              <span>100% Money Back Within 7 Days</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PARTNER ECOSYSTEM STRIP */}
      <section className="bg-[#F8FAFC] py-8 border-b border-slate-200/80">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <p className="text-center text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400 mb-5">
            Academic Ecosystem &amp; Industry Engineering Stack
          </p>
          <div
            className={`grid grid-cols-2 sm:grid-cols-3 ${
              partnerStrip.length >= 6 ? "lg:grid-cols-6" : "lg:grid-cols-5"
            } gap-3`}
          >
            {partnerStrip.map((partner) => (
              <div
                key={partner}
                className="flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-3 text-center text-xs font-semibold text-[#475569] shadow-xs"
              >
                {partner}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHY CHOOSE US? */}
      <section className="py-16 sm:py-24 bg-[#F8FAFC]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-block rounded-full bg-[#EEF4FF] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Why Choose {SITE_CONFIG.name}
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#0F172A]">
              Built Like a Real Engineering Team
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">
              Skip passive theory. Gain structured hands-on experience from day one through verified
              milestones.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {WHY_CHOOSE_US.map((feat) => {
              const iconTone =
                feat.tone === "emerald"
                  ? "bg-emerald-50 text-[#10B981]"
                  : feat.tone === "orange"
                  ? "bg-orange-50 text-[#F97316]"
                  : "bg-[#EEF4FF] text-[#2563EB]";
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-slate-200 bg-white p-7 shadow-soft saas-card-hover space-y-4"
                >
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconTone}`}>
                    <feat.icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-heading text-lg font-bold text-[#0F172A]">{feat.title}</h3>
                  <p className="text-sm text-[#475569] leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. REAL PHOTOGRAPHY SHOWCASE */}
      <section className="py-16 sm:py-24 bg-white border-y border-slate-200">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-block rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#10B981]">
                Inside the Program
              </span>
              <h2 className="font-heading text-3xl font-bold text-[#0F172A]">
                Workshops, Live Projects &amp; Verified Credentials
              </h2>
            </div>
            <Link
              href="/demo-certificates"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline"
            >
              View Demo Certificates <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {SHOWCASE_GALLERY.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-[#F8FAFC] overflow-hidden shadow-soft saas-card-hover"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-slate-200">
                  <img
                    src={item.img}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                </div>
                <div className="p-6 space-y-2">
                  <span className="inline-block rounded-full bg-white border border-slate-200 px-3 py-0.5 text-[11px] font-bold text-[#2563EB]">
                    {item.badge}
                  </span>
                  <h3 className="font-heading text-lg font-bold text-[#0F172A]">{item.title}</h3>
                  <p className="text-sm text-[#475569] leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. QUICK DOMAIN PILLS */}
      <section aria-label="Quick Internship Domains" className="py-8 bg-[#F8FAFC] border-b border-slate-200">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-base font-bold text-[#0F172A]">
              Browse by Internship Domain ({categories.length} Categories)
            </h2>
            <Link href="/internships" className="text-xs font-semibold text-[#2563EB] hover:underline">
              View All Domains →
            </Link>
          </div>
          <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2.5 pb-1">
            <Link
              href="/internships"
              className="shrink-0 rounded-full bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
            >
              All Internships
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/internships?cat=${cat.slug}`}
                className="shrink-0 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-[#475569] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FEATURED TRIAL INTERNSHIPS GRID */}
      <FeaturedInternshipsGrid courses={featuredCourses} />

      {/* 8. STATISTICS BANNER (Shared Live DB Source) */}
      <section className="py-16 sm:py-20 bg-gradient-to-r from-[#1E3A8A] via-[#2563EB] to-[#1D4ED8] text-white">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white">
              Live Platform Statistics
            </h2>
            <p className="text-sm text-blue-100">
              Real-time database counters synchronized directly across enrollments, mentors,
              reviews, and issued credentials.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              { label: "Students Enrolled", value: metrics.stats.totalInterns, suffix: "" },
              { label: "Internship Programs", value: metrics.ecosystem.courses, suffix: "" },
              { label: "Industry Mentors", value: metrics.ecosystem.instructors, suffix: "" },
              { label: "Certificates Issued", value: metrics.stats.certificatesIssued, suffix: "" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-5 sm:p-6 text-center"
              >
                <p className="font-heading text-3xl sm:text-4xl font-extrabold text-white">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-xs font-medium text-blue-100 mt-1.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. MENTORS SECTION (Rendered Strictly From DB) */}
      <section className="py-16 sm:py-24 bg-white border-b border-slate-200">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <span className="inline-block rounded-full bg-[#EEF4FF] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Our Mentors
            </span>
            <h2 className="font-heading text-3xl font-bold text-[#0F172A]">
              Learn from Experienced Industry Practitioners
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">
              Every track is designed and reviewed by working engineering mentors.
            </p>
          </div>

          {instructors.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-10 text-center text-sm text-[#475569]">
              Mentor profiles are being updated and will appear here shortly.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {instructors.map((inst) => (
                <div
                  key={inst.id}
                  className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 shadow-soft saas-card-hover flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <Link href={`/instructors/${inst.slug}`} className="flex items-center gap-3.5 group">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2563EB] text-white font-heading text-base font-bold shrink-0">
                        {inst.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-heading text-base font-bold text-[#0F172A] group-hover:text-[#2563EB] truncate">
                          {inst.name}
                        </h3>
                        <p className="text-xs font-medium text-[#2563EB] truncate">{inst.title}</p>
                      </div>
                    </Link>
                    <div className="flex flex-wrap gap-1.5">
                      {inst.expertise.slice(0, 3).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#475569]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200 text-xs text-[#475569]">
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5 text-[#2563EB]" />
                      {inst.experienceYears}+ yrs exp
                    </span>
                    <div className="flex items-center gap-3">
                      {inst.linkedinUrl && (
                        <a
                          href={inst.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                        >
                          LinkedIn <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      <span>
                        {inst.totalStudents === 0
                          ? "0 enrolled so far"
                          : `${inst.totalStudents} enrolled`}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 10. REDESIGNED DIGITAL SERVICES SECTION */}
      <section className="py-16 sm:py-24 bg-[#F8FAFC]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-block rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#10B981]">
                Digital Engineering Services
              </span>
              <h2 className="font-heading text-3xl font-bold text-[#0F172A]">
                Custom Software, Apps, Cloud &amp; AI Solutions
              </h2>
              <p className="text-sm sm:text-base text-[#475569]">
                Partner with our Hazaribagh engineering desk to design, build, and scale reliable
                digital products.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 min-h-[44px] text-xs sm:text-sm font-semibold text-white hover:bg-[#1D4ED8] hover:-translate-y-0.5 transition-all shrink-0 shadow-sm"
            >
              Request Digital Service <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {DIGITAL_SERVICES.map((srv) => {
              const tone =
                srv.tone === "emerald"
                  ? "bg-emerald-50 text-[#10B981]"
                  : srv.tone === "orange"
                  ? "bg-orange-50 text-[#F97316]"
                  : "bg-[#EEF4FF] text-[#2563EB]";
              return (
                <div
                  key={srv.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft saas-card-hover flex flex-col justify-between h-full space-y-5"
                >
                  <div className="space-y-3 flex-1">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}>
                      <srv.icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-heading text-lg font-bold text-[#0F172A]">{srv.title}</h3>
                    <p className="text-sm text-[#475569] leading-relaxed">{srv.desc}</p>
                  </div>
                  <Link
                    href="/services"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    Get Quote <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 11. STUDENT TESTIMONIALS & SUCCESS STORIES (DB-Only + Clean Empty State) */}
      <section
        id="success-stories"
        className="py-16 sm:py-24 bg-white border-y border-slate-200 scroll-mt-20"
      >
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <span className="inline-block rounded-full bg-orange-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#F97316]">
              Success Stories
            </span>
            <h2 className="font-heading text-3xl font-bold text-[#0F172A]">
              Student Testimonials &amp; Reviews
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">
              Verified stories published by students who have completed our internship tracks.
            </p>
          </div>

          {testimonials.length === 0 ? (
            <div className="max-w-2xl mx-auto rounded-3xl border border-slate-200 bg-[#F8FAFC] p-8 sm:p-10 text-center space-y-4">
              <p className="font-heading text-lg font-bold text-[#0F172A]">
                Success stories coming soon
              </p>
              <p className="text-sm text-[#475569]">
                No approved student testimonials have been published yet. Start your free trial
                track today and be among the first to share your verified experience!
              </p>
              <Link
                href="/internships"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
              >
                Start Free Trial <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {testimonials.map((t, idx) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-7 shadow-soft saas-card-hover flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-1 text-[#F97316]">
                      {Array.from({ length: t.rating || 5 }).map((_, starIdx) => (
                        <Star key={starIdx} className="h-4 w-4 fill-[#F97316]" />
                      ))}
                    </div>
                    <p className="text-sm text-[#0F172A] leading-relaxed italic">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center gap-3.5 pt-4 border-t border-slate-200">
                    <img
                      src={t.avatarUrl || STUDENT_AVATARS[idx % STUDENT_AVATARS.length]}
                      alt={t.name}
                      className="h-12 w-12 rounded-full object-cover border-2 border-white shadow-xs shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-heading text-sm font-bold text-[#0F172A] truncate">
                        {t.name}
                      </p>
                      <p className="text-xs text-[#475569] truncate">
                        {t.role} • {t.collegeOrCompany}
                      </p>
                      {t.courseTitle && (
                        <span className="inline-block mt-1 rounded-full bg-[#EEF4FF] px-2 py-0.5 text-[10px] font-semibold text-[#2563EB] truncate max-w-full">
                          {t.courseTitle}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 12. QUICK TOOLS, INLINE SIGN-IN & FAQ */}
      <section id="faq" className="py-16 sm:py-24 bg-[#F8FAFC] scroll-mt-20">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              href="/verify-certificate"
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft saas-card-hover flex items-center gap-4"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF4FF] text-[#2563EB] shrink-0">
                <QrCode className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-heading text-base font-bold text-[#0F172A]">
                  Verify Certificate
                </h3>
                <p className="text-xs text-[#475569] mt-0.5">Instant public ID &amp; QR check</p>
              </div>
            </Link>

            <Link
              href="/free-internship-kit"
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft saas-card-hover flex items-center gap-4"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#F97316] shrink-0">
                <FileDown className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-heading text-base font-bold text-[#0F172A]">
                  Free Internship Kit
                </h3>
                <p className="text-xs text-[#475569] mt-0.5">Roadmaps, ATS resume &amp; checklist</p>
              </div>
            </Link>

            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-soft saas-card-hover flex items-center gap-4"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#10B981] shrink-0">
                <MessageCircle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-heading text-base font-bold text-[#0F172A]">
                  WhatsApp Support
                </h3>
                <p className="text-xs text-[#10B981] font-semibold mt-0.5">
                  {SITE_CONFIG.supportPhone}
                </p>
              </div>
            </a>
          </div>

          <InlineSignInCard />

          <div className="max-w-4xl mx-auto space-y-6">
            <div className="text-center space-y-2">
              <span className="inline-block rounded-full bg-[#EEF4FF] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Got Questions?
              </span>
              <h2 className="font-heading text-3xl font-bold text-[#0F172A]">
                Frequently Asked Questions
              </h2>
            </div>
            <FaqAccordion />
          </div>

          <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-soft flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#475569]">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#2563EB] shrink-0" />
              <span>
                {SITE_CONFIG.name} • HQ: Near Vinoba Bhave University, Hazaribagh, Jharkhand •{" "}
                {SITE_CONFIG.supportEmail}
              </span>
            </div>
            <div className="flex gap-4 shrink-0">
              <Link href="/demo-certificates" className="text-[#2563EB] hover:underline font-semibold">
                Demo Certificates
              </Link>
              <Link href="/placements" className="text-[#2563EB] hover:underline font-semibold">
                Placements
              </Link>
              <Link href="/about" className="text-[#2563EB] hover:underline font-semibold">
                About Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
