import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { BrandLogo } from "@/components/BrandLogo";

const QUICK_LINKS = [
  { label: "Internships", href: "/internships" },
  { label: "Digital Services", href: "/services" },
  { label: "Careers & Openings", href: "/careers" },
  { label: "Success Stories", href: "/#success-stories" },
  { label: "FAQs", href: "/#faq" },
  { label: "Free Internship Kit", href: "/free-internship-kit" },
  { label: "Demo Certificates", href: "/demo-certificates" },
  { label: "Refer & Earn", href: "/refer-and-earn" },
];

const LEGAL_PAGES = [
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Refund Policy", href: "/refund-policy" },
  { label: "One Click Refund", href: "/refund" },
];

export function Footer() {
  const { compliance } = SITE_CONFIG;

  return (
    <footer className="bg-white text-[#475569] border-t border-slate-200">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-14 pb-24 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand + Offices + Compliance */}
          <div className="lg:col-span-6 space-y-5">
            <Link href="/" className="inline-flex items-center">
              <BrandLogo />
            </Link>
            <p className="text-sm text-[#475569] max-w-md leading-relaxed">
              Empowering students with practical, mentor-reviewed internships and delivering clean,
              scalable software and digital solutions from Hazaribagh, Jharkhand.
            </p>

            <div className="space-y-3">
              {SITE_CONFIG.offices.map((office) => (
                <div
                  key={office.label}
                  className="text-xs space-y-1 border-l-2 border-[#2563EB] pl-3.5"
                >
                  <p className="font-semibold text-[#0F172A]">
                    {office.label}: <span className="text-[#2563EB]">{office.city}</span>
                  </p>
                  <p className="flex items-start gap-1.5 text-[#475569]">
                    <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#2563EB]" />
                    <span>
                      {office.addressLine1}, {office.addressLine2}
                    </span>
                  </p>
                  <p className="flex flex-wrap items-center gap-4 text-[#475569]">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3 w-3 text-[#10B981]" />
                      {office.phone}
                    </span>
                    <a
                      href={`mailto:${office.email}`}
                      className="inline-flex items-center gap-1 hover:text-[#2563EB]"
                    >
                      <Mail className="h-3 w-3 text-[#2563EB]" />
                      {office.email}
                    </a>
                  </p>
                </div>
              ))}
            </div>

            {/* Registration & Compliance IDs: labels shown, values remain empty/Updating soon until filled in src/config/site.ts */}
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-[#0F172A]">
                <ShieldCheck className="h-4 w-4 text-[#2563EB]" />
                Registration &amp; Compliance IDs
              </div>
              <p className="text-[#475569]">
                CIN / Registration ID:{" "}
                <span className="font-medium text-[#0F172A]">
                  {compliance.cin || "Updating soon"}
                </span>
              </p>
              <p className="text-[#475569]">
                ISO Certificate No.:{" "}
                <span className="font-medium text-[#0F172A]">
                  {compliance.isoNumber || "Updating soon"}
                </span>
              </p>
              <p className="text-[#475569]">
                Approval ID:{" "}
                <span className="font-medium text-[#0F172A]">
                  {compliance.approvalId || "Updating soon"}
                </span>
              </p>
            </div>
          </div>

          {/* Links Columns */}
          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-2 gap-8">
            <div>
              <h3 className="font-heading text-xs font-bold text-[#0F172A] uppercase tracking-wider mb-4">
                Explore Platform
              </h3>
              <ul className="space-y-2.5 text-sm">
                {QUICK_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-[#475569] hover:text-[#2563EB] transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-heading text-xs font-bold text-[#0F172A] uppercase tracking-wider mb-4">
                Company &amp; Legal
              </h3>
              <ul className="space-y-2.5 text-sm">
                {LEGAL_PAGES.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-[#475569] hover:text-[#2563EB] transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#475569]">
          <div className="flex flex-wrap gap-2">
            {SITE_CONFIG.socials.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
              >
                {s.name}
              </a>
            ))}
          </div>
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
