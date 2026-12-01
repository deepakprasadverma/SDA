import type { MetadataRoute } from "next";
import { BRAND_CONFIG } from "@/config/brand";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = BRAND_CONFIG.siteUrl;
  const staticRoutes = [
    "",
    "/services",
    "/internships",
    "/courses",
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
    lastModified: new Date(),
  }));

  try {
    const courses = await prisma.course.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    });
    const courseRoutes = courses.map((c) => ({
      url: `${base}/courses/${c.slug}`,
      lastModified: c.updatedAt,
    }));
    return [...staticRoutes, ...courseRoutes];
  } catch {
    return staticRoutes;
  }
}
