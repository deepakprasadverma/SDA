import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendTemplatedNotification } from "@/lib/notifications";
import { BRAND_CONFIG } from "@/config/brand";

const schema = z.object({
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const rate = checkRateLimit(`forgot:${ip}`, 5, 10 * 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many reset requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
    }

    const email = parsed.data.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });

    if (user) {
      const token = crypto.randomBytes(24).toString("hex");
      const expiry = new Date(Date.now() + 60 * 60 * 1000);
      await prisma.user.update({
        where: { id: user.id },
        data: { resetToken: token, resetTokenExpiry: expiry },
      });

      const resetLink = `${BRAND_CONFIG.siteUrl}/reset-password?token=${token}`;
      await sendTemplatedNotification({
        templateKey: "PASSWORD_RESET_EMAIL",
        channel: "EMAIL",
        recipient: user.email,
        variables: { name: user.name, resetLink },
        fallbackSubject: `Reset your ${BRAND_CONFIG.name} password`,
        fallbackBody: `Hi ${user.name}, use this link within 1 hour to reset your password: ${resetLink}`,
      });
    }

    return NextResponse.json({
      message: "If an account exists for that email, password reset instructions have been sent.",
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json({ error: "Unable to process request" }, { status: 500 });
  }
}
