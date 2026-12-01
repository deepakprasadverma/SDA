import { NextRequest, NextResponse } from "next/server";
import { LeadType } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendTemplatedNotification } from "@/lib/notifications";

const leadSchema = z.object({
  type: z.enum(["FREE_KIT", "CONTACT", "NEWSLETTER"]),
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  college: z.string().optional(),
  interest: z.string().optional(),
  message: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const rate = checkRateLimit(`lead:${ip}`, 15, 10 * 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid form data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const lead = await prisma.lead.create({
      data: {
        type: data.type as LeadType,
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        phone: data.phone?.trim() || null,
        college: data.college?.trim() || null,
        interest: data.interest?.trim() || null,
        message: data.message?.trim() || null,
        kitDeliveredAt: data.type === "FREE_KIT" ? new Date() : null,
      },
    });

    if (data.type === "FREE_KIT") {
      const interest = data.interest || "Tech Internships";
      await sendTemplatedNotification({
        templateKey: "FREE_KIT_DELIVERY_EMAIL",
        channel: "EMAIL",
        recipient: lead.email,
        variables: { name: lead.name, interest },
      });
      if (lead.phone) {
        await sendTemplatedNotification({
          templateKey: "FREE_KIT_DELIVERY_WHATSAPP",
          channel: "WHATSAPP",
          recipient: lead.phone,
          variables: { name: lead.name, interest },
        });
      }
    }

    return NextResponse.json({ lead, message: "Submitted successfully" }, { status: 201 });
  } catch (err) {
    console.error("Lead submission error:", err);
    return NextResponse.json({ error: "Submission failed" }, { status: 500 });
  }
}
