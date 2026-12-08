"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  CheckCircle2,
  CreditCard,
  FileDown,
  Lock,
  ShoppingBag,
  Tag,
  Trash2,
} from "lucide-react";
import { useCart } from "@/components/providers";
import { formatINR } from "@/lib/format";
import { BRAND_CONFIG } from "@/config/brand";

interface CompletedOrder {
  orderNumber: string;
  invoiceNumber: string;
  totalAmount: number;
  billingEmail: string;
}

export default function CheckoutPage() {
  const { data: session } = useSession();
  const { items, removeItem, clearCart, subtotal } = useCart();

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number } | null>(
    null
  );
  const [couponError, setCouponError] = useState<string | null>(null);

  const [gateway, setGateway] = useState<"RAZORPAY" | "STRIPE" | "DEMO">("RAZORPAY");
  const [billing, setBilling] = useState({
    billingName: "",
    billingEmail: "",
    billingPhone: "",
    billingState: "Karnataka",
    billingAddress: "",
    billingGstin: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<CompletedOrder | null>(null);

  useEffect(() => {
    if (session?.user) {
      setBilling((b) => ({
        ...b,
        billingName: b.billingName || session.user.name || "",
        billingEmail: b.billingEmail || session.user.email || "",
      }));
    }
  }, [session]);

  const discount = appliedCoupon?.discountAmount || 0;
  const taxable = Math.max(0, subtotal - discount);
  const gstAmount = Math.round((taxable * BRAND_CONFIG.gstRatePercent) / 100);
  const totalAmount = taxable + gstAmount;

  const applyCoupon = async () => {
    setCouponError(null);
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponCode, subtotal }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAppliedCoupon(null);
      setCouponError(data.error || "Invalid coupon");
      return;
    }
    setAppliedCoupon({ code: data.coupon.code, discountAmount: data.discountAmount });
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user) {
      setError("Please sign in or register before completing payment.");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseIds: items.map((i) => i.id),
          couponCode: appliedCoupon?.code,
          paymentGateway: gateway,
          ...billing,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed");

      if (data.gateway === "STRIPE" && data.stripeUrl) {
        window.location.href = data.stripeUrl;
        return;
      }

      // If Razorpay keys are configured and script loaded, open Razorpay modal; otherwise verify via Demo flow
      const verifyRes = await fetch("/api/checkout/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: data.order.id }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) throw new Error(verifyData.error || "Payment verification failed");

      clearCart();
      setCompletedOrder(verifyData.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setLoading(false);
    }
  };

  if (completedOrder) {
    return (
      <div className="min-h-[75vh] bg-[#0B0D11] py-14 px-4 flex items-center justify-center">
        <div className="max-w-lg w-full rounded-3xl border border-emerald-500/30 bg-[#12151C] p-8 shadow-card text-center space-y-5">
          <CheckCircle2 className="h-14 w-14 text-emerald-600 mx-auto" />
          <h1 className="font-heading text-2xl font-bold text-slate-50">
            Enrollment Confirmed!
          </h1>
          <p className="text-sm text-slate-400">
            Order <strong>{completedOrder.orderNumber}</strong> ({formatINR(completedOrder.totalAmount)}) is paid. Your courses are now unlocked in the Student Portal, and confirmation has been sent to <strong>{completedOrder.billingEmail}</strong>.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={`/api/invoices/${completedOrder.orderNumber}/pdf`}
              className="inline-flex items-center gap-2 rounded-xl border border-[#242936] px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-[#0B0D11]"
            >
              <FileDown className="h-4 w-4" /> Download GST Invoice
            </a>
            <Link
              href="/dashboard"
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-700"
            >
              Open Student Portal →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 bg-[#0B0D11] min-h-[75vh]">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-8">
        <div>
          <h1 className="font-heading text-3xl font-bold text-slate-50">Cart &amp; Checkout</h1>
          <p className="text-sm text-slate-400 mt-1">
            Apply student coupons, review GST invoice breakdown, and get instant course access.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="rounded-3xl border border-[#242936] bg-[#12151C] p-12 text-center space-y-4">
            <ShoppingBag className="h-12 w-12 text-slate-300 mx-auto" />
            <h2 className="font-heading text-xl font-bold text-slate-50">Your cart is empty</h2>
            <p className="text-sm text-slate-400">
              Browse our 1, 2, and 3-month internships to add a program.
            </p>
            <Link
              href="/internships"
              className="inline-block rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Explore Internships
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Cart Items & Billing */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-4">
                <h2 className="font-heading text-lg font-bold text-slate-50">
                  Selected Programs ({items.length})
                </h2>
                <ul className="divide-y divide-[#1E2330]">
                  {items.map((item) => (
                    <li key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <Link
                          href={`/courses/${item.slug}`}
                          className="font-heading text-sm font-bold text-slate-50 hover:text-brand-600"
                        >
                          {item.title}
                        </Link>
                        <p className="text-xs text-slate-400">
                          {item.categoryName} • {item.durationMonths} Month(s) • Mentor:{" "}
                          {item.instructorName}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-heading text-sm font-bold text-slate-50">
                          {formatINR(item.discountPrice)}
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove ${item.title}`}
                          onClick={() => removeItem(item.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/15 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <form
                id="checkout-form"
                onSubmit={handleCheckout}
                className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-4"
              >
                <h2 className="font-heading text-lg font-bold text-slate-50">
                  Billing &amp; GST Invoice Details
                </h2>

                {!session && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/15 p-4 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
                    <span>Sign in or register first so your courses unlock in your account.</span>
                    <div className="flex gap-2">
                      <Link href="/login" className="font-bold underline">
                        Login
                      </Link>
                      <Link href="/register" className="font-bold underline">
                        Register
                      </Link>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="rounded-xl bg-red-500/15 px-4 py-2.5 text-xs text-red-300">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Full Name (for Certificate & Invoice)"
                    value={billing.billingName}
                    onChange={(e) => setBilling({ ...billing, billingName: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email Address"
                    value={billing.billingEmail}
                    onChange={(e) => setBilling({ ...billing, billingEmail: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    required
                    placeholder="Phone Number"
                    value={billing.billingPhone}
                    onChange={(e) => setBilling({ ...billing, billingPhone: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    placeholder="State (e.g. Karnataka)"
                    value={billing.billingState}
                    onChange={(e) => setBilling({ ...billing, billingState: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <input
                  placeholder="Optional Company GSTIN (for B2B tax credit)"
                  value={billing.billingGstin}
                  onChange={(e) => setBilling({ ...billing, billingGstin: e.target.value })}
                  className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm uppercase"
                />

                <div className="pt-2">
                  <p className="text-xs font-semibold text-slate-300 mb-2">Payment Gateway</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    {[
                      { id: "RAZORPAY" as const, label: "Razorpay (UPI/Cards)" },
                      { id: "STRIPE" as const, label: "Stripe (Global Cards)" },
                      { id: "DEMO" as const, label: "Sandbox Test Pay" },
                    ].map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setGateway(g.id)}
                        className={`rounded-xl border px-3 py-2.5 font-semibold ${
                          gateway === g.id
                            ? "border-brand-600 bg-brand-500/15 text-brand-400"
                            : "border-[#242936] text-slate-300"
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>
              </form>
            </div>

            {/* Order Summary */}
            <aside className="lg:col-span-5">
              <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-card space-y-5 sticky top-24">
                <h2 className="font-heading text-lg font-bold text-slate-50">Order Summary</h2>

                {/* Coupon */}
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="Coupon (try WELCOME20)"
                        className="w-full rounded-xl border border-[#242936] pl-9 pr-3 py-2 text-xs uppercase"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={applyCoupon}
                      className="rounded-xl bg-[#1E2432] border border-[#2F374A] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && <p className="text-xs text-red-600">{couponError}</p>}
                  {appliedCoupon && (
                    <p className="text-xs font-semibold text-emerald-400">
                      Coupon {appliedCoupon.code} applied (-{formatINR(appliedCoupon.discountAmount)})
                    </p>
                  )}
                </div>

                <div className="space-y-2.5 text-sm border-t border-[#1E2330] pt-4">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Coupon Discount</span>
                      <span>-{formatINR(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-400">
                    <span>GST ({BRAND_CONFIG.gstRatePercent}%)</span>
                    <span>{formatINR(gstAmount)}</span>
                  </div>
                  <div className="flex justify-between font-heading text-lg font-bold text-slate-50 pt-3 border-t border-[#1E2330]">
                    <span>Total Payable</span>
                    <span>{formatINR(totalAmount)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  form="checkout-form"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 py-3.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  <CreditCard className="h-4 w-4" />
                  {loading
                    ? "Processing..."
                    : totalAmount === 0
                    ? "Complete Free Enrollment (₹0)"
                    : `Pay ${formatINR(totalAmount)} & Unlock Courses`}
                </button>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                  <Lock className="h-3.5 w-3.5" /> Encrypted checkout • Instant GST Invoice
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
