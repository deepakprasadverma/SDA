import { SITE_CONFIG } from "@/config/site";
import { HOME_FAQS } from "@/data/faqs";

export function absoluteUrl(path = "/"): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_CONFIG.siteUrl}${cleanPath === "/" ? "" : cleanPath}`;
}

export function buildGlobalSchemas() {
  const hq = SITE_CONFIG.offices[0];
  const baseUrl = SITE_CONFIG.siteUrl;

  const organization = {
    "@context": "https://schema.org",
    "@type": ["EducationalOrganization", "LocalBusiness"],
    "@id": `${baseUrl}/#organization`,
    name: SITE_CONFIG.name,
    url: baseUrl,
    logo: `${baseUrl}/images/logo.svg`,
    image: `${baseUrl}/images/showcase/hero-students.jpg`,
    description:
      "Online internships, practical software & core engineering training programs, QR-verified certificates, and web/app/AI digital services from Hazaribagh, Jharkhand.",
    email: SITE_CONFIG.supportEmail,
    telephone: SITE_CONFIG.supportPhone,
    areaServed: ["IN", "Hazaribagh", "Jharkhand"],
    address: hq
      ? {
          "@type": "PostalAddress",
          streetAddress: hq.addressLine1,
          addressLocality: "Hazaribag",
          addressRegion: "Jharkhand",
          postalCode: "825301",
          addressCountry: "IN",
        }
      : undefined,
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        telephone: SITE_CONFIG.supportPhone,
        email: SITE_CONFIG.supportEmail,
        availableLanguage: ["en", "hi"],
      },
    ],
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${baseUrl}/#website`,
    url: baseUrl,
    name: SITE_CONFIG.name,
    publisher: { "@id": `${baseUrl}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: `${baseUrl}/internships?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return [organization, website];
}

export function buildFaqSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

export function buildBreadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildCourseSchema(course: {
  title: string;
  slug: string;
  shortDescription: string;
  durationMonths: number;
  totalHours: number;
  strikePrice: number;
  discountPrice: number;
  rating: number;
  reviewCount: number;
  level: string;
  category: { name: string };
  instructor: { name: string; title: string };
}) {
  const url = absoluteUrl(`/courses/${course.slug}`);
  const effectiveFee = course.discountPrice > 0 ? course.discountPrice : 0;
  const originalFee = course.strikePrice > 0 ? course.strikePrice : effectiveFee;

  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.shortDescription,
    url,
    provider: {
      "@type": "EducationalOrganization",
      name: SITE_CONFIG.name,
      sameAs: SITE_CONFIG.siteUrl,
    },
    educationalLevel: course.level,
    about: course.category.name,
    timeRequired: `PT${course.totalHours}H`,
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      courseWorkload: `${course.durationMonths} Month(s) (${course.totalHours} Hours)`,
      instructor: {
        "@type": "Person",
        name: course.instructor.name,
        jobTitle: course.instructor.title,
      },
    },
    offers: {
      "@type": "Offer",
      category: effectiveFee === 0 ? SITE_CONFIG.trial.badgeText : "Internship Program",
      price: String(effectiveFee),
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url,
      description:
        effectiveFee === 0
          ? `${SITE_CONFIG.trial.badgeText} (Original program fee: ₹${originalFee.toLocaleString("en-IN")}). ${SITE_CONFIG.trial.refundPolicySummary}.`
          : `₹${effectiveFee.toLocaleString("en-IN")} enrollment fee. ${SITE_CONFIG.trial.refundPolicySummary}.`,
    },
    ...(course.reviewCount > 0 && course.rating > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: course.rating,
            reviewCount: course.reviewCount,
          },
        }
      : {}),
  };
}
