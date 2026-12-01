import { NextRequest, NextResponse } from "next/server";
import { RegistrationType } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

const regSchema = z.object({
  mode: z.enum(["PLACEMENT_DRIVE", "HACKATHON", "PROJECT_MEETING", "CAREER"]).default("PLACEMENT_DRIVE"),
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(8),
  college: z.string().optional(),
  branch: z.string().optional(),
  graduationYear: z.string().optional(),
  domain: z.string().optional(),
  projectTitle: z.string().optional(),
  preferredDate: z.string().optional(),
  preferredSlot: z.string().optional(),
  teamName: z.string().optional(),
  resumeUrl: z.string().optional(),
  notes: z.string().optional(),
  openingId: z.string().optional(),
  coverLetter: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession();
    const body = await req.json();
    const parsed = regSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Please fill all required fields" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (d.mode === "CAREER") {
      if (!d.openingId || !d.resumeUrl) {
        return NextResponse.json(
          { error: "Job opening and resume link are required" },
          { status: 400 }
        );
      }
      const application = await prisma.careerApplication.create({
        data: {
          openingId: d.openingId,
          name: d.name.trim(),
          email: d.email.trim().toLowerCase(),
          phone: d.phone.trim(),
          resumeUrl: d.resumeUrl.trim(),
          coverLetter: d.coverLetter?.trim() || null,
        },
      });
      return NextResponse.json({ application }, { status: 201 });
    }

    const registration = await prisma.placementRegistration.create({
      data: {
        type: d.mode as RegistrationType,
        userId: session?.user?.id || null,
        name: d.name.trim(),
        email: d.email.trim().toLowerCase(),
        phone: d.phone.trim(),
        college: d.college?.trim() || null,
        branch: d.branch?.trim() || null,
        graduationYear: d.graduationYear?.trim() || null,
        domain: d.domain?.trim() || null,
        projectTitle: d.projectTitle?.trim() || null,
        preferredDate: d.preferredDate?.trim() || null,
        preferredSlot: d.preferredSlot?.trim() || null,
        teamName: d.teamName?.trim() || null,
        resumeUrl: d.resumeUrl?.trim() || null,
        notes: d.notes?.trim() || null,
      },
    });

    return NextResponse.json({ registration }, { status: 201 });
  } catch (err) {
    console.error("Placement registration error:", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
