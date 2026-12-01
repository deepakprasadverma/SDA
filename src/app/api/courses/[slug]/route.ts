import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const course = await prisma.course.findUnique({
      where: { slug },
      include: {
        category: true,
        instructor: true,
        modules: {
          orderBy: { sortOrder: "asc" },
          include: {
            lessons: {
              orderBy: { sortOrder: "asc" },
              select: {
                id: true,
                title: true,
                type: true,
                durationMinutes: true,
                isFreePreview: true,
                sortOrder: true,
              },
            },
          },
        },
        reviews: {
          where: { isApproved: true },
          orderBy: { createdAt: "desc" },
          include: {
            user: { select: { name: true, college: true } },
          },
        },
      },
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const related = await prisma.course.findMany({
      where: {
        categoryId: course.categoryId,
        id: { not: course.id },
        status: "PUBLISHED",
      },
      take: 3,
      include: { category: true, instructor: true },
    });

    return NextResponse.json({ course, related });
  } catch (err) {
    console.error("Course detail error:", err);
    return NextResponse.json({ error: "Failed to load course" }, { status: 500 });
  }
}

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5, "Review must be at least 5 characters").max(1000),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Sign in to submit a review" }, { status: 401 });
    }

    const { slug } = await context.params;
    const course = await prisma.course.findUnique({ where: { slug } });
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid review" },
        { status: 400 }
      );
    }

    const review = await prisma.review.upsert({
      where: {
        courseId_userId: {
          courseId: course.id,
          userId: session.user.id,
        },
      },
      update: {
        rating: parsed.data.rating,
        comment: parsed.data.comment.trim(),
      },
      create: {
        courseId: course.id,
        userId: session.user.id,
        rating: parsed.data.rating,
        comment: parsed.data.comment.trim(),
      },
    });

    const stats = await prisma.review.aggregate({
      where: { courseId: course.id, isApproved: true },
      _avg: { rating: true },
      _count: true,
    });

    await prisma.course.update({
      where: { id: course.id },
      data: {
        rating: Number((stats._avg.rating || course.rating).toFixed(1)),
        reviewCount: stats._count,
      },
    });

    return NextResponse.json({ review });
  } catch (err) {
    console.error("Review creation error:", err);
    return NextResponse.json({ error: "Could not save review" }, { status: 500 });
  }
}
