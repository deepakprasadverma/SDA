import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { BrandLogo } from "@/components/BrandLogo";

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
    <footer className="bg-[#F8F7FC] text-slate-600 border-t border-slate-200">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left 6 cols: Brand + 3 Offices + Official Registration IDs */}
          <div className="lg:col-span-6 space-y-5">
            <Link href="/" className="inline-flex items-center">
              <BrandLogo />
            </Link>

            <div className="space-y-3">
              {BRAND_CONFIG.offices.map((office) => (
                <div
                  key={office.label}
                  className="text-xs space-y-0.5 border-l-2 border-brand-600 pl-3"
                >
                  <p className="font-semibold text-slate-900">
                    {office.label}: <span className="text-brand-600">{office.city}</span>
                  </p>
                  <p className="flex items-start gap-1.5 text-slate-600">
                    <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-brand-600" />
                    <span>
                      {office.addressLine1}, {office.addressLine2}
                    </span>
                  </p>
                  <p className="flex flex-wrap items-center gap-3 text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3 w-3 text-brand-600" />
                      {office.phone}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3 w-3 text-brand-600" />
                      {office.email}
                    </span>
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-purple-200 bg-white p-3.5 text-xs space-y-1 shadow-xs">
              <div className="flex items-center gap-1.5 font-semibold text-brand-700">
                <ShieldCheck className="h-4 w-4" />
                Registration &amp; Compliance IDs
              </div>
              <p className="text-slate-600">{BRAND_CONFIG.accreditation.companyRegistrationId}</p>
              <p className="text-slate-600">{BRAND_CONFIG.accreditation.isoNumber}</p>
              <p className="text-slate-600">{BRAND_CONFIG.accreditation.approvalId}</p>
            </div>
          </div>

          {/* Right 6 cols: Quick Links & Pages */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div>
              <h3 className="font-heading text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">
                Quick Links
              </h3>
              <ul className="space-y-2.5 text-sm">
                {QUICK_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-slate-600 hover:text-brand-700 transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-heading text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">
                Pages
              </h3>
              <ul className="space-y-2.5 text-sm">
                {PAGES_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-slate-600 hover:text-brand-700 transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap gap-2">
            {BRAND_CONFIG.socials.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-brand-500 hover:text-brand-700 transition-colors"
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
