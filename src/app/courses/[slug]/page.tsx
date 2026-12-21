import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  FileCheck2,
  PlayCircle,
  Star,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate, formatINR } from "@/lib/format";
import { SITE_CONFIG } from "@/config/site";
import { absoluteUrl, buildBreadcrumbSchema, buildCourseSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { CourseCard } from "@/components/CourseCard";
import { CourseReviewForm, EnrollButton } from "@/components/CourseDetailActions";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await prisma.course.findUnique({
    where: { slug },
    select: {
      title: true,
      shortDescription: true,
      durationMonths: true,
      totalHours: true,
      discountPrice: true,
      category: { select: { name: true } },
    },
  });

  if (!course) return { title: "Internship Program" };

  const title = `${course.title} (${course.durationMonths}-Month Internship)`;
  const feeText = course.discountPrice > 0 ? `₹${course.discountPrice}` : SITE_CONFIG.trial.badgeText;
  const description = `${course.shortDescription} ${course.totalHours} hours in ${course.category.name} — ${feeText}.`;

  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(`/courses/${slug}`) },
    openGraph: {
      title,
      description,
      url: absoluteUrl(`/courses/${slug}`),
      type: "website",
    },
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      category: true,
      instructor: true,
      modules: {
        orderBy: { sortOrder: "asc" },
        include: {
          lessons: { orderBy: { sortOrder: "asc" } },
        },
      },
      reviews: {
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true, college: true } } },
      },
    },
  });

  if (!course) notFound();

  const related = await prisma.course.findMany({
    where: {
      categoryId: course.categoryId,
      id: { not: course.id },
      status: "PUBLISHED",
    },
    take: 3,
    include: { category: true, instructor: true },
  });

  return (
    <div className="bg-[#F8FAFC] pb-16">
      <JsonLd
        data={[
          buildCourseSchema(course),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Internships", path: "/internships" },
            { name: course.title, path: `/courses/${course.slug}` },
          ]),
        ]}
      />
      {/* Light lavender-blue hero header matching Codec style */}
      <section className="bg-gradient-to-br from-[#EEF4FF] via-[#EEF4FF] to-[#EAF5FF] text-slate-900 py-12 border-b border-blue-100">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Link href="/internships" className="text-brand-700 font-semibold hover:underline">
                Internships
              </Link>
              <span className="text-slate-600">/</span>
              <span className="rounded-full bg-blue-100 px-3 py-1 font-semibold text-brand-700">
                {course.category.name}
              </span>
              <span className="rounded-full bg-white border border-blue-200 px-3 py-1 font-semibold text-slate-700">
                {course.level}
              </span>
            </div>

            <h1 className="font-heading text-2xl sm:text-4xl font-bold leading-tight">
              {course.title}
            </h1>
            <p className="text-slate-700 text-sm sm:text-base max-w-3xl">
              {course.shortDescription}
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs sm:text-sm text-slate-700">
              {course.reviewCount > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-amber-600 font-semibold">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                  {course.rating.toFixed(1)} ({course.reviewCount} reviews)
                </span>
              ) : (
                <span className="text-slate-600 font-medium">
                  No reviews yet. Be the first to review
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-brand-600" />
                {course.enrolledCount === 0
                  ? "0 enrolled so far"
                  : `${course.enrolledCount} learners enrolled`}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-brand-600" />
                {course.durationMonths} {course.durationMonths === 1 ? "Month" : "Months"} •{" "}
                {course.totalHours} Hours
              </span>
            </div>

            <p className="text-xs text-slate-600 pt-1">
              Instructor:{" "}
              <Link
                href={`/instructors/${course.instructor.slug}`}
                className="text-brand-700 font-semibold hover:underline"
              >
                {course.instructor.name} ({course.instructor.title})
              </Link>
            </p>
          </div>

          {/* Floating Enrollment Card */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white text-slate-900 overflow-hidden shadow-card">
            <div className="aspect-[16/9] bg-[#F8FAFC] border-b border-slate-200">
              <img
                src={course.thumbnailUrl || `/images/domains/${course.category.slug}.svg`}
                alt={`${course.category.name} — ${course.title}`}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 space-y-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                {course.discountPrice === 0 ? (
                  <span className="font-heading text-2xl font-extrabold text-emerald-700">
                    {SITE_CONFIG.trial.badgeText}
                  </span>
                ) : (
                  <span className="font-heading text-3xl font-extrabold text-slate-900">
                    {formatINR(course.discountPrice)}
                  </span>
                )}
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  {SITE_CONFIG.trial.refundPolicySummary}
                </span>
              </div>
              {course.strikePrice > course.discountPrice && (
                <p className="text-sm font-semibold text-slate-800">
                  Original fee: {formatINR(course.strikePrice)}
                </p>
              )}
              <p className="text-xs text-slate-600">
                {course.discountPrice === 0
                  ? SITE_CONFIG.trial.endDate
                    ? `Trial ends ${SITE_CONFIG.trial.endDate} • Instant Offer Letter & Tasks`
                    : "Limited-time trial offer • Instant Offer Letter & Tasks"
                  : "+ 18% GST invoice at checkout • 100% money back within 7 days"}
              </p>
            </div>

            <EnrollButton
              course={{
                id: course.id,
                slug: course.slug,
                title: course.title,
                categoryName: course.category.name,
                durationMonths: course.durationMonths,
                strikePrice: course.strikePrice,
                discountPrice: course.discountPrice,
                instructorName: course.instructor.name,
              }}
            />

            <ul className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-200">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                1. Instant course unlock + Offer Letter PDF download
              </li>
              <li className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-brand-600 shrink-0" />
                2. Sequential Tasks (Task 1 → 2 → 3 → 4)
              </li>
              <li className="flex items-center gap-2">
                <Award className="h-4 w-4 text-amber-500 shrink-0" />
                3. LOR PDF &amp; QR-Verified Completion Certificate
              </li>
            </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          {/* Overview & Outcomes */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-4">
            <h2 className="font-heading text-xl font-bold text-slate-900">Program Overview</h2>
            <p className="text-sm text-slate-700 leading-relaxed">{course.description}</p>

            {course.outcomes.length > 0 && (
              <div className="pt-4 border-t border-slate-200">
                <h3 className="font-heading text-sm font-bold text-slate-900 mb-3">
                  What You Will Build &amp; Achieve
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {course.outcomes.map((o) => (
                    <div key={o} className="flex items-start gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{o}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Sequential Internship Task Journey */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-4">
            <h2 className="font-heading text-xl font-bold text-slate-900">
              Sequential Internship Workflow
            </h2>
            <p className="text-xs text-slate-600">
              Tasks unlock strictly in order inside your Student Portal — complete each task to
              unlock the next milestone.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              {[
                { step: "Step 1", title: "Enroll & Offer Letter", desc: "Course unlocks + Offer Letter PDF opens immediately." },
                { step: "Step 2", title: "Task 1 & Task 2", desc: "Setup, architecture & core module labs." },
                { step: "Step 3", title: "Task 3 & Task 4", desc: "Capstone integration, deployment & report." },
                { step: "Step 4", title: "LOR & Certificate", desc: "Download official LOR + QR-verified Certificate." },
              ].map((s) => (
                <div key={s.step} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600">
                    {s.step}
                  </span>
                  <p className="font-heading font-bold text-slate-900 mt-1">{s.title}</p>
                  <p className="text-slate-600 mt-1">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Syllabus */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-slate-900">
                Syllabus &amp; Curriculum
              </h2>
              <span className="text-xs text-slate-600">
                {course.modules.length} Modules • {course.totalHours} Hours
              </span>
            </div>

            {course.modules.length === 0 ? (
              <p className="text-sm text-slate-600">
                Full structured curriculum unlocks immediately upon enrollment in the Student Portal.
              </p>
            ) : (
              <div className="space-y-4">
                {course.modules.map((mod) => (
                  <div key={mod.id} className="rounded-xl border border-slate-200 overflow-hidden">
                    <div className="bg-[#F8FAFC] px-4 py-3 font-heading text-sm font-bold text-slate-900 flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-brand-600" />
                      {mod.title}
                    </div>
                    <ul className="divide-y divide-slate-200 bg-white">
                      {mod.lessons.map((lesson) => (
                        <li
                          key={lesson.id}
                          className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-2.5 text-slate-700">
                            <PlayCircle className="h-4 w-4 text-brand-500 shrink-0" />
                            <span>{lesson.title}</span>
                            {lesson.isFreePreview && (
                              <span className="rounded-full bg-brand-500/15 px-2 py-0.5 text-[10px] font-semibold text-brand-600">
                                Preview
                              </span>
                            )}
                          </div>
                          <span className="text-slate-600 shrink-0">
                            {lesson.type} • {lesson.durationMinutes}m
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Instructor Profile Card */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <h2 className="font-heading text-xl font-bold text-slate-900 mb-4">Your Instructor</h2>
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white font-heading text-xl font-bold shrink-0">
                {course.instructor.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="space-y-1.5">
                <Link
                  href={`/instructors/${course.instructor.slug}`}
                  className="font-heading text-lg font-bold text-slate-900 hover:text-brand-600"
                >
                  {course.instructor.name}
                </Link>
                <p className="text-xs font-semibold text-brand-600">{course.instructor.title}</p>
                <p className="text-sm text-slate-600 leading-relaxed">{course.instructor.bio}</p>
                <div className="pt-1 flex flex-wrap gap-2 text-xs text-slate-600">
                  <span>{course.instructor.experienceYears}+ yrs experience</span>
                  <span>•</span>
                  <span>
                    {course.instructor.totalStudents === 0
                      ? "0 mentored so far"
                      : `${course.instructor.totalStudents.toLocaleString("en-IN")} mentored`}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Reviews */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-5">
            <h2 className="font-heading text-xl font-bold text-slate-900">
              Reviews &amp; Ratings ({course.reviews.length})
            </h2>
            <CourseReviewForm slug={course.slug} />
            <div className="space-y-3">
              {course.reviews.length === 0 ? (
                <p className="text-sm text-slate-600">
                  No written reviews yet. Be the first enrolled student to leave feedback!
                </p>
              ) : (
                course.reviews.map((rev) => (
                  <div key={rev.id} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900">
                        {rev.user.name} {rev.user.college ? `• ${rev.user.college}` : ""}
                      </span>
                      <span className="text-slate-600">{formatDate(rev.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-0.5 my-1.5">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                      ))}
                    </div>
                    <p className="text-sm text-slate-700">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Sidebar prerequisites */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-3">
            <h3 className="font-heading text-base font-bold text-slate-900">Prerequisites</h3>
            <ul className="space-y-2 text-xs text-slate-600">
              {course.prerequisites.map((p) => (
                <li key={p} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-brand-600 shrink-0 mt-0.5" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* Related Courses */}
      {related.length > 0 && (
        <section className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 mt-14">
          <h2 className="font-heading text-2xl font-bold text-slate-900 mb-6">
            Related Programs in {course.category.name}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
