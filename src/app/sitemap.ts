import type { MetadataRoute } from "next";
import { BRAND_CONFIG } from "@/config/brand";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = BRAND_CONFIG.siteUrl;
  const now = new Date();

  const staticRoutes = [
    "",
    "/internships",
    "/courses",
    "/services",
    "/careers",
    "/free-internship-kit",
    "/refer-and-earn",
    "/demo-certificates",
    "/verify-certificate",
    "/placements",
    "/placement-material",
    "/refund",
    "/contact",
    "/about",
    "/blog",
    "/privacy",
    "/refund-policy",
    "/terms",
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: now,
    changeFrequency: route === "" || route === "/internships" ? ("daily" as const) : ("weekly" as const),
    priority: route === "" ? 1.0 : route === "/internships" || route === "/services" ? 0.9 : 0.7,
  }));

  try {
    const [courses, blogPosts, instructors] = await Promise.all([
      prisma.course.findMany({
        where: { status: "PUBLISHED" },
        select: { slug: true, updatedAt: true },
      }),
      prisma.blogPost.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.instructor.findMany({
        select: { slug: true, createdAt: true },
      }),
    ]);

    const courseRoutes = courses.map((c) => ({
      url: `${base}/courses/${c.slug}`,
      lastModified: c.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    }));

    const blogRoutes = blogPosts.map((p) => ({
      url: `${base}/blog/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    }));

    const instructorRoutes = instructors.map((i) => ({
      url: `${base}/instructors/${i.slug}`,
      lastModified: i.createdAt,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    }));

    return [...staticRoutes, ...courseRoutes, ...blogRoutes, ...instructorRoutes];
  } catch {
    return staticRoutes;
  }
}
