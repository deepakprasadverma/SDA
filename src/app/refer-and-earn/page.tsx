import React from "react";
import Link from "next/link";
import { CheckCircle2, Gift, Share2, Wallet } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { getLiveMetrics } from "@/lib/metrics";
import { formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Refer & Earn",
  description: "Invite friends to internships and earn wallet rewards withdrawable via UPI or bank.",
};

export default async function ReferAndEarnPage() {
  let reward = BRAND_CONFIG.defaultReferralRewardInr;
  try {
    const m = await getLiveMetrics();
    reward = m.referralRewardInr;
  } catch {
    // fallback
  }

  return (
    <div className="py-14 bg-[#0B0D11]">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-12">
        <div className="rounded-3xl bg-gradient-to-br from-brand-700 to-slate-900 p-8 sm:p-12 text-white shadow-card flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#12151C]/15 px-3 py-1 text-xs font-semibold">
              <Gift className="h-3.5 w-3.5" /> Campus Ambassador &amp; Referral Program
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold">
              Earn {formatINR(reward)} for Every Peer Who Enrolls
            </h1>
            <p className="text-sm sm:text-base text-brand-100 leading-relaxed">
              Share your unique referral code or invite link from your Student Dashboard. When your
              friend completes their first enrollment, {formatINR(reward)} is credited straight to
              your referral wallet.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/dashboard?tab=referrals"
                className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-brand-400 hover:bg-brand-500/15"
              >
                Open My Referral Wallet
              </Link>
              <Link
                href="/register"
                className="rounded-xl border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-[#12151C]/10"
              >
                Register to Get Link
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-[#12151C]/10 border border-white/20 p-6 w-full lg:w-80 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-200">
              Reward Rules
            </p>
            <div className="flex justify-between text-sm border-b border-white/10 pb-2">
              <span>Per Referral Reward</span>
              <strong>{formatINR(reward)}</strong>
            </div>
            <div className="flex justify-between text-sm border-b border-white/10 pb-2">
              <span>Minimum Payout</span>
              <strong>₹250</strong>
            </div>
            <div className="flex justify-between text-sm">
              <span>Payout Channels</span>
              <strong>UPI / Bank</strong>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Share2,
              title: "1. Share Unique Link",
              desc: "Copy your personal referral URL or code from your Student Dashboard.",
            },
            {
              icon: CheckCircle2,
              title: "2. Friend Enrolls",
              desc: "Your friend registers with your link and enrolls in any 1, 2, or 3-month track.",
            },
            {
              icon: Wallet,
              title: "3. Request UPI Payout",
              desc: "Track credits in real time and submit a payout request anytime above ₹250.",
            },
          ].map((step) => (
            <div
              key={step.title}
              className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-600 mb-4">
                <step.icon className="h-5 w-5" />
              </div>
              <h2 className="font-heading text-lg font-bold text-slate-50">{step.title}</h2>
              <p className="mt-2 text-sm text-slate-400">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
