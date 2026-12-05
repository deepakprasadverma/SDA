import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession, isAdminRole } from "@/lib/auth";
import { generateLorPdf } from "@/lib/pdf";
import { generateCode } from "@/lib/format";
import { ensureTasksForCourse } from "@/lib/tasks";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ enrollmentId: string }> }
) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { enrollmentId } = await context.params;
    const enrollment = await prisma.enrollment.findUnique({
      where: { id: enrollmentId },
      include: { user: true, course: true },
    });

    if (!enrollment) {
      return NextResponse.json({ error: "Enrollment not found" }, { status: 404 });
    }

    if (enrollment.userId !== session.user.id && !isAdminRole(session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const tasks = await ensureTasksForCourse(
      enrollment.courseId,
      enrollment.course.title,
      enrollment.course.durationMonths
    );
    const submissions = await prisma.taskSubmission.findMany({
      where: {
        userId: enrollment.userId,
        courseId: enrollment.courseId,
        status: "APPROVED",
      },
    });

    const completedTaskIds = new Set(submissions.map((s) => s.taskId));
    const allTasksCompleted =
      tasks.length > 0 && tasks.every((t) => completedTaskIds.has(t.id));

    if (!allTasksCompleted && enrollment.status !== "COMPLETED") {
      return NextResponse.json(
        {
          error:
            "Complete all sequential internship tasks first to unlock your Letter of Recommendation (LOR).",
        },
        { status: 403 }
      );
    }

    let lorCode = enrollment.lorCode;
    if (!lorCode) {
      lorCode = generateCode("LOR-2026", 6);
      await prisma.enrollment.update({
        where: { id: enrollment.id },
        data: { lorCode },
      });
    }

    const bestSubs = submissions.filter((s) => s.isBest);
    const avgScore =
      bestSubs.length > 0
        ? bestSubs.reduce((sum, s) => sum + (s.marksAwarded / Math.max(1, s.maxMarks)) * 100, 0) /
          bestSubs.length
        : 92.5;

    const pdfBytes = await generateLorPdf({
      lorCode,
      studentName: enrollment.user.name,
      college: enrollment.user.college,
      branch: enrollment.user.branch,
      courseTitle: enrollment.course.title,
      durationMonths: enrollment.course.durationMonths,
      averageScorePercent: avgScore,
      completedAt: enrollment.completedAt || new Date(),
    });

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${lorCode}.pdf"`,
      },
    });
  } catch (err) {
    console.error("LOR PDF error:", err);
    return NextResponse.json({ error: "Failed to generate LOR" }, { status: 500 });
  }
}
