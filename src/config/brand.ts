export interface OfficeLocation {
  label: string;
  city: string;
  addressLine1: string;
  addressLine2: string;
  phone: string;
  email: string;
}

export const BRAND_CONFIG = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "[YOUR BRAND]",
  tagline: "Industry-Ready Online Internships & Practical Tech Training",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@yourbrand.example",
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
      city: "Bengaluru, Karnataka",
      addressLine1: "4th Floor, Tech Park Tower B, Outer Ring Road",
      addressLine2: "Bellandur, Bengaluru - 560103, India",
      phone: "+91 80 4000 1001",
      email: "hq@yourbrand.example",
    },
    {
      label: "Regional Office — North",
      city: "Noida, Uttar Pradesh",
      addressLine1: "Suite 302, Innovation Hub, Sector 62",
      addressLine2: "Noida - 201309, India",
      phone: "+91 120 4000 2002",
      email: "north@yourbrand.example",
    },
    {
      label: "Regional Office — West",
      city: "Pune, Maharashtra",
      addressLine1: "2nd Floor, Knowledge Square, Hinjewadi Phase 1",
      addressLine2: "Pune - 411057, India",
      phone: "+91 20 4000 3003",
      email: "west@yourbrand.example",
    },
  ] as OfficeLocation[],

  socials: [
    { name: "LinkedIn", href: "https://www.linkedin.com", handle: "@yourbrand" },
    { name: "YouTube", href: "https://www.youtube.com", handle: "@yourbrand" },
    { name: "Instagram", href: "https://www.instagram.com", handle: "@yourbrand" },
    { name: "GitHub", href: "https://github.com", handle: "yourbrand-edu" },
    { name: "X / Twitter", href: "https://x.com", handle: "@yourbrand" },
  ],
};

export function getWhatsAppUrl(customText?: string): string {
  const message = encodeURIComponent(
    customText ||
      `Hello ${BRAND_CONFIG.name} Support Team, I would like information about your internships and training programs.`
  );
  return `https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${message}`;
}
