"use client";

import React, { useState } from "react";
import { CheckCircle2, Download, Gift, MessageCircle } from "lucide-react";
import { getWhatsAppUrl } from "@/config/brand";

export default function FreeInternshipKitPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    college: "",
    interest: "Full Stack / MERN",
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "FREE_KIT", ...form }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Could not submit form");
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="py-14 bg-[#0B0D11]">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-400">
            <Gift className="h-3.5 w-3.5" /> 100% Free Resource Pack
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-50">
            Get Your Free Internship Starter Kit
          </h1>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Receive our curated beginner roadmap, ATS-ready engineering resume template, capstone
            project ideas across 16 tech domains, and Git/GitHub starter checklist via Email and
            WhatsApp.
          </p>
          <ul className="space-y-2.5 text-sm text-slate-300">
            {[
              "16-Domain Skill & Internship Roadmap PDF",
              "ATS Resume Template & Portfolio Checklist",
              "30+ Capstone Project Ideas with Architecture Hints",
              "College NOC & Internship Approval Request Format",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6 rounded-3xl border border-[#242936] bg-[#12151C] p-6 sm:p-8 shadow-card">
          {submitted ? (
            <div className="space-y-4 py-4">
              <CheckCircle2 className="h-12 w-12 text-emerald-600" />
              <h2 className="font-heading text-2xl font-bold text-slate-50">
                Your Free Internship Kit is Dispatched!
              </h2>
              <p className="text-sm text-slate-400">
                We have logged Email &amp; WhatsApp delivery for <strong>{form.email}</strong>. You
                can also access the kit summary immediately below or request it on WhatsApp:
              </p>
              <div className="rounded-2xl bg-brand-500/15 border border-brand-500/30 p-4 space-y-2 text-xs text-slate-300">
                <p className="font-bold text-brand-200">Included Starter Kit Pack ({form.interest})</p>
                <p>• Roadmap &amp; Weekly Milestone Tracker</p>
                <p>• ATS Resume &amp; GitHub README Blueprint</p>
                <p>• Sample Capstone Specifications</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href="/api/certificates/CERT-2026-DEMO01/pdf"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-700"
                >
                  <Download className="h-4 w-4" /> Sample Certificate PDF
                </a>
                <a
                  href={getWhatsAppUrl(`Hi, I just requested the Free Internship Kit for ${form.interest}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" /> Receive on WhatsApp
                </a>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-heading text-xl font-bold text-slate-50">
                Where should we send your kit?
              </h2>
              {error && (
                <div className="rounded-xl bg-red-500/15 px-3 py-2 text-xs text-red-300">{error}</div>
              )}
              <input
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
              />
              <input
                required
                type="email"
                placeholder="Email Address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
              />
              <input
                required
                placeholder="WhatsApp Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
              />
              <input
                required
                placeholder="College / University"
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
                className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
              />
              <select
                value={form.interest}
                onChange={(e) => setForm({ ...form, interest: e.target.value })}
                className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm bg-[#12151C]"
              >
                <option>Full Stack / MERN</option>
                <option>AI &amp; Data Science</option>
                <option>Python / Java</option>
                <option>Cloud &amp; Cyber Security</option>
                <option>EV / VLSI / Robotics</option>
                <option>App Dev &amp; UI/UX Design</option>
              </select>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {loading ? "Delivering Kit..." : "Send Free Internship Kit"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
