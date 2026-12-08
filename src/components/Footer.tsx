import React from "react";
import Link from "next/link";
import { GraduationCap, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";

const QUICK_LINKS = [
  { label: "Refer & Earn", href: "/refer-and-earn" },
  { label: "Free Internship Kit", href: "/free-internship-kit" },
  { label: "Demo Certificates", href: "/demo-certificates" },
  { label: "Hackathon", href: "/placements#hackathon" },
  { label: "Placements", href: "/placements" },
  { label: "Careers", href: "/placements#careers" },
  { label: "Refund Form", href: "/refund" },
];

const PAGES_LINKS = [
  { label: "Contact Us", href: "/contact" },
  { label: "About Us", href: "/about" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Refund Policy", href: "/refund-policy" },
  { label: "T & C", href: "/terms" },
  { label: "Placement Material", href: "/placement-material" },
  { label: "Admin Portal", href: "/admin" },
];

export function Footer() {
  return (
    <footer className="bg-[#07080B] text-slate-300 border-t border-[#242936]">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 py-14">
        {/* Two-half structure matching reference layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left 6 cols: Brand + 3 Offices + Official Registration IDs */}
          <div className="lg:col-span-6 space-y-5">
            <Link href="/" className="inline-flex items-center gap-2.5 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="font-heading text-lg font-bold">{BRAND_CONFIG.name}</span>
            </Link>

            <div className="space-y-3">
              {BRAND_CONFIG.offices.map((office) => (
                <div
                  key={office.label}
                  className="text-xs space-y-0.5 border-l-2 border-brand-600 pl-3"
                >
                  <p className="font-semibold text-white">
                    {office.label}: <span className="text-brand-400">{office.city}</span>
                  </p>
                  <p className="flex items-start gap-1.5 text-slate-400">
                    <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-brand-400" />
                    <span>
                      {office.addressLine1}, {office.addressLine2}
                    </span>
                  </p>
                  <p className="flex flex-wrap items-center gap-3 text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3 w-3 text-brand-400" />
                      {office.phone}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3 w-3 text-brand-400" />
                      {office.email}
                    </span>
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[#242936] bg-[#12151C] p-3.5 text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-brand-400">
                <ShieldCheck className="h-4 w-4" />
                Registration &amp; Compliance IDs
              </div>
              <p className="text-slate-400">{BRAND_CONFIG.accreditation.companyRegistrationId}</p>
              <p className="text-slate-400">{BRAND_CONFIG.accreditation.isoNumber}</p>
              <p className="text-slate-400">{BRAND_CONFIG.accreditation.approvalId}</p>
            </div>
          </div>

          {/* Right 6 cols: Quick Links & Pages */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div>
              <h3 className="font-heading text-sm font-semibold text-white uppercase tracking-wider mb-4">
                Quick Links
              </h3>
              <ul className="space-y-2.5 text-sm">
                {QUICK_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-slate-400 hover:text-white transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-heading text-sm font-semibold text-white uppercase tracking-wider mb-4">
                Pages
              </h3>
              <ul className="space-y-2.5 text-sm">
                {PAGES_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-slate-400 hover:text-white transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#242936] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex flex-wrap gap-2">
            {BRAND_CONFIG.socials.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-[#242936] bg-[#12151C] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-brand-500 hover:text-white transition-colors"
              >
                {s.name}
              </a>
            ))}
          </div>
          <p>
            © {new Date().getFullYear()} {BRAND_CONFIG.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
