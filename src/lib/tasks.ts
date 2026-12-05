import { prisma } from "@/lib/prisma";

export interface DefaultSubtask {
  code: string;
  title: string;
  maxMarks: number;
}

export function buildDefaultTasksForCourse(courseTitle: string, durationMonths: number) {
  const daysScale = Math.max(1, durationMonths);
  return [
    {
      taskNumber: 1,
      title: "Task 1: Environment Setup & Architecture Blueprint",
      description: `Set up your development workspace for ${courseTitle}, initialize Git version control, and submit your project folder structure + setup README.`,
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
  durationMonths: number
) {
  const existing = await prisma.internshipTask.findMany({
    where: { courseId },
    orderBy: { taskNumber: "asc" },
  });
  if (existing.length > 0) return existing;

  const templates = buildDefaultTasksForCourse(courseTitle, durationMonths);
  for (const t of templates) {
    await prisma.internshipTask.upsert({
      where: { courseId_taskNumber: { courseId, taskNumber: t.taskNumber } },
      update: {},
      create: {
        courseId,
        taskNumber: t.taskNumber,
        title: t.title,
        description: t.description,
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
