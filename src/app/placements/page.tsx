"use client";

import React, { useState } from "react";
import { Briefcase, CalendarClock, CheckCircle2, Trophy, Users } from "lucide-react";

type RegMode = "PLACEMENT_DRIVE" | "HACKATHON" | "PROJECT_MEETING";

export default function PlacementsPage() {
  const [mode, setMode] = useState<RegMode>("PLACEMENT_DRIVE");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    college: "",
    branch: "",
    graduationYear: "2026",
    domain: "Full Stack / MERN",
    projectTitle: "",
    preferredDate: "",
    preferredSlot: "11:00 AM - 12:00 PM IST",
    teamName: "",
    resumeUrl: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const res = await fetch("/api/placements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode, ...form }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Submission failed");
      return;
    }
    setSuccess(`Registration confirmed (${mode.replace("_", " ")}). Reference ID: ${data.registration.id}`);
  };

  return (
    <div className="py-14 bg-[#F8FAFC]">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-12">
        <div className="max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Placements, Hackathons &amp; Careers
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
            Launch Into Hiring Drives, Hackathons &amp; Project Reviews
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Register for upcoming placement drives, sign up your team for national hackathons,
            book a 1-on-1 project submission evaluation, or apply for open roles.
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-3">
            {[
              {
                id: "PLACEMENT_DRIVE" as const,
                icon: Briefcase,
                title: "Placement Drive Registration",
                desc: "Apply for upcoming tech & core engineering campus hiring drives.",
              },
              {
                id: "HACKATHON" as const,
                icon: Trophy,
                title: "Hackathon Registration",
                desc: "Register solo or with your 2–4 member team for weekend buildathons.",
              },
              {
                id: "PROJECT_MEETING" as const,
                icon: CalendarClock,
                title: "Project Submission Meeting",
                desc: "Schedule your live 1-on-1 capstone evaluation with an industry mentor.",
              },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                id={item.id === "HACKATHON" ? "hackathon" : undefined}
                onClick={() => {
                  setMode(item.id);
                  setSuccess(null);
                }}
                className={`w-full text-left rounded-2xl border p-5 transition-all ${
                  mode === item.id
                    ? "border-brand-600 bg-brand-500/15 shadow-soft"
                    : "border-slate-200 bg-white hover:border-brand-500/30"
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon className="h-5 w-5 text-brand-600" />
                  <h2 className="font-heading text-base font-bold text-slate-900">{item.title}</h2>
                </div>
                <p className="text-xs text-slate-600 mt-1.5">{item.desc}</p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card">
            <h2 className="font-heading text-xl font-bold text-slate-900 mb-4">
              {mode === "PLACEMENT_DRIVE" && "Placement Drive Application Form"}
              {mode === "HACKATHON" && "Hackathon Team Registration"}
              {mode === "PROJECT_MEETING" && "Schedule Project Submission Meeting"}
            </h2>

            {error && (
              <div className="mb-4 rounded-xl bg-red-500/15 px-4 py-2.5 text-xs text-red-700">
                {error}
              </div>
            )}
            {success && (
              <div className="mb-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-4 py-3 text-xs text-emerald-700 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {success}
              </div>
            )}

            <form onSubmit={submitRegistration} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  placeholder="Full Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <input
                  required
                  type="email"
                  placeholder="Email Address"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <input
                  required
                  placeholder="Phone / WhatsApp"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <input
                  required
                  placeholder="College / University"
                  value={form.college}
                  onChange={(e) => setForm({ ...form, college: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <input
                  placeholder="Branch (e.g. CSE, ECE)"
                  value={form.branch}
                  onChange={(e) => setForm({ ...form, branch: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <input
                  placeholder="Target Domain (e.g. Full Stack, AI)"
                  value={form.domain}
                  onChange={(e) => setForm({ ...form, domain: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              {mode === "HACKATHON" && (
                <input
                  required
                  placeholder="Team Name (or Solo)"
                  value={form.teamName}
                  onChange={(e) => setForm({ ...form, teamName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              )}

              {mode === "PROJECT_MEETING" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    placeholder="Project Title"
                    value={form.projectTitle}
                    onChange={(e) => setForm({ ...form, projectTitle: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                  <input
                    required
                    type="date"
                    value={form.preferredDate}
                    onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                  <select
                    value={form.preferredSlot}
                    onChange={(e) => setForm({ ...form, preferredSlot: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option>11:00 AM - 12:00 PM IST</option>
                    <option>03:00 PM - 04:00 PM IST</option>
                    <option>06:00 PM - 07:00 PM IST</option>
                  </select>
                </div>
              )}

              <input
                placeholder="Resume / GitHub Portfolio URL (Optional)"
                value={form.resumeUrl}
                onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />

              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {loading ? "Submitting..." : "Submit Registration"}
              </button>
            </form>
          </div>
        </div>

        {/* Careers & Openings */}
        <section id="careers" className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-soft space-y-6">
          <div className="flex items-center gap-3">
            <Users className="h-6 w-6 text-brand-600" />
            <div>
              <h2 className="font-heading text-2xl font-bold text-slate-900">
                Careers &amp; Open Roles
              </h2>
              <p className="text-xs text-slate-600">
                Join our academic mentorship, engineering, and student placement teams.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              {
                title: "Technical Mentor — Full Stack & Cloud",
                meta: "Academics • Remote / Bengaluru • Part-Time / Full-Time",
                desc: "Review student capstone projects, run doubt sessions, and improve practical lab guides.",
              },
              {
                title: "Student Success & Placement Coordinator",
                meta: "Placements • Hazaribagh, Jharkhand / Remote • Full-Time",
                desc: "Coordinate hiring drives, mock interview panels, and college T&P partnerships.",
              },
            ].map((job) => (
              <div key={job.title} className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-2">
                <h3 className="font-heading text-base font-bold text-slate-900">{job.title}</h3>
                <p className="text-xs font-semibold text-brand-600">{job.meta}</p>
                <p className="text-xs text-slate-600">{job.desc}</p>
                <a
                  href="/contact"
                  className="inline-block pt-1 text-xs font-semibold text-brand-600 hover:underline"
                >
                  Apply via Contact / Resume Desk →
                </a>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
