import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { generateCode } from "@/lib/format";
import { ensureTasksForCourse } from "@/lib/tasks";

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Please sign in or register to enroll for free." },
        { status: 401 }
      );
    }

    const { courseId } = await req.json();
    if (!courseId) {
      return NextResponse.json({ error: "Course ID is required" }, { status: 400 });
    }

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course || course.status !== "PUBLISHED") {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    if (course.discountPrice > 0) {
      return NextResponse.json(
        { error: "This course requires checkout." },
        { status: 400 }
      );
    }

    const existing = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: session.user.id,
          courseId: course.id,
        },
      },
    });

    const enrollment = existing
      ? await prisma.enrollment.update({
          where: { id: existing.id },
          data: {
            offerLetterCode: existing.offerLetterCode || generateCode("OFR-2026", 6),
          },
        })
      : await prisma.enrollment.create({
          data: {
            userId: session.user.id,
            courseId: course.id,
            offerLetterCode: generateCode("OFR-2026", 6),
            status: "ACTIVE",
          },
        });

    if (!existing) {
      await prisma.course.update({
        where: { id: course.id },
        data: { enrolledCount: { increment: 1 } },
      });
    }

    await ensureTasksForCourse(course.id, course.title, course.durationMonths);

    return NextResponse.json({
      enrollment,
      message: "Enrolled for free! Course, Offer Letter, and Task 1 are now unlocked.",
    });
  } catch (err) {
    console.error("Free enrollment error:", err);
    return NextResponse.json({ error: "Failed to complete free enrollment" }, { status: 500 });
  }
}
