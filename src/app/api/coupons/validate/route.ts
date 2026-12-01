import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { code, subtotal } = await req.json();
    const normalized = String(code || "").trim().toUpperCase();
    const amount = Number(subtotal || 0);

    if (!normalized) {
      return NextResponse.json({ error: "Coupon code is required" }, { status: 400 });
    }

    const coupon = await prisma.coupon.findUnique({ where: { code: normalized } });
    if (!coupon || !coupon.isActive) {
      return NextResponse.json({ error: "Invalid or inactive coupon code" }, { status: 404 });
    }
    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      return NextResponse.json({ error: "This coupon has expired" }, { status: 400 });
    }
    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json({ error: "Coupon usage limit reached" }, { status: 400 });
    }
    if (amount < coupon.minOrderAmount) {
      return NextResponse.json(
        { error: `Minimum order value of ₹${coupon.minOrderAmount} required` },
        { status: 400 }
      );
    }

    const discountAmount =
      coupon.discountType === "PERCENT"
        ? Math.min(amount, Math.round((amount * coupon.discountValue) / 100))
        : Math.min(amount, coupon.discountValue);

    return NextResponse.json({
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },
      discountAmount,
    });
  } catch (err) {
    console.error("Coupon validation error:", err);
    return NextResponse.json({ error: "Could not validate coupon" }, { status: 500 });
  }
}
