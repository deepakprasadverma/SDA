"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ChevronDown,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  Menu,
  ShoppingCart,
  UserPlus,
  X,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { useCart } from "@/components/providers";

const PRIMARY_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Internships", href: "/internships" },
  { label: "Courses", href: "/courses" },
  { label: "Free Internship Kit", href: "/free-internship-kit" },
  { label: "Refer & Earn", href: "/refer-and-earn" },
  { label: "Demo Certificates", href: "/demo-certificates" },
  { label: "Placements", href: "/placements" },
  { label: "Contact Us", href: "/contact" },
];

const MORE_LINKS = [
  { label: "Verify Certificate", href: "/verify-certificate" },
  { label: "Placement Material", href: "/placement-material" },
  { label: "One Click Refund", href: "/refund" },
  { label: "Blog & Career Guides", href: "/blog" },
  { label: "About Us", href: "/about" },
  { label: "Careers", href: "/placements#careers" },
  { label: "Student Registration", href: "/register" },
];

export function Header() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { count } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const isAdmin =
    session?.user?.role === "ADMIN" || session?.user?.role === "SUPER_ADMIN";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#242936] bg-[#0E1015]/95 backdrop-blur-md">
      {/* Top utility announcement bar */}
      <div className="bg-brand-700 text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p className="font-medium">
            New Internship Cohorts Open • 1, 2 &amp; 3-Month Practical Tracks with QR-Verified Certificates
          </p>
          <div className="hidden sm:flex items-center gap-4">
            <Link href="/verify-certificate" className="hover:underline">
              Verify Certificate
            </Link>
            <Link href="/refund" className="hover:underline">
              One Click Refund
            </Link>
            <Link href="/placement-material" className="hover:underline">
              Placement Material
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 focus:outline-none focus:ring-2 focus:ring-brand-500 rounded-lg"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="font-heading text-base font-bold text-slate-50 tracking-tight block">
                {BRAND_CONFIG.name}
              </span>
              <span className="text-[10px] font-medium text-brand-600 uppercase tracking-wider block">
                Internships &amp; Training
              </span>
            </div>
          </Link>

          {/* Desktop Primary Nav */}
          <nav aria-label="Main navigation" className="hidden xl:flex items-center gap-1">
            {PRIMARY_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? "bg-brand-500/15 text-brand-400 font-semibold"
                      : "text-slate-300 hover:bg-[#1A1E29] hover:text-brand-400"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* More Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setMoreOpen(true)}
              onMouseLeave={() => setMoreOpen(false)}
            >
              <button
                type="button"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((v) => !v)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:bg-[#1A1E29] hover:text-brand-400 transition-colors"
              >
                More
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {moreOpen && (
                <div className="absolute right-0 mt-1 w-52 rounded-xl border border-[#242936] bg-[#12151C] p-1.5 shadow-card">
                  {MORE_LINKS.map((m) => (
                    <Link
                      key={m.href}
                      href={m.href}
                      onClick={() => setMoreOpen(false)}
                      className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-brand-500/15 hover:text-brand-400"
                    >
                      {m.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 shrink-0">
            {!session && (
              <Link
                href="/register"
                className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-brand-500/30 bg-brand-500/15 px-3 py-2 text-xs font-semibold text-brand-400 hover:bg-brand-500/25 transition-colors"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Student Registration
              </Link>
            )}

            <Link
              href="/checkout"
              aria-label={`Shopping cart with ${count} items`}
              className="relative inline-flex items-center justify-center rounded-xl border border-[#242936] bg-[#12151C] p-2 text-slate-300 hover:border-brand-300 hover:text-brand-600 transition-colors"
            >
              <ShoppingCart className="h-4 w-4" />
              {count > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                  {count}
                </span>
              )}
            </Link>

            {session ? (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700 shadow-sm transition-colors"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center rounded-xl bg-[#1E2432] border border-[#2F374A] px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
                  >
                    Admin
                  </Link>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700 shadow-sm transition-colors"
              >
                <LogIn className="h-3.5 w-3.5" />
                Login
              </Link>
            )}

            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="xl:hidden inline-flex items-center justify-center rounded-xl border border-[#242936] p-2 text-slate-300 hover:bg-[#1A1E29]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-[#242936] bg-[#12151C] px-4 py-4 shadow-lg">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {[...PRIMARY_LINKS, ...MORE_LINKS].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${
                  pathname === item.href
                    ? "bg-brand-500/15 text-brand-400 font-semibold"
                    : "text-slate-300 hover:bg-[#1A1E29]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
