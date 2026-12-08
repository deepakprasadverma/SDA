"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Briefcase, CalendarClock, CheckCircle2, X } from "lucide-react";

export function ProjectMeetingSection() {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    college: "",
    projectTitle: "",
    preferredDate: "",
    preferredSlot: "11:00 AM - 12:00 PM IST",
  });

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/placements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "PROJECT_MEETING", ...form }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not book meeting");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-10 bg-[#0B0D11]">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10">
        <div className="rounded-2xl bg-gradient-to-r from-brand-700 to-brand-600 p-6 sm:p-8 text-white shadow-card flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="font-heading text-xl sm:text-2xl font-bold">
              Ready for Campus Drives or Capstone Evaluation?
            </h2>
            <p className="text-sm text-brand-100 mt-1">
              Register for upcoming placement drives or book a 1-on-1 project submission review slot.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/placements"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-400 hover:bg-brand-500/15 transition-colors"
            >
              <Briefcase className="h-4 w-4" />
              Placement Drive Registration
            </Link>
            <button
              type="button"
              onClick={() => {
                setSuccess(false);
                setOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-brand-800/60 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-800 transition-colors"
            >
              <CalendarClock className="h-4 w-4" />
              Project Submission Meeting
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Book Project Submission Meeting"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
        >
          <div className="w-full max-w-lg rounded-2xl bg-[#12151C] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading text-lg font-bold text-slate-50">
                Book Project Submission Meeting
              </h3>
              <button
                type="button"
                aria-label="Close booking dialog"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-[#1A1E29]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {success ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
                <h4 className="font-heading text-lg font-bold text-slate-50">
                  Meeting Slot Requested!
                </h4>
                <p className="text-sm text-slate-400">
                  Our mentor desk has recorded your project evaluation slot for{" "}
                  <span className="font-semibold">{form.preferredDate || "your chosen date"}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleBook} className="space-y-3.5">
                {error && (
                  <p className="rounded-xl bg-red-500/15 px-3 py-2 text-xs text-red-300">{error}</p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Full Name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3 py-2 text-sm"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email Address"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="WhatsApp / Phone"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="College / University"
                    value={form.college}
                    onChange={(e) => setForm({ ...form, college: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3 py-2 text-sm"
                  />
                </div>
                <input
                  required
                  placeholder="Capstone Project Title & Domain"
                  value={form.projectTitle}
                  onChange={(e) => setForm({ ...form, projectTitle: e.target.value })}
                  className="w-full rounded-xl border border-[#242936] px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    type="date"
                    value={form.preferredDate}
                    onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3 py-2 text-sm"
                  />
                  <select
                    value={form.preferredSlot}
                    onChange={(e) => setForm({ ...form, preferredSlot: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3 py-2 text-sm"
                  >
                    <option>11:00 AM - 12:00 PM IST</option>
                    <option>03:00 PM - 04:00 PM IST</option>
                    <option>06:00 PM - 07:00 PM IST</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {submitting ? "Booking..." : "Confirm Meeting Request"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
