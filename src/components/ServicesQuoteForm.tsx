"use client";

import React, { useState } from "react";
import { CheckCircle2, MessageCircle, Send } from "lucide-react";
import { getWhatsAppUrl } from "@/config/brand";

export function ServicesQuoteForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    interest: "Website / Full Stack Portal",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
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
      setError(data.error || "Unable to send inquiry");
      return;
    }
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-[#12151C] p-6 space-y-3">
        <CheckCircle2 className="h-10 w-10 text-emerald-400" />
        <h3 className="font-heading text-lg font-bold text-slate-50">
          Service Inquiry Received!
        </h3>
        <p className="text-sm text-slate-400">
          Our Hazaribag engineering desk will contact you at <strong>{form.email}</strong> shortly.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-card space-y-4"
    >
      <h3 className="font-heading text-lg font-bold text-slate-50">
        Request a Digital Service Quote
      </h3>
      {error && (
        <p className="rounded-xl bg-red-500/15 px-3 py-2 text-xs text-red-300">{error}</p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          required
          placeholder="Your Name / Company"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
        />
        <input
          required
          type="email"
          placeholder="Email Address"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
        />
        <input
          required
          placeholder="WhatsApp / Phone"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className="rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
        />
        <select
          value={form.interest}
          onChange={(e) => setForm({ ...form, interest: e.target.value })}
          className="rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
        >
          <option>Website / Full Stack Portal</option>
          <option>Mobile App (Android / iOS)</option>
          <option>Cloud Hosting &amp; DevOps</option>
          <option>AI Chatbot &amp; Automation</option>
          <option>UI/UX Design &amp; Branding</option>
          <option>Institutional Workshop / Internship MoU</option>
        </select>
      </div>
      <textarea
        required
        rows={3}
        placeholder="Briefly describe your project requirements or timeline..."
        value={form.message}
        onChange={(e) => setForm({ ...form, message: e.target.value })}
        className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
      />
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-sky-500 disabled:opacity-60"
        >
          <Send className="h-3.5 w-3.5" />
          {loading ? "Sending..." : "Submit Service Request"}
        </button>
        <a
          href={getWhatsAppUrl(`Hi, I need a quote for ${form.interest}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500"
        >
          <MessageCircle className="h-3.5 w-3.5" /> Discuss on WhatsApp
        </a>
      </div>
    </form>
  );
}
