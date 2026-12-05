import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession, isAdminRole } from "@/lib/auth";
import { generateOfferLetterPdf } from "@/lib/pdf";
import { generateCode } from "@/lib/format";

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
      include: {
        user: true,
        course: true,
      },
    });

    if (!enrollment) {
      return NextResponse.json({ error: "Enrollment not found" }, { status: 404 });
    }

    if (enrollment.userId !== session.user.id && !isAdminRole(session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    let offerLetterCode = enrollment.offerLetterCode;
    if (!offerLetterCode) {
      offerLetterCode = generateCode("OFR-2026", 6);
      await prisma.enrollment.update({
        where: { id: enrollment.id },
        data: { offerLetterCode },
      });
    }

    const pdfBytes = await generateOfferLetterPdf({
      offerLetterCode,
      studentName: enrollment.user.name,
      college: enrollment.user.college,
      branch: enrollment.user.branch,
      courseTitle: enrollment.course.title,
      durationMonths: enrollment.course.durationMonths,
      totalHours: enrollment.course.totalHours,
      enrolledAt: enrollment.enrolledAt,
    });

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${offerLetterCode}.pdf"`,
      },
    });
  } catch (err) {
    console.error("Offer letter PDF error:", err);
    return NextResponse.json({ error: "Failed to generate offer letter" }, { status: 500 });
  }
}
