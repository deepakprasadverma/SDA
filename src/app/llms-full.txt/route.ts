import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SITE_CONFIG } from "@/config/site";
import { HOME_FAQS } from "@/data/faqs";

export const revalidate = 300;

export async function GET() {
  const baseUrl = SITE_CONFIG.siteUrl;
  let courses: {
    title: string;
    slug: string;
    durationMonths: number;
    totalHours: number;
    level: string;
    strikePrice: number;
    shortDescription: string;
    category: { name: string };
    instructor: { name: string };
  }[] = [];
  let posts: { title: string; slug: string; category: string; excerpt: string }[] = [];

  try {
    [courses, posts] = await Promise.all([
      prisma.course.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { title: "asc" },
        select: {
          title: true,
          slug: true,
          durationMonths: true,
          totalHours: true,
          level: true,
          strikePrice: true,
          shortDescription: true,
          category: { select: { name: true } },
          instructor: { select: { name: true } },
        },
      }),
      prisma.blogPost.findMany({
        where: { isPublished: true },
        orderBy: { publishedAt: "desc" },
        select: { title: true, slug: true, category: true, excerpt: true },
      }),
    ]);
  } catch {
    // Graceful fallback
  }

  const lines = [
    `# ${SITE_CONFIG.name} — Full Reference for Answer & Generative Engines`,
    ``,
    `Website: ${baseUrl}`,
    `Support Email: ${SITE_CONFIG.supportEmail}`,
    `Helpline / WhatsApp: ${SITE_CONFIG.supportPhone}`,
    `Headquarters: Hazaribagh, Jharkhand, India (Near Vinoba Bhave University, Hazaribag - 825301)`,
    ``,
    `## How Internships Work`,
    `1. Register & enroll in any internship (${SITE_CONFIG.trial.badgeText}).`,
    `2. Instant Offer Letter PDF unlocks in the Student Dashboard.`,
    `3. Complete sequential domain tasks (Task 1 -> Task 2 -> Task 3 -> Task 4) with domain roadmap videos and mentor feedback.`,
    `4. Download your QR-verifiable Completion Certificate & Letter of Recommendation (LoR).`,
    ``,
    `## Frequently Asked Questions`,
    ...HOME_FAQS.flatMap((f) => [`### ${f.q}`, f.a, ``]),
    `## All Published Programs (${courses.length})`,
    ...courses.map((c) => {
      const fee = c.strikePrice > 0 ? `₹${c.strikePrice.toLocaleString("en-IN")}` : "Free";
      return `- **${c.title}** | URL: ${baseUrl}/courses/${c.slug} | Domain: ${c.category.name} | Duration: ${c.durationMonths}M (${c.totalHours}h) | Level: ${c.level} | Mentor: ${c.instructor.name} | Status: ${SITE_CONFIG.trial.badgeText} (Program fee: ${fee}) — ${c.shortDescription}`;
    }),
    ``,
    `## Blog & Career Guides (${posts.length})`,
    ...posts.map((p) => `- **${p.title}** (${p.category}): ${baseUrl}/blog/${p.slug} — ${p.excerpt}`),
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
