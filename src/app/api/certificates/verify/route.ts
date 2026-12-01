import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code")?.trim().toUpperCase();

  if (!code) {
    return NextResponse.json({ error: "Certificate ID is required" }, { status: 400 });
  }

  const certificate = await prisma.certificate.findUnique({
    where: { certificateCode: code },
    include: {
      course: {
        select: { title: true, slug: true, durationMonths: true, level: true },
      },
    },
  });

  if (!certificate || !certificate.isValid) {
    return NextResponse.json(
      { verified: false, error: "No valid certificate found for this ID." },
      { status: 404 }
    );
  }

  return NextResponse.json({ verified: true, certificate });
}
