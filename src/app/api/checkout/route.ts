import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import Stripe from "stripe";
import { PaymentGateway } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { BRAND_CONFIG } from "@/config/brand";
import { generateCode } from "@/lib/format";

const checkoutSchema = z.object({
  courseIds: z.array(z.string()).min(1, "Cart cannot be empty"),
  couponCode: z.string().optional(),
  paymentGateway: z.enum(["RAZORPAY", "STRIPE", "DEMO"]).default("RAZORPAY"),
  billingName: z.string().min(2),
  billingEmail: z.string().email(),
  billingPhone: z.string().min(8),
  billingAddress: z.string().optional(),
  billingState: z.string().optional(),
  billingGstin: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Please sign in or register to complete your enrollment." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid billing details" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const courses = await prisma.course.findMany({
      where: { id: { in: data.courseIds }, status: "PUBLISHED" },
    });

    if (courses.length === 0) {
      return NextResponse.json({ error: "No valid courses selected" }, { status: 400 });
    }

    const subtotal = courses.reduce((sum, c) => sum + c.discountPrice, 0);
    let discountAmount = 0;
    let appliedCoupon: string | null = null;

    if (data.couponCode?.trim()) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: data.couponCode.trim().toUpperCase() },
      });
      if (
        coupon &&
        coupon.isActive &&
        (!coupon.expiresAt || coupon.expiresAt > new Date()) &&
        (!coupon.maxUses || coupon.usedCount < coupon.maxUses) &&
        subtotal >= coupon.minOrderAmount
      ) {
        discountAmount =
          coupon.discountType === "PERCENT"
            ? Math.min(subtotal, Math.round((subtotal * coupon.discountValue) / 100))
            : Math.min(subtotal, coupon.discountValue);
        appliedCoupon = coupon.code;
      }
    }

    const taxable = Math.max(0, subtotal - discountAmount);
    const gstAmount = Math.round((taxable * BRAND_CONFIG.gstRatePercent) / 100);
    const totalAmount = taxable + gstAmount;

    const orderNumber = generateCode("ORD-2026", 5);
    const invoiceNumber = orderNumber.replace("ORD", "INV");

    let gatewayOrderId = `demo_ord_${Date.now()}`;
    let effectiveGateway: PaymentGateway = PaymentGateway.DEMO;
    let clientPayload: Record<string, unknown> = {};

    if (totalAmount === 0) {
      effectiveGateway = PaymentGateway.DEMO;
    } else if (
      data.paymentGateway === "RAZORPAY" &&
      process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET
    ) {
      const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });
      const rzpOrder = await razorpay.orders.create({
        amount: totalAmount * 100,
        currency: "INR",
        receipt: orderNumber,
      });
      gatewayOrderId = rzpOrder.id;
      effectiveGateway = PaymentGateway.RAZORPAY;
      clientPayload = {
        razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
        razorpayOrderId: rzpOrder.id,
        amountPaise: totalAmount * 100,
      };
    } else if (data.paymentGateway === "STRIPE" && process.env.STRIPE_SECRET_KEY) {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const checkoutSession = await stripe.checkout.sessions.create({
        mode: "payment",
        payment_method_types: ["card"],
        customer_email: data.billingEmail,
        line_items: courses.map((c) => ({
          quantity: 1,
          price_data: {
            currency: "inr",
            unit_amount: Math.round((c.discountPrice * (1 + BRAND_CONFIG.gstRatePercent / 100)) * 100),
            product_data: { name: c.title },
          },
        })),
        success_url: `${BRAND_CONFIG.siteUrl}/checkout?stripe_session_id={CHECKOUT_SESSION_ID}&orderNumber=${orderNumber}`,
        cancel_url: `${BRAND_CONFIG.siteUrl}/checkout?canceled=1`,
      });
      gatewayOrderId = checkoutSession.id;
      effectiveGateway = PaymentGateway.STRIPE;
      clientPayload = { stripeUrl: checkoutSession.url };
    }

    const order = await prisma.order.create({
      data: {
        orderNumber,
        invoiceNumber,
        userId: session.user.id,
        subtotal,
        discountAmount,
        gstAmount,
        totalAmount,
        couponCode: appliedCoupon,
        paymentGateway: effectiveGateway,
        gatewayOrderId,
        status: "PENDING",
        billingName: data.billingName.trim(),
        billingEmail: data.billingEmail.trim(),
        billingPhone: data.billingPhone.trim(),
        billingAddress: data.billingAddress?.trim() || null,
        billingState: data.billingState?.trim() || null,
        billingGstin: data.billingGstin?.trim() || null,
        items: {
          create: courses.map((c) => ({
            courseId: c.id,
            title: c.title,
            price: c.discountPrice,
          })),
        },
      },
      include: { items: true },
    });

    return NextResponse.json({
      order,
      gateway: effectiveGateway,
      ...clientPayload,
    });
  } catch (err) {
    console.error("Checkout creation error:", err);
    return NextResponse.json({ error: "Could not initiate checkout" }, { status: 500 });
  }
}
