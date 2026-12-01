import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  const [
    user,
    enrollments,
    orders,
    certificates,
    submissions,
    quizAttempts,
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

  return NextResponse.json({
    user,
    enrollments,
    orders,
    certificates,
    submissions,
    quizAttempts,
    referrals: {
      referredCount,
      credits: referralCredits,
      payouts: payoutRequests,
    },
    supportTickets,
  });
}
