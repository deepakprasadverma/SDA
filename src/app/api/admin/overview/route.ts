import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession, isAdminRole } from "@/lib/auth";

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user?.id || !isAdminRole(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [
    courses,
    categories,
    instructors,
    users,
    orders,
    coupons,
    refunds,
    payouts,
    testimonials,
    certificates,
    leads,
    registrations,
    submissions,
    tickets,
    metrics,
    blogs,
    templates,
    notificationLogs,
    taskSubmissions,
    internshipTasks,
    careerOpenings,
    careerApplications,
    revenueAgg,
  ] = await Promise.all([
    prisma.course.findMany({
      orderBy: { createdAt: "desc" },
      include: { category: true, instructor: true },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.instructor.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        phone: true,
        college: true,
        branch: true,
        role: true,
        walletBalance: true,
        isActive: true,
        createdAt: true,
        _count: { select: { enrollments: true, orders: true } },
      },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true, user: { select: { name: true, email: true } } },
    }),
    prisma.coupon.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.refundRequest.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.payoutRequest.findMany({
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.certificate.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.lead.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.placementRegistration.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.assignmentSubmission.findMany({
      orderBy: { submittedAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        course: { select: { title: true } },
      },
    }),
    prisma.supportTicket.findMany({
      orderBy: { updatedAt: "desc" },
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.siteMetric.findMany({ orderBy: { key: "asc" } }),
    prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.notificationTemplate.findMany({ orderBy: { key: "asc" } }),
    prisma.notificationLog.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.taskSubmission.findMany({
      orderBy: { submittedAt: "desc" },
      take: 60,
      include: {
        user: { select: { name: true, email: true } },
        course: { select: { title: true } },
        task: { select: { taskNumber: true, title: true } },
      },
    }),
    prisma.internshipTask.findMany({
      orderBy: [{ courseId: "asc" }, { taskNumber: "asc" }],
      take: 80,
      include: { course: { select: { title: true } } },
    }),
    prisma.careerOpening.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { applications: true } } },
    }),
    prisma.careerApplication.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        openingId: true,
        name: true,
        email: true,
        phone: true,
        city: true,
        collegeOrCompany: true,
        qualification: true,
        experienceText: true,
        skills: true,
        portfolioUrl: true,
        resumeUrl: true,
        resumeFileName: true,
        coverLetter: true,
        status: true,
        createdAt: true,
        opening: { select: { title: true, openingType: true } },
      },
    }),
    prisma.order.aggregate({
      where: { status: "PAID" },
      _sum: { totalAmount: true },
      _count: true,
    }),
  ]);

  return NextResponse.json({
    analytics: {
      totalRevenue: revenueAgg._sum.totalAmount || 0,
      paidOrders: revenueAgg._count,
      totalStudents: users.filter((u) => u.role === "STUDENT").length,
      totalCourses: courses.length,
      pendingRefunds: refunds.filter((r) => r.status === "PENDING").length,
      pendingPayouts: payouts.filter((p) => p.status === "PENDING").length,
      totalLeads: leads.length,
      totalCertificates: certificates.filter((c) => c.isValid).length,
    },
    courses,
    categories,
    instructors,
    users,
    orders,
    coupons,
    refunds,
    payouts,
    testimonials,
    certificates,
    leads,
    registrations,
    submissions,
    tickets,
    metrics,
    blogs,
    templates,
    notificationLogs,
    taskSubmissions,
    internshipTasks,
    careerOpenings,
    careerApplications,
    smtpStatus: {
      configured: Boolean(
        process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
      ),
      host: process.env.SMTP_HOST || null,
      port: process.env.SMTP_PORT || "587",
      from: process.env.SMTP_FROM || null,
    },
  });
}
