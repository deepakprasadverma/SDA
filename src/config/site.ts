export interface OfficeLocation {
  label: string;
  city: string;
  addressLine1: string;
  addressLine2: string;
  phone: string;
  email: string;
}

function resolveSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  const vercelProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProdUrl) {
    const withProtocol = vercelProdUrl.startsWith("http")
      ? vercelProdUrl
      : `https://${vercelProdUrl}`;
    return withProtocol.replace(/\/+$/, "");
  }

  return "https://sda-sand.vercel.app";
}

export const SITE_CONFIG = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "Spark Digital Architecture",
  tagline: "Industry-Ready Online Internships & Practical Tech Training",
  siteUrl: resolveSiteUrl(),
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "syntrixad@gmail.com",
  supportPhone: "+91 7631740228",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "917631740228",
  defaultReferralRewardInr: Number(process.env.NEXT_PUBLIC_REFERRAL_REWARD_INR || 250),
  gstRatePercent: Number(process.env.GST_RATE_PERCENT || 18),
  seo: {
    googleVerification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
  },

  // Owner to fill CIN, ISO number, Approval ID, and tax IDs via env vars or right here before launch.
  compliance: {
    cin: process.env.NEXT_PUBLIC_COMPANY_CIN || "",
    isoNumber: process.env.NEXT_PUBLIC_ISO_NUMBER || "",
    approvalId: process.env.NEXT_PUBLIC_APPROVAL_ID || "",
    educationPartner: process.env.NEXT_PUBLIC_EDUCATION_PARTNER || "",
    gstin: process.env.COMPANY_GSTIN || "",
    pan: process.env.COMPANY_PAN || "",
  },

  trial: {
    isActive: false,
    badgeText: "Free during trial",
    // TODO: Owner to set the exact trial end date before launch (e.g. "2026-12-31"). Leave null until set.
    endDate: (process.env.NEXT_PUBLIC_TRIAL_END_DATE || null) as string | null,
    defaultOriginalPriceNote: "Original program fee applies after trial",
    refundGuaranteeDays: 7,
    refundPolicySummary: "100% money back within 7 days",
    refundProcessingNote: "Approved refunds are processed within 5–7 business days via UPI or bank transfer.",
  },

  offices: [
    {
      label: "Headquarters (HQ)",
      city: "Hazaribagh, Jharkhand",
      addressLine1: "Near Vinoba Bhave University, Hazaribag",
      addressLine2: "Hazaribag - 825301, Jharkhand, India",
      phone: "+91 7631740228",
      email: "syntrixad@gmail.com",
    },
  ] as OfficeLocation[],

  // TODO: Replace with real official social media profile URLs before launch.
  socials: [
    { name: "LinkedIn", href: "https://www.linkedin.com", handle: "@sparkdigitalarchitecture" },
    { name: "YouTube", href: "https://www.youtube.com", handle: "@sparkdigitalarchitecture" },
    { name: "Instagram", href: "https://www.instagram.com", handle: "@sparkdigitalarchitecture" },
    { name: "GitHub", href: "https://github.com", handle: "sparkdigitalarchitecture" },
    { name: "X / Twitter", href: "https://x.com", handle: "@sparkdigitalarch" },
  ],
};

export function getWhatsAppUrl(customText?: string): string {
  const message = encodeURIComponent(
    customText ||
      `Hello ${SITE_CONFIG.name} Support Team, I would like information about your internships and training programs.`
  );
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${message}`;
}
