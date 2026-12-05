"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Award, Briefcase, Gift, GraduationCap, Rocket } from "lucide-react";

const SLIDES = [
  {
    badge: "FREE RESOURCE PACK",
    title: "Free Internship Starter Kit",
    desc: "Download our 16-domain roadmap, ATS resume blueprint, and 30+ capstone project ideas via Email & WhatsApp.",
    ctaLabel: "Claim Free Kit →",
    href: "/free-internship-kit",
    icon: Gift,
    accent: "from-sky-500/20 to-brand-600/20 border-sky-500/30",
  },
  {
    badge: "VERIFIED CREDENTIALS",
    title: "QR-Verified Internship Certificates",
    desc: "Every completion certificate includes a unique ID and instant QR verification for colleges and employers.",
    ctaLabel: "View Demo Certificates →",
    href: "/demo-certificates",
    icon: Award,
    accent: "from-violet-500/20 to-brand-600/20 border-violet-500/30",
  },
  {
    badge: "1-ON-1 MENTORSHIP",
    title: "Guided Capstone Code Reviews",
    desc: "Build real-world projects in AI, MERN, Cloud, EV, or VLSI and book live project submission reviews.",
    ctaLabel: "Explore 50+ Internships →",
    href: "/internships",
    icon: Rocket,
    accent: "from-brand-500/20 to-indigo-600/20 border-brand-500/30",
  },
  {
    badge: "CAMPUS & OFF-CAMPUS",
    title: "Placement Drives & Hackathons",
    desc: "Register for hiring drives, weekend hackathons, and download our complete Placement Material bundle.",
    ctaLabel: "Open Placement Hub →",
    href: "/placements",
    icon: Briefcase,
    accent: "from-emerald-500/20 to-brand-600/20 border-emerald-500/30",
  },
  {
    badge: "STUDENT LMS PORTAL",
    title: "Learn, Track & Earn Rewards",
    desc: "Watch HD lessons, pass quizzes, submit projects, download GST invoices, and earn ₹250 per referral.",
    ctaLabel: "Open Student Portal →",
    href: "/dashboard",
    icon: GraduationCap,
    accent: "from-amber-500/20 to-orange-600/20 border-amber-500/30",
  },
];

export function HeroHighlightCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(id);
  }, []);

  const current = SLIDES[index];
  const Icon = current.icon;

  return (
    <div className="space-y-3">
      <div
        className={`rounded-3xl border bg-gradient-to-br ${current.accent} bg-[#12151C] p-6 sm:p-7 shadow-card min-h-[265px] flex flex-col justify-between transition-all`}
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-[#0B0D11]/80 border border-white/10 px-3 py-1 text-[10px] font-bold tracking-wider text-brand-300">
              {current.badge}
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-sm">
              <Icon className="h-5 w-5" />
            </div>
          </div>

          <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-50">
            {current.title}
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">{current.desc}</p>
        </div>

        <div className="pt-4 flex items-center justify-between border-t border-white/10">
          <Link
            href={current.href}
            className="text-xs font-semibold text-brand-300 hover:text-white transition-colors"
          >
            {current.ctaLabel}
          </Link>
          <span className="text-[11px] text-slate-400">
            {index + 1} / {SLIDES.length}
          </span>
        </div>
      </div>

      {/* Outside bullet pagination */}
      <div className="flex items-center justify-center gap-2">
        {SLIDES.map((s, idx) => (
          <button
            key={s.title}
            type="button"
            aria-label={`Show slide ${idx + 1}: ${s.title}`}
            onClick={() => setIndex(idx)}
            className={`h-2 rounded-full transition-all ${
              idx === index ? "w-7 bg-brand-500" : "w-2 bg-[#2A3040] hover:bg-slate-500"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
