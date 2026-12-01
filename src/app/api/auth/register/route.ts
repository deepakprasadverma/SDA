import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { generateCode } from "@/lib/format";

const registerSchema = z.object({
  name: z.string().min(2, "Full name is required"),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().min(8, "Valid phone number is required"),
  college: z.string().min(2, "College/University name is required"),
  year: z.string().min(1, "Academic year is required"),
  branch: z.string().min(2, "Branch/Department is required"),
  referralCode: z.string().optional(),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: "You must accept the Privacy Policy and Terms" }),
  }),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const rate = checkRateLimit(`register:${ip}`, 10, 10 * 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many registration attempts. Retry in ${rate.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid registration details" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const email = data.email.trim().toLowerCase();
    const username = data.username.trim().toLowerCase();

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email or username already exists." },
        { status: 409 }
      );
    }

    let referredById: string | undefined;
    if (data.referralCode?.trim()) {
      const referrer = await prisma.user.findUnique({
        where: { referralCode: data.referralCode.trim().toUpperCase() },
      });
      if (referrer) {
        referredById = referrer.id;
      }
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const referralCode = generateCode(
      username.replace(/[^A-Z0-9]/gi, "").slice(0, 4).toUpperCase() || "USR",
      4
    ).replace("-", "");

    const user = await prisma.user.create({
      data: {
        name: data.name.trim(),
        username,
        email,
        passwordHash,
        phone: data.phone.trim(),
        college: data.college.trim(),
        year: data.year.trim(),
        branch: data.branch.trim(),
        referralCode,
        referredById,
        consentAcceptedAt: new Date(),
      },
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        referralCode: true,
      },
    });

    return NextResponse.json({ user, message: "Registration successful" }, { status: 201 });
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
