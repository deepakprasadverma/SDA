import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { generateCode } from "@/lib/format";

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = session.user.id;
    const body = await req.json();
    const action = body.action as string;

    if (action === "TOGGLE_LESSON") {
      const { courseId, lessonId } = body;
      const enrollment = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId, courseId } },
        include: {
          course: {
            include: { modules: { include: { lessons: { select: { id: true } } } } },
          },
        },
      });
      if (!enrollment) {
        return NextResponse.json({ error: "Enrollment not found" }, { status: 404 });
      }

      const allLessonIds = enrollment.course.modules.flatMap((m) =>
        m.lessons.map((l) => l.id)
      );
      const set = new Set(enrollment.completedLessonIds);
      if (set.has(lessonId)) set.delete(lessonId);
      else set.add(lessonId);

      const completedLessonIds = Array.from(set);
      const progressPercent =
        allLessonIds.length > 0
          ? Math.min(100, Math.round((completedLessonIds.length / allLessonIds.length) * 100))
          : 100;

      const updated = await prisma.enrollment.update({
        where: { id: enrollment.id },
        data: {
          completedLessonIds,
          progressPercent,
          status: progressPercent === 100 ? "COMPLETED" : "ACTIVE",
          completedAt: progressPercent === 100 ? new Date() : null,
        },
      });

      return NextResponse.json({ enrollment: updated });
    }

    if (action === "SUBMIT_QUIZ") {
      const { lessonId, courseId, answers } = body as {
        lessonId: string;
        courseId: string;
        answers: Record<string, number>;
      };

      const questions = await prisma.quizQuestion.findMany({ where: { lessonId } });
      if (questions.length === 0) {
        return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
      }

      let score = 0;
      for (const q of questions) {
        if (answers[q.id] === q.correctIndex) score += 1;
      }
      const passed = score / questions.length >= 0.5;

      const attempt = await prisma.quizAttempt.create({
        data: {
          userId,
          lessonId,
          score,
          total: questions.length,
          answers,
          passed,
        },
      });

      if (passed && courseId) {
        const enrollment = await prisma.enrollment.findUnique({
          where: { userId_courseId: { userId, courseId } },
          include: {
            course: {
              include: { modules: { include: { lessons: { select: { id: true } } } } },
            },
          },
        });
        if (enrollment && !enrollment.completedLessonIds.includes(lessonId)) {
          const allLessonIds = enrollment.course.modules.flatMap((m) =>
            m.lessons.map((l) => l.id)
          );
          const completedLessonIds = [...enrollment.completedLessonIds, lessonId];
          const progressPercent =
            allLessonIds.length > 0
              ? Math.min(100, Math.round((completedLessonIds.length / allLessonIds.length) * 100))
              : 100;
          await prisma.enrollment.update({
            where: { id: enrollment.id },
            data: { completedLessonIds, progressPercent },
          });
        }
      }

      return NextResponse.json({ attempt, score, total: questions.length, passed });
    }

    if (action === "SUBMIT_PROJECT") {
      const { courseId, lessonId, title, repoUrl, liveUrl, notes } = body;
      if (!courseId || !title) {
        return NextResponse.json({ error: "Project title is required" }, { status: 400 });
      }

      const submission = await prisma.assignmentSubmission.create({
        data: {
          userId,
          courseId,
          lessonId: lessonId || null,
          title: String(title).trim(),
          repoUrl: repoUrl?.trim() || null,
          liveUrl: liveUrl?.trim() || null,
          notes: notes?.trim() || null,
        },
      });

      return NextResponse.json({ submission }, { status: 201 });
    }

    if (action === "UPDATE_PROFILE") {
      const { name, phone, college, year, branch } = body;
      const updated = await prisma.user.update({
        where: { id: userId },
        data: {
          name: String(name || "").trim(),
          phone: phone?.trim() || null,
          college: college?.trim() || null,
          year: year?.trim() || null,
          branch: branch?.trim() || null,
        },
        select: { id: true, name: true, phone: true, college: true, year: true, branch: true },
      });
      return NextResponse.json({ user: updated });
    }

    if (action === "REQUEST_PAYOUT") {
      const { amount, payoutMethod, upiId, bankDetails } = body;
      const numAmount = Number(amount);
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user || numAmount < 250 || numAmount > user.walletBalance) {
        return NextResponse.json(
          { error: "Payout amount must be at least ₹250 and within your wallet balance." },
          { status: 400 }
        );
      }

      const payout = await prisma.$transaction(async (tx) => {
        await tx.user.update({
          where: { id: userId },
          data: { walletBalance: { decrement: numAmount } },
        });
        return tx.payoutRequest.create({
          data: {
            userId,
            amount: numAmount,
            payoutMethod: payoutMethod || "UPI",
            upiId: upiId?.trim() || null,
            bankDetails: bankDetails?.trim() || null,
          },
        });
      });

      return NextResponse.json({ payout }, { status: 201 });
    }

    if (action === "CREATE_TICKET") {
      const { subject, category, priority, message } = body;
      if (!subject || !message) {
        return NextResponse.json({ error: "Subject and message are required" }, { status: 400 });
      }
      const ticket = await prisma.supportTicket.create({
        data: {
          ticketNumber: generateCode("TKT-2026", 4),
          userId,
          subject: String(subject).trim(),
          category: category || "General",
          priority: priority || "MEDIUM",
          messages: [
            {
              senderRole: "STUDENT",
              senderName: session.user.name,
              message: String(message).trim(),
              createdAt: new Date().toISOString(),
            },
          ],
        },
      });
      return NextResponse.json({ ticket }, { status: 201 });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error("Student action error:", err);
    return NextResponse.json({ error: "Action failed" }, { status: 500 });
  }
}
