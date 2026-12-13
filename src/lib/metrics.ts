import { prisma } from "@/lib/prisma";
import { SITE_CONFIG } from "@/config/site";

export interface LiveMetricsSnapshot {
  ecosystem: {
    instructors: number;
    materialGb: number;
    courses: number;
    libraries: number;
  };
  stats: {
    totalInterns: number;
    certificatesIssued: number;
    totalReviews: number;
    averageRating: number | null;
  };
  referralRewardInr: number;
}

export async function getLiveMetrics(): Promise<LiveMetricsSnapshot> {
  const [
    coursesCount,
    instructorsCount,
    enrollmentsCount,
    certificatesCount,
    reviewStats,
    siteMetrics,
  ] = await Promise.all([
    prisma.course.count({ where: { status: "PUBLISHED" } }),
    prisma.instructor.count(),
    prisma.enrollment.count(),
    prisma.certificate.count({ where: { isValid: true, isDemo: false } }),
    prisma.review.aggregate({
      where: { isApproved: true },
      _avg: { rating: true },
      _count: { id: true },
    }),
    prisma.siteMetric.findMany(),
  ]);

  const map = new Map(siteMetrics.map((m) => [m.key, m]));
  const totalReviews = reviewStats._count.id;
  const averageRating =
    totalReviews > 0 && reviewStats._avg.rating !== null
      ? Number(reviewStats._avg.rating.toFixed(1))
      : null;

  return {
    ecosystem: {
      instructors: instructorsCount,
      materialGb: map.get("material_gb")?.value ?? 0,
      courses: coursesCount,
      libraries: map.get("libraries_count")?.value ?? 0,
    },
    stats: {
      totalInterns: enrollmentsCount,
      certificatesIssued: certificatesCount,
      totalReviews,
      averageRating,
    },
    referralRewardInr:
      map.get("referral_reward_inr")?.value ?? SITE_CONFIG.defaultReferralRewardInr,
  };
}
