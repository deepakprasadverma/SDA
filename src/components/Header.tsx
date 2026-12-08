"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ChevronDown,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { useCart } from "@/components/providers";

const REGISTRATION_LINKS = [
  { label: "Student Registration", href: "/register" },
  { label: "Placement Drive Registration", href: "/placements" },
  { label: "Free Internship Kit", href: "/free-internship-kit" },
];

const MORE_LINKS = [
  { label: "Services", href: "/services" },
  { label: "Refer and Earn", href: "/refer-and-earn" },
  { label: "All Courses", href: "/courses" },
  { label: "Free Internship Kit", href: "/free-internship-kit" },
  { label: "One Click Refund", href: "/refund" },
  { label: "Demo Certificates", href: "/demo-certificates" },
  { label: "Verify Certificate", href: "/verify-certificate" },
  { label: "Placement Material", href: "/placement-material" },
  { label: "Blog & Career Guides", href: "/blog" },
  { label: "About Us", href: "/about" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const { count } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [regOpen, setRegOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const isAdmin =
    session?.user?.role === "ADMIN" || session?.user?.role === "SUPER_ADMIN";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    router.push(q ? `/internships?q=${encodeURIComponent(q)}` : "/internships");
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#242936] bg-[#0E1015]/95 backdrop-blur-md">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10">
        <div className="flex h-[70px] sm:h-[74px] items-center justify-between gap-2 sm:gap-4">
          {/* Left: Brand + Search */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-2 sm:gap-2.5 min-w-0 focus:outline-none focus:ring-2 focus:ring-brand-500 rounded-lg"
            >
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm shrink-0">
                <GraduationCap className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="leading-tight min-w-0">
                <span className="font-heading text-xs sm:text-base font-bold text-slate-50 tracking-tight block truncate max-w-[150px] sm:max-w-none">
                  {BRAND_CONFIG.name}
                </span>
                <span className="hidden sm:block text-[10px] font-medium text-brand-400 uppercase tracking-wider">
                  Hazaribag • Tech &amp; Internships
                </span>
              </div>
            </Link>

            <form
              onSubmit={handleSearch}
              className="hidden md:flex items-center relative w-52 lg:w-64"
            >
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search internships..."
                aria-label="Search internships and courses"
                className="w-full rounded-xl border border-[#242936] bg-[#161922] pl-9 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
              />
            </form>
          </div>

          {/* Center Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
            <Link
              href="/"
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                pathname === "/"
                  ? "bg-brand-500/15 text-brand-400"
                  : "text-slate-300 hover:bg-[#1A1E29] hover:text-white"
              }`}
            >
              Home
            </Link>

            {/* Registration Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setRegOpen(true)}
              onMouseLeave={() => setRegOpen(false)}
            >
              <button
                type="button"
                aria-expanded={regOpen}
                onClick={() => setRegOpen((v) => !v)}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-slate-300 hover:bg-[#1A1E29] hover:text-white transition-colors"
              >
                Registration
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {regOpen && (
                <div className="absolute left-0 mt-1 w-56 rounded-xl border border-[#242936] bg-[#12151C] p-1.5 shadow-card">
                  {REGISTRATION_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setRegOpen(false)}
                      className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-brand-500/15 hover:text-brand-300"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/internships"
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                pathname === "/internships"
                  ? "bg-brand-500/15 text-brand-400"
                  : "text-slate-300 hover:bg-[#1A1E29] hover:text-white"
              }`}
            >
              Internships
            </Link>

            <Link
              href="/contact"
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                pathname === "/contact"
                  ? "bg-brand-500/15 text-brand-400"
                  : "text-slate-300 hover:bg-[#1A1E29] hover:text-white"
              }`}
            >
              Contact Us
            </Link>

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
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-slate-300 hover:bg-[#1A1E29] hover:text-white transition-colors"
              >
                More
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {moreOpen && (
                <div className="absolute right-0 mt-1 w-56 rounded-xl border border-[#242936] bg-[#12151C] p-1.5 shadow-card">
                  {MORE_LINKS.map((m) => (
                    <Link
                      key={m.href}
                      href={m.href}
                      onClick={() => setMoreOpen(false)}
                      className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-brand-500/15 hover:text-brand-300"
                    >
                      {m.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/checkout"
              aria-label={`View your shopping cart (${count} items)`}
              className="relative inline-flex items-center justify-center rounded-xl border border-[#242936] bg-[#12151C] p-2.5 text-brand-400 hover:border-brand-500/50 hover:bg-[#181C25] transition-colors"
            >
              <ShoppingCart className="h-4 w-4" />
              {count > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                  {count}
                </span>
              )}
            </Link>

            <Link
              href={session ? "/dashboard" : "/login"}
              className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/60 bg-gradient-to-r from-brand-600 to-violet-600 px-3 sm:px-4 py-2 text-[11px] sm:text-xs font-semibold text-white shadow-sm hover:opacity-95 transition-opacity"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </Link>

            {isAdmin && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors"
              >
                Admin
              </Link>
            )}

            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center rounded-xl border border-[#242936] p-2 text-slate-300 hover:bg-[#1A1E29]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#242936] bg-[#12151C] px-4 py-4 shadow-lg space-y-4 max-h-[calc(100dvh-70px)] overflow-y-auto">
          <form onSubmit={handleSearch} className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search internships or courses..."
              className="w-full rounded-xl border border-[#242936] bg-[#181C25] pl-10 pr-3 py-2 text-sm"
            />
          </form>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {[
              { label: "Home", href: "/" },
              { label: "Internships", href: "/internships" },
              { label: "Contact Us", href: "/contact" },
              { label: "Admin Panel", href: "/admin" },
              ...REGISTRATION_LINKS,
              ...MORE_LINKS,
            ].map((item) => (
              <Link
                key={`${item.href}-${item.label}`}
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
