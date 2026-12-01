import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

const refundSchema = z.object({
  orderNumber: z.string().min(3),
  email: z.string().email(),
  reason: z.string().min(10, "Please explain your reason briefly"),
  refundMethod: z.enum(["UPI", "BANK"]),
  upiId: z.string().optional(),
  bankAccountName: z.string().optional(),
  bankAccountNumber: z.string().optional(),
  bankIfsc: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const orderNumber = searchParams.get("orderNumber")?.trim().toUpperCase();
  const email = searchParams.get("email")?.trim().toLowerCase();

  if (orderNumber && email) {
    const requests = await prisma.refundRequest.findMany({
      where: { orderNumber, email },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ requests });
  }

  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ requests: [] });
  }

  const requests = await prisma.refundRequest.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ requests });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession();
    const body = await req.json();
    const parsed = refundSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid refund request" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const orderNumber = d.orderNumber.trim().toUpperCase();
    const email = d.email.trim().toLowerCase();

    const order = await prisma.order.findUnique({ where: { orderNumber } });
    if (!order || order.billingEmail.toLowerCase() !== email) {
      return NextResponse.json(
        { error: "No matching order found for that Order ID and email." },
        { status: 404 }
      );
    }

    if (order.status !== "PAID") {
      return NextResponse.json(
        { error: `Order is currently ${order.status} and cannot be refunded.` },
        { status: 400 }
      );
    }

    const existing = await prisma.refundRequest.findFirst({
      where: { orderId: order.id, status: { in: ["PENDING", "UNDER_REVIEW", "APPROVED", "PROCESSED"] } },
    });
    if (existing) {
      return NextResponse.json(
        { error: `A refund request (${existing.status}) already exists for this order.` },
        { status: 409 }
      );
    }

    if (d.refundMethod === "UPI" && !d.upiId?.trim()) {
      return NextResponse.json({ error: "UPI ID is required" }, { status: 400 });
    }
    if (
      d.refundMethod === "BANK" &&
      (!d.bankAccountName?.trim() || !d.bankAccountNumber?.trim() || !d.bankIfsc?.trim())
    ) {
      return NextResponse.json(
        { error: "Complete bank account name, number, and IFSC are required" },
        { status: 400 }
      );
    }

    const request = await prisma.refundRequest.create({
      data: {
        orderId: order.id,
        userId: session?.user?.id || order.userId,
        orderNumber,
        email,
        reason: d.reason.trim(),
        refundMethod: d.refundMethod,
        upiId: d.upiId?.trim() || null,
        bankAccountName: d.bankAccountName?.trim() || null,
        bankAccountNumber: d.bankAccountNumber?.trim() || null,
        bankIfsc: d.bankIfsc?.trim().toUpperCase() || null,
        amount: order.totalAmount,
      },
    });

    return NextResponse.json({ request }, { status: 201 });
  } catch (err) {
    console.error("Refund submission error:", err);
    return NextResponse.json({ error: "Could not submit refund request" }, { status: 500 });
  }
}
