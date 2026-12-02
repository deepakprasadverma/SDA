"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { UserPlus } from "lucide-react";

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const initialRef = params.get("ref") || "";

  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    phone: "",
    college: "",
    year: "3rd Year",
    branch: "",
    password: "",
    referralCode: initialRef,
    consentAccepted: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setLoading(false);
      setError(data.error || "Registration failed");
      return;
    }

    await signIn("credentials", {
      redirect: false,
      identifier: form.email,
      password: form.password,
    });
    setLoading(false);
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="min-h-[80vh] bg-[#0B0D11] py-12 px-4 flex items-center justify-center">
      <div className="w-full max-w-2xl rounded-3xl border border-[#242936] bg-[#12151C] p-6 sm:p-10 shadow-card space-y-6">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-400">
            <UserPlus className="h-3.5 w-3.5" /> Student Onboarding
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-50">
            Student Registration
          </h1>
          <p className="text-sm text-slate-400">
            Create your account to enroll in internships, track lessons, and earn certificates.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/15 px-4 py-3 text-xs font-medium text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ananya Verma"
                className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Username *</label>
              <input
                required
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="ananya_verma"
                className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email *</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@college.edu"
                className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Phone / WhatsApp *
              </label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98XXXXXXXX"
                className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                College / University *
              </label>
              <input
                required
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
                placeholder="National Institute of Technology"
                className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Year *</label>
              <select
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm bg-[#12151C]"
              >
                <option>1st Year</option>
                <option>2nd Year</option>
                <option>3rd Year</option>
                <option>Final Year</option>
                <option>Graduate / Job Seeker</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Branch / Department *
              </label>
              <input
                required
                value={form.branch}
                onChange={(e) => setForm({ ...form, branch: e.target.value })}
                placeholder="Computer Science / ECE / Mechanical"
                className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Password *
              </label>
              <input
                required
                type="password"
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min. 6 characters"
                className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Referral Code (Optional)
            </label>
            <input
              value={form.referralCode}
              onChange={(e) => setForm({ ...form, referralCode: e.target.value })}
              placeholder="e.g. ANANYA250"
              className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-400 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={form.consentAccepted}
              onChange={(e) => setForm({ ...form, consentAccepted: e.target.checked })}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600"
            />
            <span>
              I agree to the{" "}
              <Link href="/terms" className="text-brand-600 underline">
                Terms &amp; Conditions
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="text-brand-600 underline">
                Privacy Policy
              </Link>{" "}
              (GDPR data processing consent).
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {loading ? "Creating Account..." : "Complete Registration"}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400">
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-brand-600 hover:underline">
            Sign in instead
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading registration form...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
