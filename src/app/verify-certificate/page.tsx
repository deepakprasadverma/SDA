"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, Download, QrCode, Search, XCircle } from "lucide-react";
import { formatDate } from "@/lib/format";

interface VerifiedCert {
  certificateCode: string;
  studentName: string;
  courseTitle: string;
  durationText: string;
  issueDate: string;
  grade: string;
  isDemo: boolean;
  issuedBy: string;
}

function VerifyContent() {
  const params = useSearchParams();
  const initialCode = params.get("code") || "";
  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerifiedCert | null>(null);
  const [error, setError] = useState<string | null>(null);

  const verify = async (targetCode: string) => {
    if (!targetCode.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    const res = await fetch(
      `/api/certificates/verify?code=${encodeURIComponent(targetCode.trim())}`
    );
    const data = await res.json();
    setLoading(false);
    if (!res.ok || !data.verified) {
      setError(data.error || "Certificate could not be verified.");
      return;
    }
    setResult(data.certificate);
  };

  useEffect(() => {
    if (initialCode) verify(initialCode);
  }, [initialCode]);

  return (
    <div className="min-h-[75vh] bg-[#F8F7FC] py-14 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white">
            <QrCode className="h-6 w-6" />
          </div>
          <h1 className="font-heading text-3xl font-bold text-slate-900">
            Verify Internship Certificate
          </h1>
          <p className="text-sm text-slate-600">
            Enter a Certificate ID (try <code className="font-mono text-brand-600">CERT-2026-DEMO01</code>) to verify authenticity in real time.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            verify(code);
          }}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-600 absolute left-3.5 top-3.5" />
            <input
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter Certificate ID e.g. CERT-2026-DEMO01"
              className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm uppercase font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            {loading ? "Checking..." : "Verify ID"}
          </button>
        </form>

        {error && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/15 p-6 flex items-start gap-3">
            <XCircle className="h-6 w-6 text-red-600 shrink-0" />
            <div>
              <h2 className="font-heading text-base font-bold text-red-700">
                Verification Failed
              </h2>
              <p className="text-xs text-red-700 mt-1">{error}</p>
            </div>
          </div>
        )}

        {result && (
          <div className="rounded-2xl border-2 border-emerald-500/30 bg-white p-6 sm:p-8 shadow-card space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2.5 text-emerald-700">
                <BadgeCheck className="h-6 w-6" />
                <span className="font-heading text-lg font-bold">Valid Verified Credential</span>
              </div>
              {result.isDemo && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                  SAMPLE RECORD
                </span>
              )}
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-slate-600">Certificate ID</dt>
                <dd className="font-mono font-bold text-slate-900">{result.certificateCode}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-600">Student Name</dt>
                <dd className="font-bold text-slate-900">{result.studentName}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-slate-600">Program / Internship</dt>
                <dd className="font-semibold text-brand-600">{result.courseTitle}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-600">Duration</dt>
                <dd className="font-medium text-slate-700">{result.durationText}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-600">Grade &amp; Issue Date</dt>
                <dd className="font-medium text-slate-700">
                  {result.grade} • {formatDate(result.issueDate)}
                </dd>
              </div>
            </dl>

            <a
              href={`/api/certificates/${result.certificateCode}/pdf`}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-700"
            >
              <Download className="h-4 w-4" /> Download Verified PDF
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyCertificatePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading verifier...</div>}>
      <VerifyContent />
    </Suspense>
  );
}
