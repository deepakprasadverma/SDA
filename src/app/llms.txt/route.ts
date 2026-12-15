import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SITE_CONFIG } from "@/config/site";
import { getLiveMetrics } from "@/lib/metrics";

export const revalidate = 300;

export async function GET() {
  const baseUrl = SITE_CONFIG.siteUrl;
  let metrics = {
    ecosystem: { instructors: 0, courses: 0, materialGb: 0, libraries: 0 },
    stats: { totalInterns: 0, certificatesIssued: 0, totalReviews: 0, averageRating: null as number | null },
  };
  let featured: { title: string; slug: string; durationMonths: number; shortDescription: string }[] = [];

  try {
    [metrics, featured] = await Promise.all([
      getLiveMetrics(),
      prisma.course.findMany({
        where: { status: "PUBLISHED", isInternship: true },
        orderBy: [{ isFeatured: "desc" }, { enrolledCount: "desc" }],
        take: 12,
        select: { title: true, slug: true, durationMonths: true, shortDescription: true },
      }),
    ]);
  } catch {
    // Graceful fallback when DB is unreachable during offline build
  }

  const hq = SITE_CONFIG.offices[0];
  const lines = [
    `# ${SITE_CONFIG.name}`,
    ``,
    `> ${SITE_CONFIG.tagline}. Practical 1, 2, and 3-month online internships with domain roadmap videos, sequential task unlock, 1-on-1 mentor reviews, Offer Letter, Letter of Recommendation (LoR), QR-verified certificates, and web/app/AI digital services.`,
    ``,
    `## Key Facts`,
    `- Organization: ${SITE_CONFIG.name}`,
    `- Headquarters: ${hq ? `${hq.addressLine1}, ${hq.addressLine2}` : "Hazaribagh, Jharkhand, India"}`,
    `- Contact Email: ${SITE_CONFIG.supportEmail}`,
    `- Helpline / WhatsApp: ${SITE_CONFIG.supportPhone}`,
    `- Published Programs: ${metrics.ecosystem.courses}`,
    `- Industry Mentors: ${metrics.ecosystem.instructors}`,
    `- Enrolled Learners: ${metrics.stats.totalInterns}`,
    `- Certificates Issued: ${metrics.stats.certificatesIssued}`,
    `- Pricing & Trial: ${SITE_CONFIG.trial.badgeText} (original program fee shown on each program page)`,
    `- Refund Policy: ${SITE_CONFIG.trial.refundPolicySummary} (${SITE_CONFIG.trial.refundProcessingNote})`,
    ``,
    `## Primary Pages`,
    `- [Homepage](${baseUrl}/): Overview, featured internships, how it works, digital services, FAQs`,
    `- [Internships Catalog](${baseUrl}/internships): Filterable catalog across 16+ tech and core engineering domains`,
    `- [Digital Services](${baseUrl}/services): Custom web portals, mobile apps, cloud DevOps, and AI automation`,
    `- [Verify Certificate](${baseUrl}/verify-certificate): Public QR/ID verification portal for colleges and recruiters`,
    `- [Placements & Drives](${baseUrl}/placements): Hiring drives, hackathons, project review booking, and careers`,
    `- [About](${baseUrl}/about): Company profile and compliance details`,
    `- [Refund Policy](${baseUrl}/refund-policy): 7-day 100% money-back guarantee details`,
    `- [Privacy Policy](${baseUrl}/privacy) & [Terms](${baseUrl}/terms): Legal and data-protection policies`,
    ``,
    `## Highlighted Internship Tracks`,
    ...featured.map(
      (c) => `- [${c.title} (${c.durationMonths}M)](${baseUrl}/courses/${c.slug}): ${c.shortDescription}`
    ),
    ``,
    `## Extended Reference`,
    `- [Full AI Reference Index](${baseUrl}/llms-full.txt): Complete catalog, FAQs, and policy reference`,
    `- [XML Sitemap](${baseUrl}/sitemap.xml)`,
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
