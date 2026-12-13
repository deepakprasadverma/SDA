import { SITE_CONFIG, getWhatsAppUrl, type OfficeLocation } from "@/config/site";

export type { OfficeLocation };
export { getWhatsAppUrl };

export const BRAND_CONFIG = {
  ...SITE_CONFIG,
  companyGstin: SITE_CONFIG.compliance.gstin,
  companyPan: SITE_CONFIG.compliance.pan,
  accreditation: {
    companyRegistrationId: SITE_CONFIG.compliance.cin,
    approvalId: SITE_CONFIG.compliance.approvalId,
    isoNumber: SITE_CONFIG.compliance.isoNumber,
    educationPartner: SITE_CONFIG.compliance.educationPartner,
    approvalsSummary:
      SITE_CONFIG.compliance.cin || SITE_CONFIG.compliance.approvalId || SITE_CONFIG.compliance.isoNumber
        ? "Verified institutional and statutory registrations."
        : "Registration and compliance details will be published here once finalized.",
  },
};
