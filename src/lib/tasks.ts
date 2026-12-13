import { prisma } from "@/lib/prisma";
import { getDomainVideoSet } from "@/lib/domainVideos";

export interface DefaultSubtask {
  code: string;
  title: string;
  maxMarks: number;
}

export function buildDefaultTasksForCourse(
  courseTitle: string,
  durationMonths: number,
  categorySlug?: string | null,
  isBundle?: boolean
) {
  const daysScale = Math.max(1, durationMonths);
  const videos = getDomainVideoSet(categorySlug, isBundle);
  return [
    {
      taskNumber: 1,
      title: "Task 1: Environment Setup & Architecture Blueprint",
      description: `Set up your development workspace for ${courseTitle}, initialize Git version control, and submit your project folder structure + setup README.`,
      videoTitle: videos.roadmap.title,
      videoUrl: videos.roadmap.url,
      guideTitle: "Setup & Architecture Guide",
      guideUrl: "/free-internship-kit",
      subtasks: [
        { code: "1A", title: "Repository Initialization & Tooling Setup", maxMarks: 50 },
        { code: "1B", title: "System Architecture & Milestone Plan", maxMarks: 50 },
      ] as DefaultSubtask[],
      softDeadlineDays: 5 * daysScale,
      hardDeadlineDays: 7 * daysScale,
      maxMarks: 100,
      bonusPoints: 15,
    },
    {
      taskNumber: 2,
      title: "Task 2: Core Module Implementation & Practical Labs",
      description: `Build the core working modules for ${courseTitle} with clean modular code, validation, and verified sample test outputs.`,
      videoTitle: videos.core.title,
      videoUrl: videos.core.url,
      guideTitle: "Core Engineering Handbook",
      guideUrl: "/placement-material",
      subtasks: [
        { code: "2A", title: "Core Feature & Logic Implementation", maxMarks: 40 },
        { code: "2B", title: "API / Data Pipeline & Integration", maxMarks: 40 },
        { code: "2C", title: "Unit Testing & Error Handling", maxMarks: 20 },
      ] as DefaultSubtask[],
      softDeadlineDays: 12 * daysScale,
      hardDeadlineDays: 16 * daysScale,
      maxMarks: 100,
      bonusPoints: 20,
    },
    {
      taskNumber: 3,
      title: "Task 3: Capstone Integration, Performance & Security",
      description: `Connect all modules end-to-end, optimize performance, ensure responsive UI/API reliability, and record a live demo or deployment URL.`,
      videoTitle: videos.project.title,
      videoUrl: videos.project.url,
      guideTitle: "Deployment & QA Checklist",
      guideUrl: "/placements",
      subtasks: [
        { code: "3A", title: "End-to-End Integration & Edge Cases", maxMarks: 50 },
        { code: "3B", title: "Performance Optimization & Live Staging", maxMarks: 50 },
      ] as DefaultSubtask[],
      softDeadlineDays: 18 * daysScale,
      hardDeadlineDays: 23 * daysScale,
      maxMarks: 100,
      bonusPoints: 20,
    },
    {
      taskNumber: 4,
      title: "Task 4: Final Production Submission & Documentation",
      description: `Finalize production deployment, complete technical documentation, and submit your final capstone links to unlock your LOR and Completion Certificate.`,
      videoTitle: videos.advanced.title,
      videoUrl: videos.advanced.url,
      guideTitle: "Final Submission & LOR Guide",
      guideUrl: "/demo-certificates",
      subtasks: [
        { code: "4A", title: "Final Production Deployment & Repo Tag", maxMarks: 60 },
        { code: "4B", title: "Project Report & Demo Walkthrough", maxMarks: 40 },
      ] as DefaultSubtask[],
      softDeadlineDays: 24 * daysScale,
      hardDeadlineDays: 30 * daysScale,
      maxMarks: 100,
      bonusPoints: 25,
    },
  ];
}

export async function ensureTasksForCourse(
  courseId: string,
  courseTitle: string,
  durationMonths: number,
  categorySlug?: string | null,
  isBundle?: boolean
) {
  const existing = await prisma.internshipTask.findMany({
    where: { courseId },
    orderBy: { taskNumber: "asc" },
  });
  if (existing.length > 0) return existing;

  let resolvedSlug = categorySlug;
  let resolvedBundle = isBundle;
  if (!resolvedSlug) {
    const courseMeta = await prisma.course.findUnique({
      where: { id: courseId },
      select: { isBundle: true, category: { select: { slug: true } } },
    });
    resolvedSlug = courseMeta?.category?.slug;
    resolvedBundle = courseMeta?.isBundle ?? resolvedBundle;
  }

  const templates = buildDefaultTasksForCourse(
    courseTitle,
    durationMonths,
    resolvedSlug,
    resolvedBundle
  );
  for (const t of templates) {
    await prisma.internshipTask.upsert({
      where: { courseId_taskNumber: { courseId, taskNumber: t.taskNumber } },
      update: {},
      create: {
        courseId,
        taskNumber: t.taskNumber,
        title: t.title,
        description: t.description,
        videoTitle: t.videoTitle,
        videoUrl: t.videoUrl,
        guideTitle: t.guideTitle,
        guideUrl: t.guideUrl,
        subtasks: t.subtasks as unknown as object,
        softDeadlineDays: t.softDeadlineDays,
        hardDeadlineDays: t.hardDeadlineDays,
        maxMarks: t.maxMarks,
        bonusPoints: t.bonusPoints,
      },
    });
  }

  return prisma.internshipTask.findMany({
    where: { courseId },
    orderBy: { taskNumber: "asc" },
  });
}
