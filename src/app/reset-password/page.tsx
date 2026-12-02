"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function ResetForm() {
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) setError(data.error || "Reset failed");
    else setMessage(data.message);
  };

  return (
    <div className="min-h-[65vh] bg-[#0B0D11] py-14 px-4 flex items-center justify-center">
      <div className="w-full max-w-md rounded-3xl border border-[#242936] bg-[#12151C] p-8 shadow-card space-y-5">
        <h1 className="font-heading text-2xl font-bold text-slate-50">Set New Password</h1>
        {error && <div className="rounded-xl bg-red-500/15 px-4 py-2.5 text-xs text-red-300">{error}</div>}
        {message && (
          <div className="rounded-xl bg-emerald-500/15 px-4 py-2.5 text-xs text-emerald-400">
            {message}{" "}
            <Link href="/login" className="font-bold underline">
              Sign in now
            </Link>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password (min 6 characters)"
            className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={loading || !token}
            className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading...</div>}>
      <ResetForm />
    </Suspense>
  );
}
