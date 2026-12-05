import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { sendTemplatedNotification } from "@/lib/notifications";
import { BRAND_CONFIG } from "@/config/brand";
import { generateCode } from "@/lib/format";

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      orderId,
      razorpayPaymentId,
      razorpayOrderId,
      razorpaySignature,
      stripeSessionId,
    } = await req.json();

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true, user: true },
    });

    if (!order || order.userId !== session.user.id) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.status === "PAID") {
      return NextResponse.json({ order, alreadyPaid: true });
    }

    let verifiedPaymentId = `demo_pay_${Date.now()}`;

    if (order.paymentGateway === "RAZORPAY") {
      if (!process.env.RAZORPAY_KEY_SECRET) {
        return NextResponse.json({ error: "Razorpay secret not configured" }, { status: 500 });
      }
      const expectedSig = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex");

      if (expectedSig !== razorpaySignature) {
        return NextResponse.json({ error: "Invalid Razorpay signature" }, { status: 400 });
      }
      verifiedPaymentId = razorpayPaymentId;
    } else if (order.paymentGateway === "STRIPE") {
      if (!process.env.STRIPE_SECRET_KEY || !stripeSessionId) {
        return NextResponse.json({ error: "Invalid Stripe verification" }, { status: 400 });
      }
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const cs = await stripe.checkout.sessions.retrieve(stripeSessionId);
      if (cs.payment_status !== "paid") {
        return NextResponse.json({ error: "Stripe payment not completed" }, { status: 400 });
      }
      verifiedPaymentId = String(cs.payment_intent || cs.id);
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const paid = await tx.order.update({
        where: { id: order.id },
        data: { status: "PAID", gatewayPaymentId: verifiedPaymentId },
        include: { items: true },
      });

      if (order.couponCode) {
        await tx.coupon.updateMany({
          where: { code: order.couponCode },
          data: { usedCount: { increment: 1 } },
        });
      }

      for (const item of order.items) {
        await tx.enrollment.upsert({
          where: {
            userId_courseId: {
              userId: order.userId,
              courseId: item.courseId,
            },
          },
          update: { status: "ACTIVE", orderId: order.id },
          create: {
            userId: order.userId,
            courseId: item.courseId,
            orderId: order.id,
            offerLetterCode: generateCode("OFR-2026", 6),
            status: "ACTIVE",
          },
        });

        await tx.course.update({
          where: { id: item.courseId },
          data: { enrolledCount: { increment: 1 } },
        });
      }

      // Credit referrer if first paid order for referred student
      if (order.user.referredById) {
        const priorRef = await tx.referralTransaction.findFirst({
          where: { referredUserId: order.user.id },
        });
        if (!priorRef) {
          const metric = await tx.siteMetric.findUnique({
            where: { key: "referral_reward_inr" },
          });
          const reward = metric?.value ?? BRAND_CONFIG.defaultReferralRewardInr;

          await tx.referralTransaction.create({
            data: {
              referrerId: order.user.referredById,
              referredUserId: order.user.id,
              orderId: order.id,
              amount: reward,
              status: "CREDITED",
            },
          });

          await tx.user.update({
            where: { id: order.user.referredById },
            data: {
              walletBalance: { increment: reward },
              totalEarned: { increment: reward },
            },
          });
        }
      }

      return paid;
    });

    await sendTemplatedNotification({
      templateKey: "ORDER_CONFIRMATION_EMAIL",
      channel: "EMAIL",
      recipient: order.billingEmail,
      variables: {
        name: order.billingName,
        orderNumber: order.orderNumber,
        amount: order.totalAmount,
        invoiceNumber: order.invoiceNumber,
      },
    });

    return NextResponse.json({ order: updatedOrder });
  } catch (err) {
    console.error("Checkout verification error:", err);
    return NextResponse.json({ error: "Payment verification failed" }, { status: 500 });
  }
}
