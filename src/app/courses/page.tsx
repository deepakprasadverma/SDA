import React from "react";
import { prisma } from "@/lib/prisma";
import { CatalogExplorer } from "@/components/CatalogExplorer";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Courses & Training Programs",
  description:
    "Explore structured certification courses, practical training tracks, and placement preparation bundles.",
};

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  let courses: Awaited<ReturnType<typeof prisma.course.findMany<{ include: { category: true; instructor: true } }>>> = [];
  let categories: Awaited<ReturnType<typeof prisma.category.findMany>> = [];

  try {
    [courses, categories] = await Promise.all([
      prisma.course.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { enrolledCount: "desc" },
        include: { category: true, instructor: true },
      }),
      prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    ]);
  } catch {
    courses = [];
    categories = [];
  }

  return (
    <CatalogExplorer
      courses={courses}
      categories={categories}
      initialQuery={q || ""}
      heading="All Courses & Internship Programs"
      subheading="Practical, mentor-reviewed training programs built for college students and job seekers."
    />
  );
}
