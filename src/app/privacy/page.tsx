// TODO: Get reviewed by a lawyer before launch.
import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Privacy Policy | ${SITE_CONFIG.name}`,
  description: `How ${SITE_CONFIG.name} collects, uses, protects, and retains student and payment data.`,
};

export default function PrivacyPage() {
  const hq = SITE_CONFIG.offices[0];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-700">
          Legal &amp; Data Protection
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-slate-900">Privacy Policy</h1>
        <p className="mt-2 text-sm text-slate-500">
          Effective for {SITE_CONFIG.name} ({SITE_CONFIG.siteUrl}) &bull; Contact:{" "}
          <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="font-semibold text-blue-600 hover:underline">
            {SITE_CONFIG.supportEmail}
          </a>
        </p>

        <div className="mt-8 space-y-7 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-lg font-bold text-slate-900">1. Information We Collect &amp; Why</h2>
            <p className="mt-2">
              We collect only the personal information needed to run our online internship, training,
              certification, and support services:
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Name &amp; Email Address:</strong> Used for account creation, sign-in, course enrollment,
                offer letters, certificate issuance, and support communication.
              </li>
              <li>
                <strong>College / Institution Details:</strong> Used on internship offer letters, training records,
                and completion certificates where academic verification is required.
              </li>
              <li>
                <strong>UPI ID &amp; Bank Account Details:</strong> Collected only when you explicitly submit a refund
                request or referral payout request.
              </li>
              <li>
                <strong>Submission Timestamps (Date &amp; Time):</strong> Recorded automatically when you register,
                enroll in a trial or paid program, submit internship tasks/projects, accept consent terms, or submit
                a refund, placement, or contact form — used for audit trails, 7-day refund eligibility checks, and
                certificate verification.
              </li>
            </ul>
          </section>

          <section className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <h2 className="text-base font-bold text-emerald-950">2. Strict Use of UPI ID &amp; Bank Account Details</h2>
            <p className="mt-1.5 text-emerald-900">
              Your UPI ID, bank account number, account holder name, and IFSC code are used{" "}
              <strong>exclusively for processing approved refunds and eligible referral payouts</strong>. They are
              never used for marketing, analytics, profiling, or any unrelated transaction, and are never shared with
              third parties except as required to execute your bank/UPI transfer.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">3. How Long We Keep Your Data</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Account, Enrollment &amp; Certificate Records:</strong> Retained while your account remains
                active so you can access completed coursework and employers or colleges can verify your issued
                certificates using their unique verification IDs.
              </li>
              <li>
                <strong>UPI ID &amp; Bank Account Details:</strong> Retained only until your refund or payout is
                completed and reconciliation records required by Indian accounting/tax rules are satisfied, after
                which they may be deleted or anonymized upon request.
              </li>
              <li>
                <strong>Support &amp; Lead Inquiries:</strong> Retained only as long as necessary to respond to your
                request and resolve follow-up questions.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">4. Who Can Access Your Data</h2>
            <p className="mt-2">
              Access to personal data is restricted to authorized {SITE_CONFIG.name} personnel and platform
              administrators on a strict need-to-know basis for student onboarding, project review, certificate
              generation, and refund processing. We do not sell, rent, or trade student personal data to third
              parties or advertisers.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">5. Third-Party Service Providers</h2>
            <p className="mt-2">
              To operate our website reliably, your information is processed by trusted infrastructure providers
              strictly on our behalf:
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Cloud Hosting &amp; CDN:</strong> Application hosting and edge delivery (Vercel).
              </li>
              <li>
                <strong>Managed PostgreSQL Database:</strong> Secure storage of user accounts, enrollments, task
                submissions, certificates, and refund request logs.
              </li>
              <li>
                <strong>Transactional Email Services:</strong> Delivery of onboarding emails, internship kit materials,
                password resets, and support replies.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">6. Your Rights (Access, Correction &amp; Deletion)</h2>
            <p className="mt-2">You have full rights over your personal data:</p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Right of Access:</strong> Request a copy of the personal data we hold about you.
              </li>
              <li>
                <strong>Right to Correction:</strong> Request updates to inaccurate name, email, or college details
                (or edit them in your Student Dashboard).
              </li>
              <li>
                <strong>Right to Deletion:</strong> Request deletion of your account, UPI/bank details, and personal
                records (subject to mandatory accounting/legal retention obligations).
              </li>
            </ul>
            <p className="mt-3">
              To exercise any of these rights, email us at{" "}
              <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="font-semibold text-blue-600 hover:underline">
                {SITE_CONFIG.supportEmail}
              </a>{" "}
              with your registered email address and request details.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">7. Related Policies &amp; Contact</h2>
            <p className="mt-2">
              Please also review our{" "}
              <Link href="/refund-policy" className="font-semibold text-blue-600 hover:underline">
                Refund Policy (7-Day 100% Money-Back Guarantee)
              </Link>{" "}
              and{" "}
              <Link href="/terms" className="font-semibold text-blue-600 hover:underline">
                Terms &amp; Conditions
              </Link>
              .
            </p>
            {hq && (
              <p className="mt-2 text-slate-600">
                {SITE_CONFIG.name} &bull; {hq.addressLine1}, {hq.addressLine2} &bull; Email:{" "}
                {SITE_CONFIG.supportEmail} &bull; Helpline: {SITE_CONFIG.supportPhone}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
