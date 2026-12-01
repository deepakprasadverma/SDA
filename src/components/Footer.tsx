import React from "react";
import Link from "next/link";
import { GraduationCap, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";

const FOOTER_PROGRAM_LINKS = [
  { label: "Refer & Earn", href: "/refer-and-earn" },
  { label: "Free Internship Kit", href: "/free-internship-kit" },
  { label: "Demo Certificates", href: "/demo-certificates" },
  { label: "Verify Certificate", href: "/verify-certificate" },
  { label: "Hackathon", href: "/placements#hackathon" },
  { label: "Placements", href: "/placements" },
  { label: "Placement Material", href: "/placement-material" },
];

const FOOTER_COMPANY_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Careers", href: "/placements#careers" },
  { label: "One Click Refund", href: "/refund" },
  { label: "Contact Us", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Refund Policy", href: "/refund-policy" },
  { label: "Terms & Conditions", href: "/terms" },
];

export function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {/* Top brand + accreditations + links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="font-heading text-lg font-bold">{BRAND_CONFIG.name}</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Practical online internships, project-first technical training, and placement
              readiness programs built for ambitious college learners.
            </p>
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-brand-400">
                <ShieldCheck className="h-4 w-4" />
                Registration &amp; Compliance IDs
              </div>
              <p className="text-slate-400">{BRAND_CONFIG.accreditation.companyRegistrationId}</p>
              <p className="text-slate-400">{BRAND_CONFIG.accreditation.isoNumber}</p>
              <p className="text-slate-400">{BRAND_CONFIG.accreditation.approvalId}</p>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {BRAND_CONFIG.socials.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-brand-500 hover:text-white transition-colors"
                >
                  {s.name}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Programs &amp; Resources
            </h3>
            <ul className="space-y-2.5 text-sm">
              {FOOTER_PROGRAM_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Company &amp; Policies
            </h3>
            <ul className="space-y-2.5 text-sm">
              {FOOTER_COMPANY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 3 Office Locations */}
          <div>
            <h3 className="font-heading text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Our Offices
            </h3>
            <div className="space-y-4">
              {BRAND_CONFIG.offices.map((office) => (
                <div key={office.label} className="text-xs space-y-1 border-l-2 border-brand-600 pl-3">
                  <p className="font-semibold text-white">{office.label}</p>
                  <p className="flex items-start gap-1 text-slate-400">
                    <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-brand-400" />
                    <span>
                      {office.addressLine1}, {office.addressLine2}
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5 text-slate-400">
                    <Phone className="h-3 w-3 text-brand-400" />
                    {office.phone}
                  </p>
                  <p className="flex items-center gap-1.5 text-slate-400">
                    <Mail className="h-3 w-3 text-brand-400" />
                    {office.email}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {BRAND_CONFIG.name}. All rights reserved.
          </p>
          <p>
            Built for transparent, verifiable student skill development. GSTIN:{" "}
            {BRAND_CONFIG.companyGstin}
          </p>
        </div>
      </div>
    </footer>
  );
}
