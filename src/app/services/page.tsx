import React from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Briefcase,
  Code2,
  FileText,
  Headphones,
  Layers,
  Users,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";

export const metadata = {
  title: "Services",
  description: `Explore training, mentored online internships, college workshops, placement preparation, and technical certification services at ${BRAND_CONFIG.name}.`,
};

const SERVICES = [
  {
    icon: Code2,
    title: "Online Mentored Internships (1, 2 & 3 Months)",
    desc: "Structured technical internships across 16+ domains with real capstone projects, mentor reviews, and QR-verified completion certificates.",
    cta: { label: "Browse Internships", href: "/internships" },
  },
  {
    icon: Users,
    title: "1-on-1 Project Guidance & Code Reviews",
    desc: "Book Project Submission Meetings with industry engineers to review architecture, Git history, testing, and live deployments.",
    cta: { label: "Schedule Review", href: "/placements" },
  },
  {
    icon: Briefcase,
    title: "Placement Readiness & Hiring Drives",
    desc: "Campus and off-campus placement drives, ATS resume clinics, DSA roadmaps, and mock technical/HR interviews.",
    cta: { label: "Placement Portal", href: "/placements" },
  },
  {
    icon: FileText,
    title: "College Documentation & Academic Letters",
    desc: "Official offer letters, training attendance summaries, and verifiable certificates formatted for university credit.",
    cta: { label: "Verify Credentials", href: "/verify-certificate" },
  },
  {
    icon: Layers,
    title: "Campus Workshops & Hackathons",
    desc: "Co-hosted technical bootcamps, 24–48 hour hackathons, and skill sprints tailored for university clubs and T&P cells.",
    cta: { label: "Register Hackathon", href: "/placements#hackathon" },
  },
  {
    icon: BookOpen,
    title: "Placement Material & Career Toolkits",
    desc: "Curated DSA sheets, core CS subject notes, system design primers, and resume templates in one digital bundle.",
    cta: { label: "View Bundle", href: "/placement-material" },
  },
];

export default function ServicesPage() {
  return (
    <div className="py-14 bg-[#0B0D11]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            What We Offer
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-50 mt-1">
            Practical Training, Internships &amp; Career Services
          </h1>
          <p className="mt-3 text-base text-slate-400 leading-relaxed">
            Every program at {BRAND_CONFIG.name} is designed to take students from foundational
            concepts to deployed projects and placement readiness.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((s) => (
            <div
              key={s.title}
              className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft flex flex-col justify-between"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-600 mb-4">
                  <s.icon className="h-5 w-5" />
                </div>
                <h2 className="font-heading text-lg font-bold text-slate-50">{s.title}</h2>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
              <Link
                href={s.cta.href}
                className="mt-6 inline-flex items-center text-xs font-semibold text-brand-600 hover:underline"
              >
                {s.cta.label} →
              </Link>
            </div>
          ))}
        </div>

        <div className="rounded-3xl bg-brand-700 text-white p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#12151C]/15 shrink-0">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-heading text-xl font-bold">
                Looking for Institutional or Bulk College Cohorts?
              </h2>
              <p className="text-sm text-brand-100 mt-1">
                Partner with our academic desk for department-wide summer/winter internships.
              </p>
            </div>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-400 hover:bg-brand-500/15 shrink-0"
          >
            <Headphones className="h-4 w-4" /> Talk to Academic Desk
          </Link>
        </div>
      </div>
    </div>
  );
}
