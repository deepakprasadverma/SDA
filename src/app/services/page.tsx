import React from "react";
import Link from "next/link";
import {
  BarChart3,
  Bot,
  CheckCircle2,
  Cloud,
  Code2,
  GraduationCap,
  Palette,
  Shield,
  Smartphone,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { SITE_CONFIG } from "@/config/site";
import { absoluteUrl, buildBreadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { ServicesQuoteForm } from "@/components/ServicesQuoteForm";

export const metadata = {
  title: "Digital Services & IT Architecture",
  description: `Web development, mobile apps, cloud DevOps, AI automation, cyber security, and UI/UX design services by ${BRAND_CONFIG.name} in Hazaribag, Jharkhand.`,
  alternates: { canonical: absoluteUrl("/services") },
};

const DIGITAL_SERVICES = [
  {
    icon: Code2,
    title: "Website & Web Portal Development",
    desc: "Responsive Next.js websites, SaaS dashboards, student/admin portals, e-commerce, and PostgreSQL APIs.",
    deliverables: ["Mobile-first UI", "SEO & Fast Edge Hosting", "Admin CMS & Auth"],
  },
  {
    icon: Smartphone,
    title: "Mobile App Development",
    desc: "Cross-platform Flutter and React Native apps plus native Android/Kotlin builds ready for Play Store.",
    deliverables: ["Android & iOS builds", "Push Notifications", "Payment & API Sync"],
  },
  {
    icon: Cloud,
    title: "Cloud Integration & DevOps",
    desc: "Vercel, AWS, Docker, CI/CD automation, database pooling, and zero-downtime deployment pipelines.",
    deliverables: ["High Availability", "SSL & Security Hardening", "Database Optimization"],
  },
  {
    icon: Bot,
    title: "AI & Workflow Automation",
    desc: "LLM-powered support assistants, automated PDF/invoice pipelines, and business workflow tools.",
    deliverables: ["Custom AI Agents", "Document Parsing", "WhatsApp & Email Sync"],
  },
  {
    icon: Shield,
    title: "Cyber Security & Audits",
    desc: "OWASP hardening, role-based access reviews, rate limiting, and application security testing.",
    deliverables: ["Vulnerability Review", "Auth & Session Hardening", "Compliance Checklist"],
  },
  {
    icon: Palette,
    title: "UI/UX & Brand Systems",
    desc: "Clean Figma prototypes, design systems, and responsive component libraries built for speed.",
    deliverables: ["Figma Wireframes", "Component Systems", "Accessibility Ready"],
  },
];

export default function ServicesPage() {
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Software Development, Web Portals, Mobile Apps, Cloud DevOps & AI Automation",
    provider: {
      "@type": "LocalBusiness",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.siteUrl,
      telephone: SITE_CONFIG.supportPhone,
      email: SITE_CONFIG.supportEmail,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Hazaribag",
        addressRegion: "Jharkhand",
        postalCode: "825301",
        addressCountry: "IN",
      },
    },
    areaServed: ["Hazaribagh", "Jharkhand", "India"],
    url: absoluteUrl("/services"),
  };

  return (
    <div className="py-12 bg-[#F8FAFC]">
      <JsonLd
        data={[
          serviceSchema,
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
          ]),
        ]}
      />
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-600">
              Digital Services • {BRAND_CONFIG.name}
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900">
              Custom Digital Services for Startups, Businesses &amp; Institutions
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Headquartered Near Vinoba Bhave University, Hazaribag, Jharkhand — we design and
              ship fast websites, mobile apps, cloud systems, and AI tools.
            </p>
          </div>
          <Link
            href="/internships"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-xs font-semibold text-white hover:bg-brand-700 shrink-0 self-start"
          >
            <GraduationCap className="h-4 w-4" /> Looking for Student Internships? →
          </Link>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {DIGITAL_SERVICES.map((s) => (
            <div
              key={s.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-4 hover:border-sky-500/40 transition-colors"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading text-lg font-bold text-slate-900">{s.title}</h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
              <ul className="space-y-1.5 pt-2 border-t border-slate-200 text-xs text-slate-700">
                {s.deliverables.map((d) => (
                  <li key={d} className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Service Quote Form + Analytics/Campus Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <ServicesQuoteForm />
          </div>
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-600">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h2 className="font-heading text-xl font-bold text-slate-900">
              Campus Workshops &amp; Institutional MoUs
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              We also partner with colleges and university departments for practical hackathons,
              summer/winter internship cohorts, and placement readiness bootcamps.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/internships"
                className="rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-700"
              >
                Explore Free Internships
              </Link>
              <Link
                href="/placements"
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-blue-50"
              >
                Placement Drives
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
