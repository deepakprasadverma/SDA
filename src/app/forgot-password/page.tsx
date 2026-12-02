"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setLoading(false);
    setMessage(data.message || data.error);
  };

  return (
    <div className="min-h-[65vh] bg-[#0B0D11] py-14 px-4 flex items-center justify-center">
      <div className="w-full max-w-md rounded-3xl border border-[#242936] bg-[#12151C] p-8 shadow-card space-y-5">
        <h1 className="font-heading text-2xl font-bold text-slate-50">Forgot Password</h1>
        <p className="text-xs text-slate-400">
          Enter your registered email address to receive a password reset link.
        </p>
        {message && (
          <div className="rounded-xl bg-brand-500/15 border border-brand-500/30 px-4 py-3 text-xs text-brand-300">
            {message}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@college.edu"
            className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white hover:bg-brand-700"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>
        <Link href="/login" className="block text-center text-xs font-semibold text-brand-600 hover:underline">
          ← Back to Login
        </Link>
      </div>
    </div>
  );
}
