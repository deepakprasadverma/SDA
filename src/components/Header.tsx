"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ChevronDown,
  Menu,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { useCart } from "@/components/providers";
import { BrandLogo } from "@/components/BrandLogo";

const REGISTRATION_LINKS = [
  { label: "Student Registration", href: "/register" },
  { label: "Placement Drive Registration", href: "/placements" },
  { label: "Free Internship Kit", href: "/free-internship-kit" },
];

const MORE_LINKS = [
  { label: "Digital Services", href: "/services" },
  { label: "Verify Certificate", href: "/verify-certificate" },
  { label: "Demo Certificates", href: "/demo-certificates" },
  { label: "Refer & Earn", href: "/refer-and-earn" },
  { label: "One Click Refund", href: "/refund" },
  { label: "Placement Material", href: "/placement-material" },
  { label: "Blog & Career Guides", href: "/blog" },
  { label: "About Us", href: "/about" },
  { label: "Admin Panel", href: "/admin" },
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
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setRegOpen(false);
    setMoreOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setRegOpen(false);
        setMoreOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setRegOpen(false);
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
          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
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
                placeholder="Search..."
                aria-label="Search internships"
                className="w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none"
              />
            </form>
          </div>

          {/* Primary Navigation (Codec clean style) */}
          <nav ref={navRef} aria-label="Main navigation" className="hidden lg:flex items-center gap-5">
            <Link
              href="/"
              className={`py-2 text-xs sm:text-sm font-medium transition-colors border-b-2 ${
                pathname === "/"
                  ? "border-brand-600 text-brand-700 font-semibold"
                  : "border-transparent text-slate-600 hover:text-brand-700"
              }`}
            >
              Home
            </Link>

            {/* Registration Dropdown (Click toggles cleanly + CSS hover support) */}
            <div className="relative group">
              <button
                type="button"
                aria-expanded={regOpen}
                onClick={() => {
                  setRegOpen((v) => !v);
                  setMoreOpen(false);
                }}
                className={`flex items-center gap-1 py-2 text-xs sm:text-sm font-medium transition-colors border-b-2 ${
                  pathname === "/register" || pathname === "/placements"
                    ? "border-brand-600 text-brand-700 font-semibold"
                    : "border-transparent text-slate-600 hover:text-brand-700"
                }`}
              >
                Registration
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              <div
                className={`absolute left-0 top-full pt-1 w-60 z-50 ${
                  regOpen ? "block" : "hidden lg:group-hover:block"
                }`}
              >
                <div className="rounded-xl border border-slate-200 bg-white p-1.5 shadow-card">
                  {REGISTRATION_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setRegOpen(false)}
                      className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <Link
              href="/internships"
              className={`py-2 text-xs sm:text-sm font-medium transition-colors border-b-2 ${
                pathname === "/internships" || pathname === "/courses"
                  ? "border-brand-600 text-brand-700 font-semibold"
                  : "border-transparent text-slate-600 hover:text-brand-700"
              }`}
            >
              Internships
            </Link>

            <Link
              href="/contact"
              className={`py-2 text-xs sm:text-sm font-medium transition-colors border-b-2 ${
                pathname === "/contact"
                  ? "border-brand-600 text-brand-700 font-semibold"
                  : "border-transparent text-slate-600 hover:text-brand-700"
              }`}
            >
              Contact Us
            </Link>

            {/* More Dropdown (Admin inside More; Click toggles cleanly + CSS hover support) */}
            <div className="relative group">
              <button
                type="button"
                aria-expanded={moreOpen}
                onClick={() => {
                  setMoreOpen((v) => !v);
                  setRegOpen(false);
                }}
                className="flex items-center gap-1 py-2 text-xs sm:text-sm font-medium text-slate-600 hover:text-brand-700 transition-colors"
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
                          : "text-slate-700 hover:bg-brand-50 hover:text-brand-700"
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
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/checkout"
              aria-label={`View cart (${count} items)`}
              className="relative inline-flex items-center justify-center rounded-full p-2 text-brand-700 hover:bg-brand-50 transition-colors"
            >
              <ShoppingCart className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                  {count}
                </span>
              )}
            </Link>

            <Link
              href={session ? "/dashboard" : "/login"}
              className="inline-flex items-center justify-center rounded-full border border-brand-700 bg-white hover:bg-brand-50 px-4 sm:px-6 py-1.5 text-xs sm:text-sm font-semibold text-brand-800 transition-colors"
            >
              {session ? "Dashboard" : "Login"}
            </Link>

            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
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
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 py-2 text-sm text-slate-900"
            />
          </form>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {[
              { label: "Home", href: "/" },
              { label: "Internships (Free)", href: "/internships" },
              { label: "Digital Services", href: "/services" },
              { label: "Contact Us", href: "/contact" },
              ...REGISTRATION_LINKS,
              ...MORE_LINKS,
            ].map((item) => (
              <Link
                key={`${item.href}-${item.label}`}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${
                  pathname === item.href
                    ? "bg-brand-50 text-brand-700 font-semibold"
                    : "text-slate-700 hover:bg-slate-50"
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
