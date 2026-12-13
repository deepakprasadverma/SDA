import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { generateCode } from "@/lib/format";
import { sendTemplatedNotification } from "@/lib/notifications";
import { ensureTasksForCourse } from "@/lib/tasks";

const submitTaskSchema = z.object({
  action: z.enum(["SUBMIT", "MARK_VIDEO_WATCHED"]).default("SUBMIT"),
  courseId: z.string().min(1),
  taskId: z.string().min(1),
  subtaskCode: z.string().min(1).default("A"),
  submissionUrl: z.string().url("Please enter a valid GitHub/Drive/Project URL").optional(),
  liveUrl: z.string().optional(),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = session.user.id;

    const body = await req.json();
    const parsed = submitTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid task submission" },
        { status: 400 }
      );
    }

    const { action, courseId, taskId, subtaskCode, submissionUrl, liveUrl, notes } = parsed.data;

    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
      include: { course: true, user: true },
    });
    if (!enrollment) {
      return NextResponse.json(
        { error: "You must enroll in this internship before accessing tasks." },
        { status: 403 }
      );
    }

    if (action === "MARK_VIDEO_WATCHED") {
      const watched = new Set(enrollment.watchedTaskIds || []);
      watched.add(taskId);
      const updated = await prisma.enrollment.update({
        where: { id: enrollment.id },
        data: { watchedTaskIds: Array.from(watched) },
      });
      return NextResponse.json({
        watchedTaskIds: updated.watchedTaskIds,
        message: "Task tutorial video marked as watched.",
      });
    }

    if (!submissionUrl) {
      return NextResponse.json(
        { error: "Please enter a valid GitHub/Drive/Project URL" },
        { status: 400 }
      );
    }

    const tasks = await ensureTasksForCourse(
      courseId,
      enrollment.course.title,
      enrollment.course.durationMonths
    );
    const targetTask = tasks.find((t) => t.id === taskId);
    if (!targetTask) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    // Strict sequential check: all prior tasks must have at least one APPROVED submission
    const existingApproved = await prisma.taskSubmission.findMany({
      where: { userId, courseId, status: "APPROVED" },
    });
    const completedTaskIds = new Set(existingApproved.map((s) => s.taskId));

    const incompletePrev = tasks.find(
      (t) => t.taskNumber < targetTask.taskNumber && !completedTaskIds.has(t.id)
    );
    if (incompletePrev) {
      return NextResponse.json(
        {
          error: `Task ${targetTask.taskNumber} is locked! Complete Task ${incompletePrev.taskNumber} first.`,
        },
        { status: 403 }
      );
    }

    // Compute deadline penalty/bonus vs enrollment date
    const daysElapsed = Math.floor(
      (Date.now() - enrollment.enrolledAt.getTime()) / (1000 * 60 * 60 * 24)
    );
    let penaltyApplied = "No penalty (Early/On-time)";
    let scoreFactor = 0.96;
    let bonusPoints = targetTask.bonusPoints;

    if (daysElapsed > targetTask.hardDeadlineDays + 7) {
      penaltyApplied = "25% late penalty";
      scoreFactor = 0.72;
      bonusPoints = 0;
    } else if (daysElapsed > targetTask.hardDeadlineDays) {
      penaltyApplied = "10% late penalty";
      scoreFactor = 0.86;
      bonusPoints = 0;
    } else if (daysElapsed > targetTask.softDeadlineDays) {
      penaltyApplied = "No penalty";
      scoreFactor = 0.92;
      bonusPoints = Math.round(targetTask.bonusPoints / 2);
    }

    const subtasksList = Array.isArray(targetTask.subtasks)
      ? (targetTask.subtasks as { code: string; maxMarks: number }[])
      : [];
    const matchedSubtask = subtasksList.find((s) => s.code === subtaskCode);
    const maxMarks = matchedSubtask?.maxMarks || targetTask.maxMarks;
    const marksAwarded = Number((maxMarks * scoreFactor).toFixed(2));

    // Mark prior submissions for same task+subtask as not best
    await prisma.taskSubmission.updateMany({
      where: { userId, taskId, subtaskCode },
      data: { isBest: false },
    });

    const submission = await prisma.taskSubmission.create({
      data: {
        userId,
        courseId,
        taskId,
        subtaskCode,
        submissionUrl: submissionUrl.trim(),
        liveUrl: liveUrl?.trim() || null,
        notes: notes?.trim() || null,
        marksAwarded,
        maxMarks,
        bonusPoints,
        penaltyApplied,
        status: "APPROVED",
        isBest: true,
        feedback: `Verified submission for ${targetTask.title} (${subtaskCode}). Next milestone unlocked!`,
      },
    });

    // Check if ALL tasks in this course are now completed
    completedTaskIds.add(taskId);
    const completedCount = tasks.filter((t) => completedTaskIds.has(t.id)).length;
    const allCompleted = completedCount === tasks.length;
    const newProgress = Math.max(
      enrollment.progressPercent,
      Math.round((completedCount / tasks.length) * 100)
    );

    let certificateIssued = null;
    if (allCompleted) {
      const lorCode = enrollment.lorCode || generateCode("LOR-2026", 6);
      await prisma.enrollment.update({
        where: { id: enrollment.id },
        data: {
          progressPercent: 100,
          status: "COMPLETED",
          completedAt: enrollment.completedAt || new Date(),
          lorCode,
        },
      });

      const existingCert = await prisma.certificate.findFirst({
        where: { userId, courseId, isValid: true },
      });

      if (!existingCert) {
        const certificateCode = generateCode("CERT-2026", 6);
        certificateIssued = await prisma.certificate.create({
          data: {
            certificateCode,
            userId,
            courseId,
            studentName: enrollment.user.name,
            courseTitle: enrollment.course.title,
            durationText: `${enrollment.course.durationMonths} ${
              enrollment.course.durationMonths === 1 ? "Month" : "Months"
            } (${enrollment.course.totalHours} Hours)`,
            grade: "A+",
            isDemo: false,
            isValid: true,
          },
        });

        await sendTemplatedNotification({
          templateKey: "CERTIFICATE_ISSUED_EMAIL",
          channel: "EMAIL",
          recipient: enrollment.user.email,
          variables: {
            name: enrollment.user.name,
            courseTitle: enrollment.course.title,
            certificateCode,
          },
        });
      }
    } else {
      await prisma.enrollment.update({
        where: { id: enrollment.id },
        data: { progressPercent: newProgress },
      });
    }

    return NextResponse.json({
      submission,
      allCompleted,
      certificateIssued,
      message: allCompleted
        ? "All tasks completed! Your LOR and Completion Certificate are now unlocked."
        : `Task ${targetTask.taskNumber} (${subtaskCode}) completed! Next task is now unlocked.`,
    });
  } catch (err) {
    console.error("Task submission error:", err);
    return NextResponse.json({ error: "Failed to submit task" }, { status: 500 });
  }
}
