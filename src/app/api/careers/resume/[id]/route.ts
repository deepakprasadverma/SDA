import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession, isAdminRole } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAuthSession();
  if (!session?.user?.id || !isAdminRole(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const app = await prisma.careerApplication.findUnique({
    where: { id },
    select: { resumeFileName: true, resumeFileData: true },
  });

  if (!app || !app.resumeFileData) {
    return NextResponse.json({ error: "Uploaded resume file not found" }, { status: 404 });
  }

  const match = app.resumeFileData.match(/^data:([^;]+);base64,(.+)$/);
  const contentType = match?.[1] || "application/pdf";
  const base64Body = match?.[2] || app.resumeFileData;
  const buffer = Buffer.from(base64Body, "base64");
  const filename = (app.resumeFileName || "resume.pdf").replace(/[^a-zA-Z0-9._-]/g, "_");

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
