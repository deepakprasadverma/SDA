"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { BRAND_CONFIG, getWhatsAppUrl } from "@/config/brand";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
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
      body: JSON.stringify({ type: "CONTACT", ...form }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Unable to send message");
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="py-14 bg-[#0B0D11]">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-12">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Get in Touch
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-50 mt-1">
            Contact {BRAND_CONFIG.name}
          </h1>
          <p className="text-sm sm:text-base text-slate-400 mt-2">
            Reach our student support, college partnership, or placement desks anytime.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 rounded-3xl border border-[#242936] bg-[#12151C] p-6 sm:p-8 shadow-card">
            {submitted ? (
              <div className="py-8 space-y-3">
                <CheckCircle2 className="h-12 w-12 text-emerald-600" />
                <h2 className="font-heading text-xl font-bold text-slate-50">
                  Message Received!
                </h2>
                <p className="text-sm text-slate-400">
                  Our support team will get back to you at <strong>{form.email}</strong> shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="font-heading text-xl font-bold text-slate-50">Send Us a Message</h2>
                {error && (
                  <p className="rounded-xl bg-red-500/15 px-3 py-2 text-xs text-red-300">{error}</p>
                )}
                <input
                  required
                  placeholder="Full Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    type="email"
                    placeholder="Email Address"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    placeholder="Phone / WhatsApp"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <textarea
                  required
                  rows={4}
                  placeholder="How can we help you?"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
                />
                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    {loading ? "Sending..." : "Send Message"}
                  </button>
                  <a
                    href={getWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" /> WhatsApp Helpline
                  </a>
                </div>
              </form>
            )}
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="grid grid-cols-1 gap-4">
              {BRAND_CONFIG.offices.map((office) => (
                <div
                  key={office.label}
                  className="rounded-2xl border border-[#242936] bg-[#12151C] p-5 shadow-soft space-y-1.5"
                >
                  <h3 className="font-heading text-sm font-bold text-slate-50">
                    {office.label} — {office.city}
                  </h3>
                  <p className="flex items-start gap-2 text-xs text-slate-400">
                    <MapPin className="h-4 w-4 text-brand-600 shrink-0 mt-0.5" />
                    {office.addressLine1}, {office.addressLine2}
                  </p>
                  <div className="flex flex-wrap gap-4 text-xs text-slate-400 pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5 text-brand-600" /> {office.phone}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5 text-brand-600" /> {office.email}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#242936] bg-[#12151C] overflow-hidden shadow-soft">
              <iframe
                title="Headquarters Location Map — Hazaribag, Jharkhand"
                src="https://www.openstreetmap.org/export/embed.html?bbox=85.34%2C23.98%2C85.40%2C24.03&layer=mapnik"
                className="w-full h-56 border-0 invert-[.9] hue-rotate-180"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
