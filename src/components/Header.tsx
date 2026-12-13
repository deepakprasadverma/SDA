"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ChevronDown,
  LayoutDashboard,
  Menu,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { useCart } from "@/components/providers";
import { BrandLogo } from "@/components/BrandLogo";

const MORE_LINKS = [
  { label: "Student Registration", href: "/register" },
  { label: "Free Internship Kit", href: "/free-internship-kit" },
  { label: "Demo Certificates", href: "/demo-certificates" },
  { label: "Placements & Drives", href: "/placements" },
  { label: "Refer & Earn", href: "/refer-and-earn" },
  { label: "One Click Refund", href: "/refund" },
  { label: "About Us", href: "/about" },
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
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10">
        <div className="flex h-[70px] items-center justify-between gap-2 sm:gap-4">
          {/* Brand Logo + Search */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <Link
              href="/"
              className="flex items-center min-w-0 focus:outline-none focus:ring-2 focus:ring-brand-500 rounded-lg"
            >
              <BrandLogo />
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
                aria-label="Search internships"
                className="w-full rounded-xl border border-slate-200 bg-[#F8F7FC] pl-9 pr-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
              />
            </form>
          </div>

          {/* Simple Primary Navigation */}
          <nav ref={navRef} aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
            {[
              { label: "Home", href: "/" },
              { label: "Internships", href: "/internships" },
              { label: "Digital Services", href: "/services" },
              { label: "Verify Certificate", href: "/verify-certificate" },
              { label: "Contact", href: "/contact" },
            ].map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? "bg-purple-50 text-brand-700"
                      : "text-slate-600 hover:bg-purple-50 hover:text-brand-700"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* More Dropdown (Admin inside More; click toggles cleanly + CSS hover support) */}
            <div className="relative group">
              <button
                type="button"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((v) => !v)}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-purple-50 hover:text-brand-700 transition-colors"
              >
                More
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              <div
                className={`absolute right-0 top-full pt-1 w-56 z-50 ${
                  moreOpen ? "block" : "hidden lg:group-hover:block"
                }`}
              >
                <div className="rounded-xl border border-slate-200 bg-white p-1.5 shadow-card">
                  {MORE_LINKS.map((m) => (
                    <Link
                      key={m.href}
                      href={m.href}
                      onClick={() => setMoreOpen(false)}
                      className={`block rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                        m.href === "/admin"
                          ? "mt-1 border-t border-slate-100 pt-2 text-emerald-700 font-semibold hover:bg-emerald-50"
                          : "text-slate-700 hover:bg-purple-50 hover:text-brand-700"
                      }`}
                    >
                      {m.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </nav>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <Link
              href="/checkout"
              aria-label={`View cart (${count} items)`}
              className="relative inline-flex items-center justify-center rounded-xl border border-slate-200 bg-[#F8F7FC] p-2.5 text-brand-600 hover:border-brand-400 hover:bg-purple-50 transition-colors"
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
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 hover:bg-brand-700 px-3.5 sm:px-4 py-2 text-[11px] sm:text-xs font-semibold text-white shadow-sm transition-colors"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>{session ? "Dashboard" : "Login / Portal"}</span>
            </Link>

            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-purple-50"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 shadow-lg space-y-4 max-h-[calc(100dvh-70px)] overflow-y-auto">
          <form onSubmit={handleSearch} className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search internships..."
              className="w-full rounded-xl border border-slate-200 bg-[#F8F7FC] pl-10 pr-3 py-2 text-sm text-slate-900"
            />
          </form>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {[
              { label: "Home", href: "/" },
              { label: "Internships (Free)", href: "/internships" },
              { label: "Digital Services", href: "/services" },
              { label: "Verify Certificate", href: "/verify-certificate" },
              { label: "Contact Us", href: "/contact" },
              ...MORE_LINKS,
            ].map((item) => (
              <Link
                key={`${item.href}-${item.label}`}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${
                  pathname === item.href
                    ? "bg-purple-50 text-brand-700 font-semibold"
                    : "text-slate-700 hover:bg-purple-50"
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
