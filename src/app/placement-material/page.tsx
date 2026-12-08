import React from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/format";
import { EnrollButton } from "@/components/CourseDetailActions";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Placement Material Bundle",
  description:
    "Complete placement preparation digital bundle: DSA sheets, ATS resume templates, core CS notes, and interview guides.",
};

export default async function PlacementMaterialPage() {
  let bundle = null;
  try {
    bundle = await prisma.course.findFirst({
      where: { isBundle: true, status: "PUBLISHED" },
      include: { category: true, instructor: true },
    });
  } catch {
    bundle = null;
  }

  return (
    <div className="py-14 bg-[#0B0D11]">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-8">
        <div className="rounded-3xl border border-[#242936] bg-[#12151C] p-8 sm:p-10 shadow-card grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-400">
              <FileText className="h-3.5 w-3.5" /> Digital Placement Kit
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-50">
              {bundle?.title || "Complete Placement Material & Interview Prep Bundle"}
            </h1>
            <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
              {bundle?.description ||
                "Curated DSA roadmaps, SQL/DBMS/OS/CN quick-reference sheets, ATS resume templates, and HR interview frameworks."}
            </p>
            <ul className="space-y-2 text-sm text-slate-300">
              {[
                "500+ topic-wise DSA & coding pattern sheets",
                "ATS-friendly resume templates + GitHub portfolio checklist",
                "DBMS, OS, Computer Networks & OOPs interview revision notes",
                "Instant Student Portal access after checkout",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-brand-500/20 bg-brand-500/10 p-6 space-y-5">
            <div className="flex items-center gap-2 text-brand-400 font-semibold text-xs">
              <BookOpen className="h-4 w-4" /> Instant Digital Delivery
            </div>
            <div>
              <div className="flex items-baseline gap-3">
                {bundle?.discountPrice === 0 ? (
                  <span className="font-heading text-3xl font-extrabold text-emerald-400">
                    FREE <span className="text-sm font-normal text-slate-400">(₹0)</span>
                  </span>
                ) : (
                  <span className="font-heading text-3xl font-extrabold text-slate-50">
                    {formatINR(bundle?.discountPrice ?? 0)}
                  </span>
                )}
                <span className="text-sm text-slate-400 line-through">
                  {formatINR(bundle?.strikePrice ?? 1999)}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {bundle?.discountPrice === 0
                  ? "100% Free Instant Access in Student Portal"
                  : "One-time access • GST invoice included"}
              </p>
            </div>
            {bundle ? (
              <EnrollButton
                course={{
                  id: bundle.id,
                  slug: bundle.slug,
                  title: bundle.title,
                  categoryName: bundle.category.name,
                  durationMonths: bundle.durationMonths,
                  strikePrice: bundle.strikePrice,
                  discountPrice: bundle.discountPrice,
                  instructorName: bundle.instructor.name,
                }}
              />
            ) : (
              <Link
                href="/courses"
                className="block w-full text-center rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white"
              >
                Browse All Courses
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
