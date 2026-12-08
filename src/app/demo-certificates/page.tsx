import React from "react";
import Link from "next/link";
import { Award, Download, QrCode } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { BRAND_CONFIG } from "@/config/brand";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Demo Certificates Gallery",
  description: `Preview sample internship and training certificates issued by ${BRAND_CONFIG.name} with downloadable QR-verified PDFs.`,
};

export default async function DemoCertificatesPage() {
  let demoCerts: Awaited<ReturnType<typeof prisma.certificate.findMany>> = [];
  try {
    demoCerts = await prisma.certificate.findMany({
      where: { isDemo: true, isValid: true },
      orderBy: { createdAt: "asc" },
    });
  } catch {
    demoCerts = [];
  }

  return (
    <div className="py-14 bg-[#0B0D11]">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Credential Samples
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-50 mt-1">
              Demo Certificates Gallery
            </h1>
            <p className="text-sm sm:text-base text-slate-400 mt-1">
              Preview our college-valid certificate format, download sample PDFs, or test live QR
              verification.
            </p>
          </div>
          <Link
            href="/verify-certificate"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-xs font-semibold text-white hover:bg-brand-700 shrink-0"
          >
            <QrCode className="h-4 w-4" /> Verify a Certificate ID
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {demoCerts.map((cert) => (
            <div
              key={cert.id}
              className="rounded-2xl border-2 border-brand-500/30 bg-[#12151C] p-6 shadow-card flex flex-col justify-between space-y-5"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#1E2330] pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-brand-600" />
                    <span className="font-heading text-xs font-bold uppercase tracking-wider text-brand-400">
                      {BRAND_CONFIG.name}
                    </span>
                  </div>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                    SAMPLE
                  </span>
                </div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  Certificate of Completion
                </p>
                <h2 className="font-heading text-xl font-bold text-brand-400 mt-1">
                  {cert.studentName}
                </h2>
                <p className="text-sm font-semibold text-slate-50 mt-2">{cert.courseTitle}</p>
                <div className="mt-3 text-xs text-slate-400 space-y-1">
                  <p>Duration: {cert.durationText}</p>
                  <p>Grade: {cert.grade}</p>
                  <p>Issued: {formatDate(cert.issueDate)}</p>
                  <p className="font-mono text-[11px] text-brand-400">ID: {cert.certificateCode}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-[#1E2330]">
                <a
                  href={`/api/certificates/${cert.certificateCode}/pdf`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-2.5 text-xs font-semibold text-white hover:bg-brand-700"
                >
                  <Download className="h-3.5 w-3.5" /> Download PDF
                </a>
                <Link
                  href={`/verify-certificate?code=${cert.certificateCode}`}
                  className="rounded-xl border border-[#242936] px-3.5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-[#0B0D11]"
                >
                  Verify
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
