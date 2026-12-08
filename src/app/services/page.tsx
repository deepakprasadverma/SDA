import React from "react";
import Link from "next/link";
import {
  Award,
  BarChart3,
  BookOpen,
  Bot,
  Briefcase,
  Cloud,
  Code2,
  FileText,
  Headphones,
  Layers,
  Shield,
  Smartphone,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";

export const metadata = {
  title: "IT Services, Training & Consultancy",
  description: `Explore software development, cloud integration, AI automation, cyber security, and practical internship services at ${BRAND_CONFIG.name}.`,
};

const IT_SERVICES = [
  {
    icon: Code2,
    title: "Software & Full Stack Development",
    desc: "Custom web platforms, Next.js/MERN applications, APIs, and scalable PostgreSQL architectures.",
  },
  {
    icon: Cloud,
    title: "Cloud Integration & DevOps",
    desc: "Managed cloud deployments, CI/CD pipelines, Docker/Kubernetes automation, and high-availability hosting.",
  },
  {
    icon: Bot,
    title: "AI & Workflow Automation",
    desc: "Applied LLM integrations, intelligent document workflows, and predictive analytics tooling.",
  },
  {
    icon: Shield,
    title: "Cyber Security & Audits",
    desc: "OWASP hardening, authentication audits, role-based access control, and security testing.",
  },
  {
    icon: Smartphone,
    title: "Mobile App Development",
    desc: "Cross-platform Flutter, React Native, and native Kotlin consumer and enterprise apps.",
  },
  {
    icon: BarChart3,
    title: "Data Analytics & BI",
    desc: "Interactive KPI dashboards, SQL pipelines, and executive reporting systems.",
  },
];

const TRAINING_SERVICES = [
  {
    icon: Layers,
    title: "Online Mentored Internships (1, 2 & 3 Months)",
    desc: "Structured technical internships across 16+ domains with real capstone projects and QR-verified certificates.",
    cta: { label: "Browse Internships", href: "/internships" },
  },
  {
    icon: Briefcase,
    title: "Placement Readiness & Hiring Drives",
    desc: "Campus and off-campus placement drives, ATS resume clinics, DSA roadmaps, and mock interviews.",
    cta: { label: "Placement Portal", href: "/placements" },
  },
  {
    icon: FileText,
    title: "College Documentation & Academic Letters",
    desc: "Official offer letters, progress reports, and verifiable certificates formatted for university credit.",
    cta: { label: "Verify Credentials", href: "/verify-certificate" },
  },
  {
    icon: BookOpen,
    title: "Placement Material & Career Toolkits",
    desc: "Curated DSA sheets, core CS notes, system design primers, and resume templates in one bundle.",
    cta: { label: "View Bundle", href: "/placement-material" },
  },
];

export default function ServicesPage() {
  return (
    <div className="py-14 bg-[#0B0D11]">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-14">
        <div className="max-w-3xl space-y-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-400">
            IT Consultancy &amp; Technical Training
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-50">
            Engineering Services &amp; Student Career Programs
          </h1>
          <p className="text-base text-slate-400 leading-relaxed">
            Headquartered in Hazaribag, Jharkhand (Near Vinoba Bhave University),{" "}
            {BRAND_CONFIG.name} delivers both modern IT solutions and practical mentored
            internships.
          </p>
        </div>

        {/* IT & Consultancy Services */}
        <section className="space-y-6">
          <h2 className="font-heading text-2xl font-bold text-slate-50">
            IT &amp; Digital Architecture Services
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {IT_SERVICES.map((s) => (
              <div
                key={s.title}
                className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft hover:border-brand-500/40 transition-colors"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400 mb-4">
                  <s.icon className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-lg font-bold text-slate-50">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Training & Academic Services */}
        <section className="space-y-6">
          <h2 className="font-heading text-2xl font-bold text-slate-50">
            Internship &amp; Placement Services
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {TRAINING_SERVICES.map((s) => (
              <div
                key={s.title}
                className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft flex flex-col justify-between"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400 mb-4">
                    <s.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-heading text-lg font-bold text-slate-50">{s.title}</h3>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">{s.desc}</p>
                </div>
                <Link
                  href={s.cta.href}
                  className="mt-6 inline-flex items-center text-xs font-semibold text-brand-400 hover:underline"
                >
                  {s.cta.label} →
                </Link>
              </div>
            ))}
          </div>
        </section>

        <div className="rounded-3xl bg-brand-700 text-white p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 shrink-0">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-heading text-xl font-bold">
                Looking for Institutional Cohorts or Custom Software?
              </h2>
              <p className="text-sm text-brand-100 mt-1">
                Connect with our Hazaribag desk for university MoUs or IT architecture projects.
              </p>
            </div>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-700 hover:bg-brand-50 shrink-0"
          >
            <Headphones className="h-4 w-4" /> Talk to Our Team
          </Link>
        </div>
      </div>
    </div>
  );
}
