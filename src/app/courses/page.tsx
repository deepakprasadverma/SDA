import React from "react";
import { prisma } from "@/lib/prisma";
import { CatalogExplorer } from "@/components/CatalogExplorer";

export const revalidate = 60;

export const metadata = {
  title: "Courses & Training Programs",
  description:
    "Explore structured certification courses, practical training tracks, and placement preparation bundles.",
};

export default async function CoursesPage() {
  let courses: {
    id: string;
    title: string;
    slug: string;
    shortDescription: string;
    thumbnailUrl: string | null;
    level: string;
    durationMonths: number;
    totalHours: number;
    strikePrice: number;
    discountPrice: number;
    rating: number;
    reviewCount: number;
    enrolledCount: number;
    category: { name: string; slug: string };
    instructor: { name: string; slug: string };
  }[] = [];
  let categories: { id: string; name: string; slug: string }[] = [];

  try {
    [courses, categories] = await Promise.all([
      prisma.course.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { enrolledCount: "desc" },
        select: {
          id: true,
          title: true,
          slug: true,
          shortDescription: true,
          thumbnailUrl: true,
          level: true,
          durationMonths: true,
          totalHours: true,
          strikePrice: true,
          discountPrice: true,
          rating: true,
          reviewCount: true,
          enrolledCount: true,
          category: { select: { name: true, slug: true } },
          instructor: { select: { name: true, slug: true } },
        },
      }),
      prisma.category.findMany({
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true, slug: true },
      }),
    ]);
  } catch {
    courses = [];
    categories = [];
  }

  return (
    <CatalogExplorer
      courses={courses}
      categories={categories}
      heading="All Courses & Internship Programs"
      subheading="Practical, mentor-reviewed training programs built for college students and job seekers."
    />
  );
}
