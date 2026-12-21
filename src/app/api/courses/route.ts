import { NextRequest, NextResponse } from "next/server";
import { CourseLevel, CourseStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("q")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const level = searchParams.get("level")?.trim() || "";
    const duration = searchParams.get("duration")?.trim() || "";
    const maxPrice = searchParams.get("maxPrice")?.trim() || "";
    const featured = searchParams.get("featured");
    const sort = searchParams.get("sort") || "popular";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const pageSize = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 12)));

    const where: Prisma.CourseWhereInput = {
      status: CourseStatus.PUBLISHED,
    };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { shortDescription: { contains: search, mode: "insensitive" } },
        { category: { name: { contains: search, mode: "insensitive" } } },
        { instructor: { name: { contains: search, mode: "insensitive" } } },
      ];
    }

    if (category && category !== "all") {
      where.category = { slug: category };
    }

    if (level && level !== "all" && Object.values(CourseLevel).includes(level as CourseLevel)) {
      where.level = level as CourseLevel;
    }

    if (duration && duration !== "all") {
      where.durationMonths = Number(duration);
    }

    if (maxPrice && !Number.isNaN(Number(maxPrice))) {
      where.discountPrice = { lte: Number(maxPrice) };
    }

    if (featured === "true") {
      where.isFeatured = true;
    }

    let orderBy: Prisma.CourseOrderByWithRelationInput = { enrolledCount: "desc" };
    if (sort === "price-asc") orderBy = { discountPrice: "asc" };
    else if (sort === "price-desc") orderBy = { discountPrice: "desc" };
    else if (sort === "rating") orderBy = { rating: "desc" };
    else if (sort === "newest") orderBy = { createdAt: "desc" };

    const [total, courses, categories] = await Promise.all([
      prisma.course.count({ where }),
      prisma.course.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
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
      prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    ]);

    return NextResponse.json(
      {
        courses,
        categories,
        pagination: {
          total,
          page,
          pageSize,
          totalPages: Math.max(1, Math.ceil(total / pageSize)),
        },
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (err) {
    console.error("Courses fetch error:", err);
    return NextResponse.json({ error: "Failed to load courses" }, { status: 500 });
  }
}
