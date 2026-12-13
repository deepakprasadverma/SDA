// TODO: Get reviewed by a lawyer before launch.
import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Refund Policy | ${SITE_CONFIG.name}`,
  description: `7-day 100% money-back refund policy, payout processing timeline, and UPI/bank data privacy at ${SITE_CONFIG.name}.`,
};

export default function RefundPolicyPage() {
  const hq = SITE_CONFIG.offices[0];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
          {SITE_CONFIG.trial.refundPolicySummary}
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-slate-900">Refund Policy</h1>
        <p className="mt-2 text-sm text-slate-500">
          Clear, student-friendly refund guarantee for {SITE_CONFIG.name} &bull; Support:{" "}
          <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="font-semibold text-blue-600 hover:underline">
            {SITE_CONFIG.supportEmail}
          </a>
        </p>

        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-base font-bold text-emerald-950">
            {SITE_CONFIG.trial.refundPolicySummary} &mdash; No completion cap or hidden deduction.
          </p>
          <p className="mt-1 text-sm text-emerald-900">
            {SITE_CONFIG.trial.refundProcessingNote}
          </p>
        </div>

        <div className="mt-8 space-y-7 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-lg font-bold text-slate-900">1. Eligibility (7-Day 100% Money-Back Policy)</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Free Trial Enrollments (₹0):</strong> Programs started during the limited free trial period
                cost ₹0 and can be discontinued anytime with zero charges.
              </li>
              <li>
                <strong>Paid Enrollments &amp; Digital Bundles:</strong> You are eligible for a{" "}
                <strong>100% refund within 7 calendar days</strong> of your purchase timestamp, regardless of how many
                lessons you have viewed.
              </li>
              <li>
                Refund requests can be submitted directly from our{" "}
                <Link href="/refund" className="font-semibold text-blue-600 hover:underline">
                  One Click Refund Portal
                </Link>{" "}
                or by emailing{" "}
                <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="font-semibold text-blue-600 hover:underline">
                  {SITE_CONFIG.supportEmail}
                </a>{" "}
                with your Order ID.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">2. Processing Timeline</h2>
            <p className="mt-2">
              Once a refund request is submitted, our team verifies the order timestamp and processes eligible refunds
              within <strong>5–7 business days</strong> to your provided UPI ID or bank account. You can also check live
              request status on the{" "}
              <Link href="/refund" className="font-semibold text-blue-600 hover:underline">
                One Click Refund page
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">3. Data Collected for Refunds &amp; Privacy Safeguards</h2>
            <p className="mt-2">
              When you file a refund request, we collect your name, registered email, Order ID, UPI ID or bank account
              details (account holder name, account number, IFSC), and the exact submission timestamp (date and time).
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Purpose Limitation:</strong> Your UPI ID and bank account details are used{" "}
                <strong>strictly and exclusively to process your refund</strong>.
              </li>
              <li>
                <strong>Retention &amp; Access:</strong> Records are accessible only to authorized platform
                administrators and retained only as long as needed to settle the refund and meet accounting records.
              </li>
              <li>
                <strong>Third-Party Services &amp; Your Rights:</strong> Data is stored in our hosted PostgreSQL
                database and emailed via our transactional email service solely to fulfill your request. You may
                request access, correction, or deletion of your personal data anytime by writing to{" "}
                <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="font-semibold text-blue-600 hover:underline">
                  {SITE_CONFIG.supportEmail}
                </a>
                .
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">4. Contact Us for Refund Help</h2>
            <p className="mt-2">
              Email:{" "}
              <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="font-semibold text-blue-600 hover:underline">
                {SITE_CONFIG.supportEmail}
              </a>{" "}
              &bull; WhatsApp / Helpline: {SITE_CONFIG.supportPhone}
            </p>
            {hq && (
              <p className="mt-1 text-slate-600">
                {SITE_CONFIG.name} &bull; {hq.addressLine1}, {hq.addressLine2}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
