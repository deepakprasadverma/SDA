import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateCertificatePdf } from "@/lib/pdf";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const cert = await prisma.certificate.findUnique({
      where: { certificateCode: code.toUpperCase() },
    });

    if (!cert || !cert.isValid) {
      return NextResponse.json({ error: "Certificate not found" }, { status: 404 });
    }

    const pdfBytes = await generateCertificatePdf({
      certificateCode: cert.certificateCode,
      studentName: cert.studentName,
      courseTitle: cert.courseTitle,
      durationText: cert.durationText,
      issueDate: cert.issueDate,
      grade: cert.grade,
      isDemo: cert.isDemo,
    });

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${cert.certificateCode}.pdf"`,
      },
    });
  } catch (err) {
    console.error("Certificate PDF error:", err);
    return NextResponse.json({ error: "Failed to generate PDF" }, { status: 500 });
  }
}
