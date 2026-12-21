import { NextRequest, NextResponse } from "next/server";
import {
  CourseLevel,
  CourseStatus,
  DiscountType,
  PayoutStatus,
  RefundStatus,
  SubmissionStatus,
  TicketStatus,
  UserRole,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAuthSession, isAdminRole } from "@/lib/auth";
import { generateCode, slugify } from "@/lib/format";
import { sendTemplatedNotification } from "@/lib/notifications";

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id || !isAdminRole(session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { action, payload } = body;

    switch (action) {
      case "CREATE_COURSE": {
        const slug = payload.slug ? slugify(payload.slug) : `${slugify(payload.title)}-${Date.now().toString().slice(-4)}`;
        const course = await prisma.course.create({
          data: {
            title: payload.title,
            slug,
            shortDescription: payload.shortDescription,
            description: payload.description || payload.shortDescription,
            categoryId: payload.categoryId,
            instructorId: payload.instructorId,
            level: (payload.level || "BEGINNER") as CourseLevel,
            durationMonths: Number(payload.durationMonths || 1),
            totalHours: Number(payload.totalHours || 40),
            strikePrice: Number(payload.strikePrice || 2999),
            discountPrice: Number(payload.discountPrice || 999),
            isFeatured: Boolean(payload.isFeatured),
            status: (payload.status || "PUBLISHED") as CourseStatus,
            outcomes: payload.outcomes || ["Practical Capstone Project", "Verified Certificate"],
            prerequisites: payload.prerequisites || ["Basic Computer Knowledge"],
          },
        });
        return NextResponse.json({ course }, { status: 201 });
      }

      case "UPDATE_COURSE": {
        const course = await prisma.course.update({
          where: { id: payload.id },
          data: {
            title: payload.title,
            shortDescription: payload.shortDescription,
            description: payload.description || payload.shortDescription,
            categoryId: payload.categoryId,
            instructorId: payload.instructorId,
            level: (payload.level || "BEGINNER") as CourseLevel,
            durationMonths: Number(payload.durationMonths || 1),
            totalHours: Number(payload.totalHours || 40),
            strikePrice: Number(payload.strikePrice || 0),
            discountPrice: Number(payload.discountPrice || 0),
            isFeatured: Boolean(payload.isFeatured),
            ...(payload.status ? { status: payload.status as CourseStatus } : {}),
          },
        });
        return NextResponse.json({ course });
      }

      case "DELETE_COURSE": {
        await prisma.course.delete({ where: { id: payload.id } });
        return NextResponse.json({ ok: true });
      }

      case "CREATE_CATEGORY": {
        const category = await prisma.category.create({
          data: {
            name: payload.name,
            slug: slugify(payload.name),
            description: payload.description || null,
          },
        });
        return NextResponse.json({ category }, { status: 201 });
      }

      case "UPDATE_CATEGORY": {
        const category = await prisma.category.update({
          where: { id: payload.id },
          data: {
            name: payload.name,
            description: payload.description ?? null,
          },
        });
        return NextResponse.json({ category });
      }

      case "CREATE_INSTRUCTOR": {
        const linkedinUrl = String(payload.linkedinUrl || "").trim() || null;
        const instructor = await prisma.instructor.create({
          data: {
            name: payload.name,
            slug: `${slugify(payload.name)}-${Date.now().toString().slice(-3)}`,
            title: payload.title,
            bio: payload.bio,
            expertise: String(payload.expertise || "")
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
            experienceYears: Number(payload.experienceYears || 5),
            linkedinUrl,
            githubUrl: null,
          },
        });
        return NextResponse.json({ instructor }, { status: 201 });
      }

      case "UPDATE_INSTRUCTOR": {
        const linkedinUrl = String(payload.linkedinUrl || "").trim() || null;
        const instructor = await prisma.instructor.update({
          where: { id: payload.id },
          data: {
            name: payload.name,
            title: payload.title,
            bio: payload.bio,
            expertise: String(payload.expertise || "")
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
            experienceYears: Number(payload.experienceYears || 5),
            linkedinUrl,
            githubUrl: null,
          },
        });
        return NextResponse.json({ instructor });
      }

      case "DELETE_INSTRUCTOR": {
        const courseCount = await prisma.course.count({
          where: { instructorId: payload.id },
        });
        if (courseCount > 0) {
          return NextResponse.json(
            {
              error: `Cannot delete instructor assigned to ${courseCount} course(s). Reassign those courses first.`,
            },
            { status: 400 }
          );
        }
        await prisma.instructor.delete({ where: { id: payload.id } });
        return NextResponse.json({ ok: true });
      }

      case "CREATE_COUPON": {
        const coupon = await prisma.coupon.create({
          data: {
            code: String(payload.code).trim().toUpperCase(),
            description: payload.description || null,
            discountType: payload.discountType as DiscountType,
            discountValue: Number(payload.discountValue),
            minOrderAmount: Number(payload.minOrderAmount || 0),
            isActive: true,
          },
        });
        return NextResponse.json({ coupon }, { status: 201 });
      }

      case "UPDATE_COUPON": {
        const coupon = await prisma.coupon.update({
          where: { id: payload.id },
          data: {
            code: String(payload.code).trim().toUpperCase(),
            description: payload.description ?? null,
            discountType: payload.discountType as DiscountType,
            discountValue: Number(payload.discountValue),
            minOrderAmount: Number(payload.minOrderAmount || 0),
          },
        });
        return NextResponse.json({ coupon });
      }

      case "DELETE_COUPON": {
        await prisma.coupon.delete({ where: { id: payload.id } });
        return NextResponse.json({ ok: true });
      }

      case "TOGGLE_COUPON": {
        const coupon = await prisma.coupon.update({
          where: { id: payload.id },
          data: { isActive: Boolean(payload.isActive) },
        });
        return NextResponse.json({ coupon });
      }

      case "ISSUE_CERTIFICATE": {
        const certificateCode =
          payload.certificateCode?.trim().toUpperCase() || generateCode("CERT-2026", 6);
        const cert = await prisma.certificate.create({
          data: {
            certificateCode,
            userId: payload.userId || null,
            courseId: payload.courseId || null,
            studentName: payload.studentName,
            courseTitle: payload.courseTitle,
            durationText: payload.durationText || "2 Months",
            grade: payload.grade || "A+",
            isDemo: Boolean(payload.isDemo),
            isValid: true,
          },
        });
        if (payload.email) {
          await sendTemplatedNotification({
            templateKey: "CERTIFICATE_ISSUED_EMAIL",
            channel: "EMAIL",
            recipient: payload.email,
            variables: {
              name: cert.studentName,
              courseTitle: cert.courseTitle,
              certificateCode: cert.certificateCode,
            },
          });
        }
        return NextResponse.json({ certificate: cert }, { status: 201 });
      }

      case "TOGGLE_CERTIFICATE": {
        const cert = await prisma.certificate.update({
          where: { id: payload.id },
          data: { isValid: Boolean(payload.isValid) },
        });
        return NextResponse.json({ certificate: cert });
      }

      case "UPDATE_REFUND": {
        const refund = await prisma.refundRequest.update({
          where: { id: payload.id },
          data: {
            status: payload.status as RefundStatus,
            adminNote: payload.adminNote || null,
          },
        });
        if (payload.status === "PROCESSED") {
          await prisma.order.update({
            where: { id: refund.orderId },
            data: { status: "REFUNDED" },
          });
        }
        return NextResponse.json({ refund });
      }

      case "UPDATE_PAYOUT": {
        const payout = await prisma.payoutRequest.update({
          where: { id: payload.id },
          data: {
            status: payload.status as PayoutStatus,
            transactionRef: payload.transactionRef || null,
            adminNote: payload.adminNote || null,
          },
        });
        return NextResponse.json({ payout });
      }

      case "REVIEW_SUBMISSION": {
        const submission = await prisma.assignmentSubmission.update({
          where: { id: payload.id },
          data: {
            status: payload.status as SubmissionStatus,
            grade: payload.grade || null,
            mentorFeedback: payload.mentorFeedback || null,
            reviewedAt: new Date(),
          },
        });
        return NextResponse.json({ submission });
      }

      case "REPLY_TICKET": {
        const ticket = await prisma.supportTicket.findUnique({ where: { id: payload.id } });
        if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
        const existing = Array.isArray(ticket.messages) ? ticket.messages : [];
        const updated = await prisma.supportTicket.update({
          where: { id: payload.id },
          data: {
            status: (payload.status || ticket.status) as TicketStatus,
            messages: [
              ...existing,
              {
                senderRole: "ADMIN",
                senderName: session.user.name,
                message: payload.message,
                createdAt: new Date().toISOString(),
              },
            ],
          },
        });
        return NextResponse.json({ ticket: updated });
      }

      case "UPDATE_USER_ROLE": {
        const user = await prisma.user.update({
          where: { id: payload.id },
          data: {
            role: payload.role as UserRole,
            isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : undefined,
          },
        });
        return NextResponse.json({ user });
      }

      case "UPDATE_METRIC": {
        const metric = await prisma.siteMetric.upsert({
          where: { key: payload.key },
          update: { value: Number(payload.value), label: payload.label },
          create: {
            key: payload.key,
            label: payload.label || payload.key,
            value: Number(payload.value),
          },
        });
        return NextResponse.json({ metric });
      }

      case "CREATE_BLOG": {
        const post = await prisma.blogPost.create({
          data: {
            title: payload.title,
            slug: `${slugify(payload.title)}-${Date.now().toString().slice(-3)}`,
            excerpt: payload.excerpt,
            content: payload.content,
            category: payload.category || "Career Advice",
            authorName: payload.authorName || session.user.name,
            tags: String(payload.tags || "")
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
          },
        });
        return NextResponse.json({ post }, { status: 201 });
      }

      case "UPDATE_BLOG": {
        const post = await prisma.blogPost.update({
          where: { id: payload.id },
          data: {
            title: payload.title,
            excerpt: payload.excerpt,
            content: payload.content,
            category: payload.category || "Career Advice",
            isPublished:
              payload.isPublished !== undefined ? Boolean(payload.isPublished) : undefined,
          },
        });
        return NextResponse.json({ post });
      }

      case "DELETE_BLOG": {
        await prisma.blogPost.delete({ where: { id: payload.id } });
        return NextResponse.json({ ok: true });
      }

      case "CREATE_TESTIMONIAL": {
        const testimonial = await prisma.testimonial.create({
          data: {
            name: payload.name,
            role: payload.role,
            collegeOrCompany: payload.collegeOrCompany,
            quote: payload.quote,
            rating: Number(payload.rating || 5),
            courseTitle: payload.courseTitle || null,
            isApproved: payload.isApproved !== undefined ? Boolean(payload.isApproved) : true,
            isFeatured: payload.isFeatured !== undefined ? Boolean(payload.isFeatured) : true,
          },
        });
        return NextResponse.json({ testimonial }, { status: 201 });
      }

      case "UPDATE_TESTIMONIAL": {
        const testimonial = await prisma.testimonial.update({
          where: { id: payload.id },
          data: {
            name: payload.name,
            role: payload.role,
            collegeOrCompany: payload.collegeOrCompany,
            quote: payload.quote,
            rating: Number(payload.rating || 5),
            isApproved:
              payload.isApproved !== undefined ? Boolean(payload.isApproved) : undefined,
            isFeatured:
              payload.isFeatured !== undefined ? Boolean(payload.isFeatured) : undefined,
          },
        });
        return NextResponse.json({ testimonial });
      }

      case "DELETE_TESTIMONIAL": {
        await prisma.testimonial.delete({ where: { id: payload.id } });
        return NextResponse.json({ ok: true });
      }

      case "UPDATE_TEMPLATE": {
        const template = await prisma.notificationTemplate.update({
          where: { id: payload.id },
          data: {
            subject: payload.subject ?? null,
            body: payload.body,
            isActive: Boolean(payload.isActive),
          },
        });
        return NextResponse.json({ template });
      }

      case "UPDATE_REGISTRATION": {
        const registration = await prisma.placementRegistration.update({
          where: { id: payload.id },
          data: { status: payload.status },
        });
        return NextResponse.json({ registration });
      }

      case "REVIEW_TASK_SUBMISSION": {
        const taskSubmission = await prisma.taskSubmission.update({
          where: { id: payload.id },
          data: {
            status: payload.status,
            marksAwarded:
              payload.marksAwarded !== undefined
                ? Number(payload.marksAwarded)
                : undefined,
            feedback: payload.feedback ?? undefined,
          },
        });
        return NextResponse.json({ taskSubmission });
      }

      case "UPDATE_TASK_VIDEO": {
        const task = await prisma.internshipTask.update({
          where: { id: payload.id },
          data: {
            title: payload.title,
            videoTitle: payload.videoTitle || null,
            videoUrl: payload.videoUrl || null,
            description: payload.description,
          },
        });
        return NextResponse.json({ task });
      }

      case "CREATE_CAREER_OPENING": {
        const reqList = String(payload.requirements || "")
          .split(/\r?\n|,/)
          .map((s) => s.trim())
          .filter(Boolean);
        const opening = await prisma.careerOpening.create({
          data: {
            openingType: payload.openingType === "INTERNSHIP" ? "INTERNSHIP" : "JOB",
            title: payload.title,
            department: payload.department,
            location: payload.location,
            employmentType: payload.employmentType,
            experience: payload.experience,
            stipendOrSalary: payload.stipendOrSalary?.trim() || null,
            description: payload.description,
            requirements: reqList,
            isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
          },
        });
        return NextResponse.json({ opening }, { status: 201 });
      }

      case "UPDATE_CAREER_OPENING": {
        const reqList = String(payload.requirements || "")
          .split(/\r?\n|,/)
          .map((s) => s.trim())
          .filter(Boolean);
        const opening = await prisma.careerOpening.update({
          where: { id: payload.id },
          data: {
            openingType: payload.openingType === "INTERNSHIP" ? "INTERNSHIP" : "JOB",
            title: payload.title,
            department: payload.department,
            location: payload.location,
            employmentType: payload.employmentType,
            experience: payload.experience,
            stipendOrSalary: payload.stipendOrSalary?.trim() || null,
            description: payload.description,
            requirements: reqList,
            isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
          },
        });
        return NextResponse.json({ opening });
      }

      case "DELETE_CAREER_OPENING": {
        await prisma.careerOpening.delete({ where: { id: payload.id } });
        return NextResponse.json({ ok: true });
      }

      case "UPDATE_CAREER_APPLICATION": {
        const application = await prisma.careerApplication.update({
          where: { id: payload.id },
          data: { status: payload.status },
        });
        return NextResponse.json({ application });
      }

      case "TEST_SMTP_EMAIL": {
        const recipient = String(payload.email || "").trim().toLowerCase();
        if (!recipient) {
          return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
        }
        const result = await sendTemplatedNotification({
          templateKey: "SMTP_TEST_EMAIL",
          channel: "EMAIL",
          recipient,
          variables: {},
          fallbackSubject: "Spark Digital Architecture — SMTP Test Email",
          fallbackBody:
            "Your SMTP configuration is working correctly! Password resets, course confirmations, and certificate alerts can now deliver straight to student inboxes.",
        });
        if (result.status === "FAILED") {
          return NextResponse.json(
            { error: `SMTP failed: ${result.errorDetail || "Check SMTP credentials"}` },
            { status: 400 }
          );
        }
        if (result.status === "LOGGED") {
          return NextResponse.json(
            {
              error:
                "SMTP env variables (SMTP_HOST, SMTP_USER, SMTP_PASS) are not configured yet on the server.",
            },
            { status: 400 }
          );
        }
        return NextResponse.json({ ok: true, status: result.status });
      }

      default:
        return NextResponse.json({ error: "Unsupported admin action" }, { status: 400 });
    }
  } catch (err) {
    console.error("Admin action error:", err);
    return NextResponse.json({ error: "Admin action failed" }, { status: 500 });
  }
}
