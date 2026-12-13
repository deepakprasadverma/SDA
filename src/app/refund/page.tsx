"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, RefreshCw, Search } from "lucide-react";
import { formatDate, formatINR } from "@/lib/format";

interface RefundRecord {
  id: string;
  orderNumber: string;
  amount: number;
  refundMethod: string;
  status: string;
  adminNote: string | null;
  createdAt: string;
}

export default function OneClickRefundPage() {
  const [form, setForm] = useState({
    orderNumber: "",
    email: "",
    reason: "",
    refundMethod: "UPI" as "UPI" | "BANK",
    upiId: "",
    bankAccountName: "",
    bankAccountNumber: "",
    bankIfsc: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<RefundRecord | null>(null);

  const [trackOrder, setTrackOrder] = useState("");
  const [trackEmail, setTrackEmail] = useState("");
  const [tracked, setTracked] = useState<RefundRecord[]>([]);
  const [trackSearched, setTrackSearched] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/refunds", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Could not submit refund request.");
      return;
    }
    setSubmitted(data.request);
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(
      `/api/refunds?orderNumber=${encodeURIComponent(trackOrder)}&email=${encodeURIComponent(trackEmail)}`
    );
    const data = await res.json();
    setTracked(data.requests || []);
    setTrackSearched(true);
  };

  return (
    <div className="py-14 bg-[#F8FAFC]">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-10">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Satisfaction Guarantee
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
            One Click Refund &amp; Status Tracker
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Submit a refund request using your Order ID and track approval transparently.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card">
            {submitted ? (
              <div className="space-y-4 py-4">
                <CheckCircle2 className="h-12 w-12 text-emerald-600" />
                <h2 className="font-heading text-xl font-bold text-slate-900">
                  Refund Request Logged ({submitted.orderNumber})
                </h2>
                <p className="text-sm text-slate-600">
                  Amount: <strong>{formatINR(submitted.amount)}</strong> • Status:{" "}
                  <span className="rounded-full bg-brand-500/15 px-2.5 py-0.5 text-xs font-bold text-brand-600">
                    {submitted.status}
                  </span>
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="font-heading text-xl font-bold text-slate-900">
                  Submit Refund Request
                </h2>
                {error && (
                  <div className="rounded-xl bg-red-500/15 px-4 py-2.5 text-xs text-red-700">
                    {error}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Order ID (e.g. ORD-2026-1001)"
                    value={form.orderNumber}
                    onChange={(e) => setForm({ ...form, orderNumber: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm uppercase"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Billing Email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <textarea
                  required
                  rows={3}
                  placeholder="Reason for refund request..."
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />

                <div className="flex gap-4 text-xs font-semibold">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={form.refundMethod === "UPI"}
                      onChange={() => setForm({ ...form, refundMethod: "UPI" })}
                    />
                    UPI Transfer
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={form.refundMethod === "BANK"}
                      onChange={() => setForm({ ...form, refundMethod: "BANK" })}
                    />
                    Bank Account (IMPS/NEFT)
                  </label>
                </div>

                {form.refundMethod === "UPI" ? (
                  <input
                    required
                    placeholder="UPI ID (e.g. student@okicici)"
                    value={form.upiId}
                    onChange={(e) => setForm({ ...form, upiId: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      required
                      placeholder="Account Holder Name"
                      value={form.bankAccountName}
                      onChange={(e) => setForm({ ...form, bankAccountName: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                    <input
                      required
                      placeholder="Account Number"
                      value={form.bankAccountNumber}
                      onChange={(e) => setForm({ ...form, bankAccountNumber: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                    <input
                      required
                      placeholder="IFSC Code"
                      value={form.bankIfsc}
                      onChange={(e) => setForm({ ...form, bankIfsc: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm uppercase"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  <RefreshCw className="h-4 w-4" />
                  {loading ? "Submitting..." : "Submit Refund Request"}
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6">
            {/* Status tracker */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-4">
              <h2 className="font-heading text-lg font-bold text-slate-900">
                Track Refund Status
              </h2>
              <form onSubmit={handleTrack} className="space-y-3">
                <input
                  required
                  placeholder="Order ID"
                  value={trackOrder}
                  onChange={(e) => setTrackOrder(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm uppercase"
                />
                <input
                  required
                  type="email"
                  placeholder="Billing Email"
                  value={trackEmail}
                  onChange={(e) => setTrackEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 py-2.5 text-xs font-semibold text-white"
                >
                  <Search className="h-3.5 w-3.5" /> Check Status
                </button>
              </form>

              {trackSearched && tracked.length === 0 && (
                <p className="text-xs text-slate-600">No refund requests found for this order.</p>
              )}
              {tracked.map((r) => (
                <div key={r.id} className="rounded-xl bg-[#F8FAFC] p-3.5 border border-slate-200 text-xs space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>{r.orderNumber}</span>
                    <span className="text-brand-600">{r.status}</span>
                  </div>
                  <p>Amount: {formatINR(r.amount)} via {r.refundMethod}</p>
                  <p className="text-slate-600">Requested: {formatDate(r.createdAt)}</p>
                  {r.adminNote && <p className="text-slate-700">Note: {r.adminNote}</p>}
                </div>
              ))}
            </div>

            {/* Policy summary */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-2 text-xs text-slate-600">
              <h3 className="font-heading text-sm font-bold text-slate-900">Refund Policy Summary</h3>
              <p>
                • 100% money back within 7 days of purchase for paid enrollments — no course completion percentage restriction.
              </p>
              <p>
                • Approved refunds are processed within 5–7 business days directly to your submitted UPI ID or bank account.
              </p>
              <p>
                • Questions? Email us at{" "}
                <a href="mailto:syntrixad@gmail.com" className="font-semibold text-brand-600 hover:underline">
                  syntrixad@gmail.com
                </a>
                .
              </p>
              <Link href="/refund-policy" className="inline-block font-semibold text-brand-600 hover:underline pt-1">
                Read Full Refund Policy →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
