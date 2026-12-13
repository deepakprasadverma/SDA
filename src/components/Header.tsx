"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ArrowRight,
  ChevronDown,
  Menu,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { useCart } from "@/components/providers";
import { BrandLogo } from "@/components/BrandLogo";

const PRIMARY_NAV = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Internships", href: "/internships" },
  { label: "Services", href: "/services" },
  { label: "Success Stories", href: "/#success-stories" },
  { label: "Contact", href: "/contact" },
];

const MORE_LINKS = [
  { label: "Verify Certificate", href: "/verify-certificate" },
  { label: "Demo Certificates", href: "/demo-certificates" },
  { label: "Free Internship Kit", href: "/free-internship-kit" },
  { label: "Placements & Drives", href: "/placements" },
  { label: "Refer & Earn", href: "/refer-and-earn" },
  { label: "One Click Refund", href: "/refund" },
  { label: "Student Registration", href: "/register" },
  { label: "Admin Panel", href: "/admin" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const { count } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMoreOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMoreOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    router.push(q ? `/internships?q=${encodeURIComponent(q)}` : "/internships");
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex h-[74px] items-center justify-between gap-3">
          {/* Logo + Compact Search */}
          <div className="flex items-center gap-4 min-w-0">
            <Link
              href="/"
              className="flex items-center min-w-0 focus:outline-none focus:ring-2 focus:ring-[#2563EB] rounded-lg"
            >
              <BrandLogo />
            </Link>

            <form
              onSubmit={handleSearch}
              className="hidden 2xl:flex items-center relative w-56"
            >
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search internships..."
                aria-label="Search internships"
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pl-9 pr-3 py-1.5 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </form>
          </div>

          {/* Primary Desktop Navigation */}
          <nav ref={navRef} aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
            {PRIMARY_NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "bg-[#EEF4FF] text-[#2563EB] font-semibold"
                      : "text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* More Dropdown */}
            <div className="relative group">
              <button
                type="button"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((v) => !v)}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-[13px] font-medium text-[#475569] hover:bg-slate-100 hover:text-[#0F172A] transition-colors"
              >
                More
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              <div
                className={`absolute right-0 top-full pt-1.5 w-56 z-50 ${
                  moreOpen ? "block" : "hidden lg:group-hover:block"
                }`}
              >
                <div className="rounded-2xl border border-slate-200 bg-white p-1.5 shadow-card">
                  {MORE_LINKS.map((m) => (
                    <Link
                      key={m.href}
                      href={m.href}
                      onClick={() => setMoreOpen(false)}
                      className={`block rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                        m.href === "/admin"
                          ? "mt-1 border-t border-slate-100 pt-2.5 text-emerald-700 font-semibold hover:bg-emerald-50"
                          : "text-[#475569] hover:bg-[#EEF4FF] hover:text-[#2563EB]"
                      }`}
                    >
                      {m.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </nav>

          {/* Right Utility & Prominent Get Started CTA */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <Link
              href="/checkout"
              aria-label={`View cart (${count} items)`}
              className="relative inline-flex items-center justify-center rounded-xl border border-slate-200 bg-[#F8FAFC] min-h-[42px] min-w-[42px] text-[#2563EB] hover:border-blue-300 hover:bg-[#EEF4FF] transition-colors"
            >
              <ShoppingCart className="h-4 w-4" />
              {count > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold text-white">
                  {count}
                </span>
              )}
            </Link>

            <Link
              href={session ? "/dashboard" : "/login"}
              className="hidden sm:inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 min-h-[42px] text-xs font-semibold text-[#0F172A] transition-colors"
            >
              {session ? "Dashboard" : "Login"}
            </Link>

            <Link
              href={session ? "/internships" : "/register"}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-4 sm:px-5 min-h-[42px] text-xs font-semibold text-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
            >
              <span>Get Started</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center rounded-xl border border-slate-200 min-h-[42px] min-w-[42px] text-[#0F172A] hover:bg-slate-100"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Touch-friendly Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-5 shadow-lg space-y-4 max-h-[calc(100dvh-74px)] overflow-y-auto">
          <form onSubmit={handleSearch} className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search internships..."
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pl-10 pr-3 py-2.5 text-sm text-[#0F172A]"
            />
          </form>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[
              ...PRIMARY_NAV,
              { label: session ? "Student Dashboard" : "Student Login", href: session ? "/dashboard" : "/login" },
              ...MORE_LINKS,
            ].map((item) => (
              <Link
                key={`${item.href}-${item.label}`}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-4 py-3 text-sm font-medium ${
                  pathname === item.href
                    ? "bg-[#EEF4FF] text-[#2563EB] font-semibold"
                    : "text-[#0F172A] bg-[#F8FAFC] hover:bg-[#EEF4FF]"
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
