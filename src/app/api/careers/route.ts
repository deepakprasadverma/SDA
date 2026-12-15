import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";

const applySchema = z.object({
  openingId: z.string().min(1, "Please select a job or internship role."),
  name: z.string().min(2, "Full name is required."),
  email: z.string().email("Valid email is required."),
  phone: z.string().min(8, "Valid phone number is required."),
  city: z.string().min(2, "City / State is required."),
  collegeOrCompany: z.string().min(2, "College or current organization is required."),
  qualification: z.string().min(2, "Qualification / Degree is required."),
  experienceText: z.string().min(1, "Experience details are required."),
  skills: z.string().min(2, "Please list your key skills."),
  portfolioUrl: z.string().optional(),
  resumeUrl: z.string().optional(),
  resumeFileName: z.string().optional(),
  resumeFileData: z.string().optional(),
  coverLetter: z.string().optional(),
});

export async function GET() {
  try {
    const openings = await prisma.careerOpening.findMany({
      where: { isActive: true },
      orderBy: [{ createdAt: "desc" }],
      select: {
        id: true,
        openingType: true,
        title: true,
        department: true,
        location: true,
        employmentType: true,
        experience: true,
        stipendOrSalary: true,
        description: true,
        requirements: true,
        createdAt: true,
      },
    });
    return NextResponse.json({ openings });
  } catch (err) {
    console.error("Careers fetch error:", err);
    return NextResponse.json({ error: "Unable to load career openings" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const rate = checkRateLimit(`career-apply:${ip}`, 10, 15 * 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many applications submitted. Retry in ${rate.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = applySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Please complete all required fields." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const hasFile = Boolean(d.resumeFileName?.trim() && d.resumeFileData?.trim());
    const cleanResumeUrl = d.resumeUrl?.trim() || "";

    if (!hasFile && !cleanResumeUrl) {
      return NextResponse.json(
        { error: "Please upload your Resume (PDF/DOC) or provide a Resume link." },
        { status: 400 }
      );
    }

    if (d.resumeFileData && d.resumeFileData.length > 3_200_000) {
      return NextResponse.json(
        { error: "Uploaded resume file is too large. Please keep it under 2 MB." },
        { status: 400 }
      );
    }

    const opening = await prisma.careerOpening.findUnique({
      where: { id: d.openingId },
      select: { id: true, isActive: true, title: true },
    });

    if (!opening || !opening.isActive) {
      return NextResponse.json(
        { error: "Selected opening is no longer active." },
        { status: 404 }
      );
    }

    const application = await prisma.careerApplication.create({
      data: {
        openingId: opening.id,
        name: d.name.trim(),
        email: d.email.trim().toLowerCase(),
        phone: d.phone.trim(),
        city: d.city.trim(),
        collegeOrCompany: d.collegeOrCompany.trim(),
        qualification: d.qualification.trim(),
        experienceText: d.experienceText.trim(),
        skills: d.skills.trim(),
        portfolioUrl: d.portfolioUrl?.trim() || null,
        resumeUrl: cleanResumeUrl || `UPLOADED:${d.resumeFileName?.trim()}`,
        resumeFileName: d.resumeFileName?.trim() || null,
        resumeFileData: d.resumeFileData?.trim() || null,
        coverLetter: d.coverLetter?.trim() || null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ application, openingTitle: opening.title }, { status: 201 });
  } catch (err) {
    console.error("Career application error:", err);
    return NextResponse.json({ error: "Application submission failed" }, { status: 500 });
  }
}
