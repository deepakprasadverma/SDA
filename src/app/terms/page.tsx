// TODO: Get reviewed by a lawyer before launch.
import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Terms & Conditions | ${SITE_CONFIG.name}`,
  description: `Terms of use, trial enrollment terms, 7-day refund terms, and certification rules for ${SITE_CONFIG.name}.`,
};

export default function TermsPage() {
  const hq = SITE_CONFIG.offices[0];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-700">
          Platform Agreement
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-slate-900">Terms &amp; Conditions</h1>
        <p className="mt-2 text-sm text-slate-500">
          Applies to all visitors and learners on {SITE_CONFIG.name} &bull; Contact:{" "}
          <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="font-semibold text-blue-600 hover:underline">
            {SITE_CONFIG.supportEmail}
          </a>
        </p>

        <div className="mt-8 space-y-7 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-lg font-bold text-slate-900">1. Acceptance of Terms &amp; Collected Data</h2>
            <p className="mt-2">
              By creating an account, enrolling in a program, or submitting any form on {SITE_CONFIG.name}, you
              agree to these Terms &amp; Conditions and our{" "}
              <Link href="/privacy" className="font-semibold text-blue-600 hover:underline">
                Privacy Policy
              </Link>
              . We collect your name, email, college details, optional UPI ID/bank account details (only for refunds
              or payouts), and exact submission timestamps (date and time) to administer enrollments, verify task
              submissions, issue certificates, and process refunds.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">2. Trial Access, Pricing &amp; Paid Programs</h2>
            <p className="mt-2">
              Programs displayed as <strong>&ldquo;{SITE_CONFIG.trial.badgeText}&rdquo;</strong> are offered free of
              charge only during the active trial period. Original program fees (displayed alongside each program)
              apply outside the trial period or once a trial offer concludes. {SITE_CONFIG.name} reserves the right
              to set or update program pricing and trial end dates with notice on the platform.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">3. 7-Day 100% Money-Back Guarantee</h2>
            <p className="mt-2">
              All paid purchases are covered by our{" "}
              <Link href="/refund-policy" className="font-semibold text-blue-600 hover:underline">
                {SITE_CONFIG.trial.refundPolicySummary}
              </Link>{" "}
              guarantee. If you request a refund within 7 calendar days of your paid purchase timestamp via the One
              Click Refund portal or by emailing {SITE_CONFIG.supportEmail}, we will refund 100% of the paid amount.
              {` `}{SITE_CONFIG.trial.refundProcessingNote} UPI ID or bank account details submitted in refund forms are
              used strictly to transfer your refund.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">4. Internship Tasks, Academic Integrity &amp; Certificates</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                Offer letters, internship completion certificates, and Letters of Recommendation (LoR) are issued
                only to the registered student whose name and college details appear on the enrollment record.
              </li>
              <li>
                Sequential internship tasks and final project submissions must represent your own original work.
                Submitting plagiarized work or impersonating another learner may lead to certificate revocation.
              </li>
              <li>
                Every issued certificate carries a unique verification ID that employers and colleges can verify
                publicly on our{" "}
                <Link href="/verify-certificate" className="font-semibold text-blue-600 hover:underline">
                  Verify Certificate
                </Link>{" "}
                page.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">5. Account Responsibility &amp; Acceptable Use</h2>
            <p className="mt-2">
              Your account is personal and non-transferable. You agree not to share login credentials, redistribute
              paid course downloads, scrape platform content, or attempt unauthorized access to administrative or
              database systems.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">6. Third-Party Infrastructure &amp; User Rights</h2>
            <p className="mt-2">
              {SITE_CONFIG.name} relies on third-party hosting, managed database, and email delivery providers to
              serve platform features. You may request access to, correction of, or deletion of your personal data at
              any time by contacting{" "}
              <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="font-semibold text-blue-600 hover:underline">
                {SITE_CONFIG.supportEmail}
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">7. Governing Law &amp; Contact</h2>
            <p className="mt-2">
              These terms are governed by the laws of India. For questions, grievance resolution, or legal notices,
              write to{" "}
              <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="font-semibold text-blue-600 hover:underline">
                {SITE_CONFIG.supportEmail}
              </a>
              .
            </p>
            {hq && (
              <p className="mt-2 text-slate-600">
                {SITE_CONFIG.name} &bull; {hq.addressLine1}, {hq.addressLine2} &bull; Helpline:{" "}
                {SITE_CONFIG.supportPhone}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
