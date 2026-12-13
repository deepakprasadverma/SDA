import React from "react";
import { notFound } from "next/navigation";
import { Award, Briefcase, ExternalLink, Star, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CourseCard } from "@/components/CourseCard";

export const revalidate = 60;

export default async function InstructorProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const instructor = await prisma.instructor.findUnique({
    where: { slug },
    include: {
      courses: {
        where: { status: "PUBLISHED" },
        include: { category: true, instructor: true },
      },
    },
  });

  if (!instructor) notFound();

  const realEnrolled = instructor.courses.reduce((sum, c) => sum + c.enrolledCount, 0);
  const realReviews = instructor.courses.reduce((sum, c) => sum + c.reviewCount, 0);

  return (
    <div className="py-12 bg-[#F8FAFC]">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-10">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-soft flex flex-col md:flex-row items-start gap-8">
          <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-brand-600 text-white font-heading text-3xl font-extrabold shrink-0">
            {instructor.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="space-y-3 flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-600">
              Verified Lead Mentor
            </span>
            <h1 className="font-heading text-3xl font-bold text-slate-900">{instructor.name}</h1>
            <p className="text-sm font-semibold text-brand-600">{instructor.title}</p>
            <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
              {instructor.bio}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {instructor.expertise.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-1 text-xs font-semibold text-slate-700"
                >
                  {skill}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Briefcase className="h-4 w-4 text-brand-600" />
                {instructor.experienceYears}+ Years Experience
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-brand-600" />
                {realEnrolled === 0
                  ? "0 enrolled so far"
                  : `${realEnrolled.toLocaleString("en-IN")} Learners Enrolled`}
              </span>
              {realReviews > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-amber-600 font-semibold">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                  {instructor.rating.toFixed(1)} Mentor Rating ({realReviews} reviews)
                </span>
              ) : (
                <span className="text-slate-500">No reviews yet</span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-4 w-4 text-brand-600" />
                {instructor.courses.length} Active Programs
              </span>
            </div>

            <div className="flex items-center gap-3 pt-2">
              {instructor.linkedinUrl && (
                <a
                  href={instructor.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#F8FAFC]"
                >
                  LinkedIn <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {instructor.githubUrl && (
                <a
                  href={instructor.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#F8FAFC]"
                >
                  GitHub <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-heading text-2xl font-bold text-slate-900 mb-6">
            Internships &amp; Courses by {instructor.name}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {instructor.courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
