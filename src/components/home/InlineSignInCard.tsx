"use client";

import React, { useState } from "react";
import Link from "next/link";
import { getSession, signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, UserCheck } from "lucide-react";

export function InlineSignInCard() {
  const { data: session } = useSession();
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await signIn("credentials", {
      redirect: false,
      identifier,
      password,
      rememberMe: String(rememberMe),
    });
    setLoading(false);

    if (res?.error) {
      setError(res.error);
      return;
    }
    const updatedSession = await getSession();
    const role = updatedSession?.user?.role;
    router.push(role === "ADMIN" || role === "SUPER_ADMIN" ? "/admin" : "/dashboard");
    router.refresh();
  };

  if (session?.user) {
    return (
      <div className="rounded-3xl border border-blue-200 bg-gradient-to-r from-purple-50 via-indigo-50 to-sky-50 p-6 sm:p-8 shadow-soft flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white">
            <UserCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Signed In
            </p>
            <h3 className="font-heading text-xl font-bold text-slate-900">
              Welcome back, {session.user.name}
            </h3>
            <p className="text-sm text-slate-600">
              Jump straight to your enrolled internships, sequential tasks, and certificates.
            </p>
          </div>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Open Student Portal <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-[#EEF4FF] via-white to-[#F0F7FF] p-6 sm:p-8 shadow-card grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-5 space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-brand-700">
          <Lock className="h-3.5 w-3.5" /> Student Portal Access
        </span>
        <h2 className="font-heading text-2xl font-bold text-slate-900">
          Sign in to Continue Learning
        </h2>
        <p className="text-sm text-slate-600">
          Access video lessons, submit capstone projects, track referral earnings, and download
          your QR-verified internship certificates.
        </p>
        <p className="text-xs text-slate-600">
          New learner?{" "}
          <Link href="/register" className="font-semibold text-brand-600 hover:underline">
            Create your free student account →
          </Link>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-4">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="home-identifier" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email or Username
            </label>
            <input
              id="home-identifier"
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </div>
          <div>
            <label htmlFor="home-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <input
              id="home-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            Remember me
          </label>
          <div className="flex items-center gap-4 text-xs">
            <Link href="/forgot-password" className="font-medium text-brand-600 hover:underline">
              Forgot Password?
            </Link>
            <Link href="/register" className="font-semibold text-slate-700 hover:text-brand-600">
              Register
            </Link>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60 transition-colors"
        >
          {loading ? "Signing in..." : "Sign In to Dashboard"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
