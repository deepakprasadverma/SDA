import { prisma } from "@/lib/prisma";
import { BRAND_CONFIG } from "@/config/brand";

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
  };
  referralRewardInr: number;
}

export async function getLiveMetrics(): Promise<LiveMetricsSnapshot> {
  const [
    coursesCount,
    instructorsCount,
    enrollmentsCount,
    certificatesCount,
    siteMetrics,
  ] = await Promise.all([
    prisma.course.count({ where: { status: "PUBLISHED" } }),
    prisma.instructor.count(),
    prisma.enrollment.count(),
    prisma.certificate.count({ where: { isValid: true } }),
    prisma.siteMetric.findMany(),
  ]);

  const map = new Map(siteMetrics.map((m) => [m.key, m]));

  const resolveMetric = (key: string, dbCount: number, fallback: number) => {
    const row = map.get(key);
    if (!row) return dbCount || fallback;
    return row.isAutoComputed ? Math.max(dbCount, row.value) : row.value;
  };

  return {
    ecosystem: {
      instructors: resolveMetric("instructors_count", instructorsCount, 6),
      materialGb: map.get("material_gb")?.value ?? 120,
      courses: resolveMetric("courses_count", coursesCount, 50),
      libraries: map.get("libraries_count")?.value ?? 48,
    },
    stats: {
      totalInterns: resolveMetric("total_interns", enrollmentsCount, 2),
      certificatesIssued: resolveMetric("certificates_issued", certificatesCount, 3),
    },
    referralRewardInr:
      map.get("referral_reward_inr")?.value ?? BRAND_CONFIG.defaultReferralRewardInr,
  };
}
