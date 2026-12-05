import React from "react";
import { prisma } from "@/lib/prisma";
import { CatalogExplorer } from "@/components/CatalogExplorer";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Online Internships (1, 2 & 3 Months)",
  description:
    "Browse 50+ mentored online internships across Web Dev, Python, Java, AI, Data Science, Cloud, Cyber Security, MERN, EV, VLSI, Robotics, and Design.",
};

export default async function InternshipsPage({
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
        where: { status: "PUBLISHED", isInternship: true },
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
      heading="Online Internships Across 16+ Domains"
      subheading="Filter by 1, 2, or 3-month duration, skill level, category, and student budget."
    />
  );
}
