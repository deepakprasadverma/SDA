import React from "react";
import { prisma } from "@/lib/prisma";
import { CatalogExplorer } from "@/components/CatalogExplorer";

export const revalidate = 60;

export const metadata = {
  title: "Online Internships (1, 2 & 3 Months)",
  description:
    "Browse 50+ mentored online internships across Web Dev, Python, Java, AI, Data Science, Cloud, Cyber Security, MERN, EV, VLSI, Robotics, and Design.",
};

export default async function InternshipsPage() {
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
        where: { status: "PUBLISHED", isInternship: true },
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
      heading="Online Internships Across 16+ Domains"
      subheading="Filter by 1, 2, or 3-month duration, skill level, category, and student budget."
    />
  );
}
