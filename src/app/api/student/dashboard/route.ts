import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { ensureTasksForCourse } from "@/lib/tasks";
import { generateCode } from "@/lib/format";

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  const [
    user,
    rawEnrollments,
    orders,
    certificates,
    submissions,
    quizAttempts,
    taskSubmissions,
    referralCredits,
    payoutRequests,
    supportTickets,
    referredCount,
  ] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        phone: true,
        college: true,
        year: true,
        branch: true,
        role: true,
        referralCode: true,
        walletBalance: true,
        totalEarned: true,
        createdAt: true,
      },
    }),
    prisma.enrollment.findMany({
      where: { userId },
      orderBy: { enrolledAt: "desc" },
      include: {
        course: {
          include: {
            category: true,
            instructor: true,
            tasks: { orderBy: { taskNumber: "asc" } },
            modules: {
              orderBy: { sortOrder: "asc" },
              include: {
                lessons: {
                  orderBy: { sortOrder: "asc" },
                  include: {
                    quizQuestions: {
                      select: {
                        id: true,
                        question: true,
                        options: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    }),
    prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
    prisma.certificate.findMany({
      where: { userId, isValid: true },
      orderBy: { issueDate: "desc" },
    }),
    prisma.assignmentSubmission.findMany({
      where: { userId },
      orderBy: { submittedAt: "desc" },
      include: { course: { select: { title: true, slug: true } } },
    }),
    prisma.quizAttempt.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.taskSubmission.findMany({
      where: { userId },
      orderBy: { submittedAt: "desc" },
    }),
    prisma.referralTransaction.findMany({
      where: { referrerId: userId },
      orderBy: { createdAt: "desc" },
      include: {
        referredUser: { select: { name: true, email: true } },
      },
    }),
    prisma.payoutRequest.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.supportTicket.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.user.count({ where: { referredById: userId } }),
  ]);

  // Ensure every enrolled course has offerLetterCode & sequential tasks
  const enrollments = await Promise.all(
    rawEnrollments.map(async (enr) => {
      let offerLetterCode = enr.offerLetterCode;
      if (!offerLetterCode) {
        offerLetterCode = generateCode("OFR-2026", 6);
        await prisma.enrollment.update({
          where: { id: enr.id },
          data: { offerLetterCode },
        });
      }

      const tasks =
        enr.course.tasks.length > 0
          ? enr.course.tasks
          : await ensureTasksForCourse(
              enr.courseId,
              enr.course.title,
              enr.course.durationMonths
            );

      return {
        ...enr,
        offerLetterCode,
        course: {
          ...enr.course,
          tasks,
        },
      };
    })
  );

  return NextResponse.json({
    user,
    enrollments,
    orders,
    certificates,
    submissions,
    quizAttempts,
    taskSubmissions,
    referrals: {
      referredCount,
      credits: referralCredits,
      payouts: payoutRequests,
    },
    supportTickets,
  });
}
