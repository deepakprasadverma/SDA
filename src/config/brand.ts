export interface OfficeLocation {
  label: string;
  city: string;
  addressLine1: string;
  addressLine2: string;
  phone: string;
  email: string;
}

export const BRAND_CONFIG = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "Spark Digital Architecture",
  tagline: "Industry-Ready Online Internships & Practical Tech Training",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  supportEmail:
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@sparkdigitalarchitecture.com",
  supportPhone: "+91 98765 43210",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210",
  defaultReferralRewardInr: Number(process.env.NEXT_PUBLIC_REFERRAL_REWARD_INR || 250),
  gstRatePercent: Number(process.env.GST_RATE_PERCENT || 18),
  companyGstin: process.env.COMPANY_GSTIN || "YOUR_COMPANY_GSTIN_PLACEHOLDER",
  companyPan: process.env.COMPANY_PAN || "YOUR_COMPANY_PAN_PLACEHOLDER",

  // Replace these placeholders with your real, verifiable registration & accreditation IDs before production launch.
  accreditation: {
    companyRegistrationId: "CIN / Reg. ID: [YOUR_REGISTRATION_ID_PLACEHOLDER]",
    approvalId: "Approval ID: [YOUR_APPROVAL_ID_PLACEHOLDER]",
    isoNumber: "ISO Certificate No.: [YOUR_ISO_NUMBER_PLACEHOLDER]",
    educationPartner: "Education Partner: [YOUR_EDUCATION_PARTNER_PLACEHOLDER]",
    approvalsSummary:
      "Replace with verified institutional approvals, MSME/MCA registration, or academic MoUs.",
  },

  offices: [
    {
      label: "Headquarters (HQ)",
      city: "Hazaribag, Jharkhand",
      addressLine1: "Near Vinoba Bhave University, Hazaribag",
      addressLine2: "Hazaribag - 825301, Jharkhand, India",
      phone: "+91 6546 400 101",
      email: "hq@sparkdigitalarchitecture.com",
    },
    {
      label: "Regional Office — North",
      city: "Noida, Uttar Pradesh",
      addressLine1: "Suite 302, Innovation Hub, Sector 62",
      addressLine2: "Noida - 201309, India",
      phone: "+91 120 4000 202",
      email: "north@sparkdigitalarchitecture.com",
    },
    {
      label: "Regional Office — East",
      city: "Ranchi, Jharkhand",
      addressLine1: "2nd Floor, Tech Plaza, Lalpur",
      addressLine2: "Ranchi - 834001, Jharkhand, India",
      phone: "+91 651 4000 303",
      email: "east@sparkdigitalarchitecture.com",
    },
  ] as OfficeLocation[],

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
      `Hello ${BRAND_CONFIG.name} Support Team, I would like information about your internships and training programs.`
  );
  return `https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${message}`;
}
