"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  FileDown,
  FileText,
  Lock,
  MessageSquare,
  PlayCircle,
  Rocket,
  Scale,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { formatDate } from "@/lib/format";

export interface SubtaskDef {
  code: string;
  title: string;
  maxMarks: number;
}

export interface TaskItem {
  id: string;
  taskNumber: number;
  title: string;
  description: string;
  videoTitle: string | null;
  videoUrl: string | null;
  guideTitle: string | null;
  guideUrl: string | null;
  subtasks: SubtaskDef[];
  softDeadlineDays: number;
  hardDeadlineDays: number;
  maxMarks: number;
  bonusPoints: number;
}

export interface TaskSubmissionItem {
  id: string;
  taskId: string;
  subtaskCode: string;
  submissionUrl: string;
  liveUrl: string | null;
  notes: string | null;
  marksAwarded: number;
  maxMarks: number;
  bonusPoints: number;
  penaltyApplied: string;
  status: string;
  isBest: boolean;
  feedback: string | null;
  submittedAt: string;
}

interface Props {
  enrollmentId: string;
  courseId: string;
  courseTitle: string;
  courseThumbnail?: string | null;
  enrolledAt: string;
  offerLetterCode: string | null;
  lorCode: string | null;
  watchedTaskIds?: string[];
  studentName: string;
  tasks: TaskItem[];
  submissions: TaskSubmissionItem[];
  certificateCode?: string | null;
  onSubmitted: () => Promise<void>;
}

function getYouTubeEmbedUrl(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/
  );
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

export function InternshipTasksSection({
  enrollmentId,
  courseId,
  courseTitle,
  courseThumbnail,
  enrolledAt,
  offerLetterCode,
  lorCode,
  watchedTaskIds = [],
  studentName,
  tasks,
  submissions,
  certificateCode,
  onSubmitted,
}: Props) {
  const completedTaskIds = new Set(
    submissions.filter((s) => s.status === "APPROVED").map((s) => s.taskId)
  );

  const isTaskUnlocked = (task: TaskItem) => {
    return tasks
      .filter((t) => t.taskNumber < task.taskNumber)
      .every((t) => completedTaskIds.has(t.id));
  };

  const firstIncomplete =
    tasks.find((t) => isTaskUnlocked(t) && !completedTaskIds.has(t.id)) ||
    tasks[tasks.length - 1];

  const [selectedTaskId, setSelectedTaskId] = useState<string>(
    firstIncomplete?.id || tasks[0]?.id || ""
  );
  const [deadlinesOpen, setDeadlinesOpen] = useState(false);
  const [exampleOpen, setExampleOpen] = useState(false);
  const [expandedFeedbackId, setExpandedFeedbackId] = useState<string | null>(null);

  const activeTask = tasks.find((t) => t.id === selectedTaskId) || tasks[0];
  const subtasks: SubtaskDef[] = Array.isArray(activeTask?.subtasks)
    ? activeTask.subtasks
    : [{ code: "A", title: "Main Task Deliverable", maxMarks: 100 }];

  const [subtaskCode, setSubtaskCode] = useState<string>(subtasks[0]?.code || "A");
  const [submissionUrl, setSubmissionUrl] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [markingVideo, setMarkingVideo] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const allCompleted =
    tasks.length > 0 && tasks.every((t) => completedTaskIds.has(t.id));

  const totalBonusPoints = submissions
    .filter((s) => s.isBest)
    .reduce((sum, s) => sum + s.bonusPoints, 0);

  const activeTaskSubs = activeTask
    ? submissions.filter((s) => s.taskId === activeTask.id)
    : [];

  const activeTaskTotalMarks = activeTaskSubs
    .filter((s) => s.isBest)
    .reduce((sum, s) => sum + s.marksAwarded, 0);

  const activeTaskMaxMarks = activeTask?.maxMarks || 100;
  const activeVideoWatched = activeTask ? watchedTaskIds.includes(activeTask.id) : false;

  const addDays = (baseIso: string, days: number) => {
    const d = new Date(baseIso);
    d.setDate(d.getDate() + days);
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleTaskSelect = (t: TaskItem) => {
    setErrorMsg(null);
    setStatusMsg(null);
    if (!isTaskUnlocked(t)) {
      setErrorMsg(`Task ${t.taskNumber} is locked. Complete Task ${t.taskNumber - 1} first.`);
      return;
    }
    setSelectedTaskId(t.id);
    const subs = Array.isArray(t.subtasks) ? t.subtasks : [];
    setSubtaskCode(subs[0]?.code || "A");
  };

  const handleMarkVideoWatched = async () => {
    if (!activeTask || activeVideoWatched) return;
    setMarkingVideo(true);
    const res = await fetch("/api/student/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "MARK_VIDEO_WATCHED",
        courseId,
        taskId: activeTask.id,
      }),
    });
    setMarkingVideo(false);
    if (res.ok) {
      setStatusMsg(`Task ${activeTask.taskNumber} video guide marked as watched!`);
      await onSubmitted();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTask) return;
    setSubmitting(true);
    setErrorMsg(null);
    setStatusMsg(null);

    const res = await fetch("/api/student/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SUBMIT",
        courseId,
        taskId: activeTask.id,
        subtaskCode,
        submissionUrl,
        liveUrl,
        notes,
      }),
    });
    const json = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(json.error || "Could not submit task");
      return;
    }

    setSubmissionUrl("");
    setLiveUrl("");
    setNotes("");
    setStatusMsg(json.message);
    await onSubmitted();
  };

  const videoUrl =
    activeTask?.videoUrl || "https://media.w3.org/2010/05/bunny/trailer.mp4";
  const ytEmbed = getYouTubeEmbedUrl(videoUrl);

  return (
    <div className="space-y-6">
      {/* 1. Milestone & Document Unlock Bar (Enroll -> Offer Letter -> Tasks -> LOR & Certificate) */}
      <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-5 shadow-soft space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-400">
              Internship Workflow &amp; Documents
            </span>
            <h2 className="font-heading text-lg font-bold text-slate-50">{courseTitle}</h2>
          </div>
          <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-400">
            {completedTaskIds.size} / {tasks.length} Tasks Completed
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs">
            <p className="font-bold text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" /> 1. Course Unlocked
            </p>
            <p className="text-slate-300 mt-1">Active since {formatDate(enrolledAt)}</p>
          </div>

          <div className="rounded-xl border border-brand-500/40 bg-brand-500/10 p-3.5 text-xs flex flex-col justify-between gap-2">
            <div>
              <p className="font-bold text-brand-300 flex items-center gap-1.5">
                <FileText className="h-4 w-4" /> 2. Offer Letter Open
              </p>
              <p className="text-slate-400 mt-0.5 font-mono text-[11px]">
                {offerLetterCode || "Ready to generate"}
              </p>
            </div>
            <a
              href={`/api/documents/offer-letter/${enrollmentId}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 font-semibold text-white hover:bg-brand-700"
            >
              <FileDown className="h-3.5 w-3.5" /> Download Offer Letter
            </a>
          </div>

          <div
            className={`rounded-xl border p-3.5 text-xs flex flex-col justify-between gap-2 ${
              allCompleted
                ? "border-amber-500/40 bg-amber-500/10"
                : "border-[#242936] bg-[#161922]"
            }`}
          >
            <div>
              <p
                className={`font-bold flex items-center gap-1.5 ${
                  allCompleted ? "text-amber-300" : "text-slate-400"
                }`}
              >
                {allCompleted ? <Award className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                3. Letter of Recommendation
              </p>
              <p className="text-slate-400 mt-0.5 text-[11px]">
                {allCompleted ? lorCode || "Unlocked" : "Complete all tasks to unlock"}
              </p>
            </div>
            {allCompleted ? (
              <a
                href={`/api/documents/lor/${enrollmentId}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 font-bold text-slate-950 hover:bg-amber-400"
              >
                <FileDown className="h-3.5 w-3.5" /> Download LOR PDF
              </a>
            ) : (
              <span className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#1E2330] px-3 py-1.5 text-slate-400">
                <Lock className="h-3 w-3" /> Locked
              </span>
            )}
          </div>

          <div
            className={`rounded-xl border p-3.5 text-xs flex flex-col justify-between gap-2 ${
              allCompleted && certificateCode
                ? "border-emerald-500/40 bg-emerald-500/10"
                : "border-[#242936] bg-[#161922]"
            }`}
          >
            <div>
              <p
                className={`font-bold flex items-center gap-1.5 ${
                  allCompleted ? "text-emerald-300" : "text-slate-400"
                }`}
              >
                {allCompleted ? <Award className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                4. Completion Certificate
              </p>
              <p className="text-slate-400 mt-0.5 font-mono text-[11px]">
                {certificateCode || "Unlocks after final task"}
              </p>
            </div>
            {allCompleted && certificateCode ? (
              <a
                href={`/api/certificates/${certificateCode}/pdf`}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-500"
              >
                <FileDown className="h-3.5 w-3.5" /> Download Certificate
              </a>
            ) : (
              <span className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#1E2330] px-3 py-1.5 text-slate-400">
                <Lock className="h-3 w-3" /> Locked
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 2. Sequential Task Selector Pills */}
      <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-1">
        {tasks.map((t) => {
          const unlocked = isTaskUnlocked(t);
          const done = completedTaskIds.has(t.id);
          const active = activeTask?.id === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => handleTaskSelect(t)}
              className={`shrink-0 whitespace-nowrap inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-all ${
                active
                  ? "border-brand-500 bg-brand-600 text-white shadow-sm"
                  : unlocked
                  ? "border-[#242936] bg-[#12151C] text-slate-200 hover:border-brand-500/50"
                  : "border-[#1E2330] bg-[#0F1117] text-slate-500 cursor-not-allowed"
              }`}
            >
              {done ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              ) : !unlocked ? (
                <Lock className="h-3.5 w-3.5" />
              ) : (
                <Rocket className="h-3.5 w-3.5" />
              )}
              <span>Task {t.taskNumber}</span>
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/15 px-4 py-3 text-xs font-medium text-red-300">
          {errorMsg}
        </div>
      )}
      {statusMsg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-3 text-xs font-medium text-emerald-300">
          {statusMsg}
        </div>
      )}

      {/* 3. Active Task Workspace with Embedded Video Guide + Subtask Checklist + Submission */}
      {activeTask && (
        <div className="space-y-5">
          {/* Header + Video Tutorial Player */}
          <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-5 sm:p-6 shadow-soft space-y-5">
            <p className="text-xs text-slate-400">
              Dashboard /{" "}
              <span className="text-brand-400 font-semibold">Task {activeTask.taskNumber}</span>
            </p>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400 shrink-0">
                <Rocket className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-xl font-bold text-slate-50">{activeTask.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {completedTaskIds.has(activeTask.id)
                    ? "Work submitted — resubmit any time before the deadline to improve your score."
                    : `Watch the tutorial video and submit below to unlock Task ${
                        activeTask.taskNumber + 1
                      }.`}
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">{activeTask.description}</p>

            {/* Task Tutorial Video Player */}
            <div className="rounded-2xl border border-[#242936] bg-[#0B0D11] overflow-hidden">
              <div className="px-4 py-3 border-b border-[#1E2330] flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-100">
                  <PlayCircle className="h-4 w-4 text-brand-400" />
                  {activeTask.videoTitle || `Task ${activeTask.taskNumber} Video Walkthrough`}
                </span>
                <button
                  type="button"
                  disabled={markingVideo || activeVideoWatched}
                  onClick={handleMarkVideoWatched}
                  className={`rounded-lg px-3 py-1 text-[11px] font-semibold transition-colors ${
                    activeVideoWatched
                      ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      : "bg-brand-600/20 text-brand-300 border border-brand-500/40 hover:bg-brand-600 hover:text-white"
                  }`}
                >
                  {activeVideoWatched
                    ? "✓ Video Watched"
                    : markingVideo
                    ? "Saving..."
                    : "Mark Video Watched"}
                </button>
              </div>

              {ytEmbed ? (
                <div className="aspect-video w-full">
                  <iframe
                    src={ytEmbed}
                    title={activeTask.videoTitle || activeTask.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <video
                  key={videoUrl}
                  controls
                  playsInline
                  preload="metadata"
                  poster={courseThumbnail || undefined}
                  onEnded={handleMarkVideoWatched}
                  className="w-full aspect-video bg-black"
                  src={videoUrl}
                />
              )}
            </div>

            {/* Interactive Subtask Checklist (Click any subtask to submit it) */}
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Subtasks Checklist (Click to select for submission)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {subtasks.map((st) => {
                  const subDone = activeTaskSubs.some(
                    (s) => s.subtaskCode === st.code && s.status === "APPROVED"
                  );
                  const bestSub = activeTaskSubs.find(
                    (s) => s.subtaskCode === st.code && s.isBest
                  );
                  return (
                    <button
                      key={st.code}
                      type="button"
                      onClick={() => setSubtaskCode(st.code)}
                      className={`text-left rounded-xl border p-3 text-xs transition-all ${
                        subtaskCode === st.code
                          ? "border-brand-500 bg-brand-500/15"
                          : "border-[#242936] bg-[#161922] hover:border-brand-500/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-100">Task {st.code}</span>
                        {subDone ? (
                          <span className="text-emerald-400 font-bold">
                            ✓ {bestSub ? `${bestSub.marksAwarded}/${st.maxMarks}` : "Done"}
                          </span>
                        ) : (
                          <span className="text-slate-400">{st.maxMarks} marks</span>
                        )}
                      </div>
                      <p className="text-slate-400 mt-1 line-clamp-1">{st.title}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* All Deadlines Dropdown */}
            <div className="rounded-xl border border-[#242936] bg-[#161922] overflow-hidden">
              <button
                type="button"
                onClick={() => setDeadlinesOpen((v) => !v)}
                className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold text-slate-200 hover:bg-[#1B1F2B]"
              >
                <span className="inline-flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-emerald-400" />
                  All deadlines
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${deadlinesOpen ? "rotate-180" : ""}`}
                />
              </button>
              {deadlinesOpen && (
                <div className="px-4 pb-3 pt-1 border-t border-[#242936] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block">Soft Deadline (Bonus Eligible):</span>
                    <strong className="text-emerald-400">
                      {addDays(enrolledAt, activeTask.softDeadlineDays)} (23:59 IST)
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Hard Deadline:</span>
                    <strong className="text-amber-300">
                      {addDays(enrolledAt, activeTask.hardDeadlineDays)} (23:59 IST)
                    </strong>
                  </div>
                </div>
              )}
            </div>

            {/* Info Banner + Guide Books */}
            <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-3 text-xs text-violet-200">
              Only showing tasks unlocked in sequence. Task {activeTask.taskNumber + 1} unlocks
              automatically once Task {activeTask.taskNumber} is submitted and verified.
            </div>

            {activeTask.guideTitle && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Open Task Guides:
                </span>
                <Link
                  href={activeTask.guideUrl || "/free-internship-kit"}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 font-semibold text-white hover:bg-violet-500"
                >
                  <BookOpen className="h-3.5 w-3.5" /> {activeTask.guideTitle}
                </Link>
              </div>
            )}
          </div>

          {/* Task Submission & Penalty Policy */}
          <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-5 sm:p-6 shadow-soft space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400 shrink-0">
                <Scale className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-heading text-base font-bold text-slate-50">
                  Task Submission &amp; Penalty Policy
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Deadlines are applied at 23:59 IST. Submitting before the hard deadline carries no penalty.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#242936] overflow-hidden text-[11px] sm:text-xs">
              <div className="grid grid-cols-2 bg-[#161922] px-4 py-2.5 font-bold uppercase tracking-wider text-slate-400">
                <span>When You Submit</span>
                <span>Penalty</span>
              </div>
              <div className="divide-y divide-[#1E2330]">
                <div className="grid grid-cols-2 px-4 py-2.5 gap-2">
                  <span className="text-slate-300">Before Soft / Hard Deadline</span>
                  <span className="font-semibold text-emerald-400">No penalty + Bonus Points</span>
                </div>
                <div className="grid grid-cols-2 px-4 py-2.5 gap-2">
                  <span className="text-slate-300">Up to 7 days after hard deadline</span>
                  <span className="font-semibold text-amber-400">10% of task marks</span>
                </div>
                <div className="grid grid-cols-2 px-4 py-2.5 gap-2">
                  <span className="text-slate-300">More than 7 days after hard deadline</span>
                  <span className="font-semibold text-rose-400">25% of task marks</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setExampleOpen((v) => !v)}
              className="text-xs font-semibold text-brand-400 hover:underline"
            >
              {exampleOpen ? "▾ Hide worked example" : "▸ See a worked example"}
            </button>
            {exampleOpen && (
              <p className="rounded-xl bg-[#161922] p-3 text-xs text-slate-300">
                Example: On a 40-mark subtask submitted before the soft deadline, a full solution
                scores ~38–40/40 plus +{activeTask.bonusPoints} Spark Bonus Points.
              </p>
            )}
          </div>

          {/* Start Early / Bonus Points Card */}
          <div className="rounded-2xl border border-violet-500/30 bg-[#141624] p-5 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300 shrink-0">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-heading text-sm font-bold text-slate-50">
                  Start early. Finish each subtask before its soft deadline.
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Earn Spark Consistency Points for timely task completion alongside your final LOR.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="rounded-xl border border-violet-500/40 bg-violet-500/15 px-3.5 py-2 text-xs font-bold text-violet-300">
                ⚡ {totalBonusPoints} pts earned
              </span>
            </div>
          </div>

          {/* Submit Work Form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#242936] bg-[#12151C] p-5 sm:p-6 shadow-soft space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-heading text-base font-bold text-slate-50 flex items-center gap-2">
                <UploadCloud className="h-5 w-5 text-brand-400" />
                Submit Task {activeTask.taskNumber} Deliverable
              </h4>
              <span className="text-xs text-slate-400">Max Marks: {activeTask.maxMarks}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Select Subtask
                </label>
                <select
                  value={subtaskCode}
                  onChange={(e) => setSubtaskCode(e.target.value)}
                  className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
                >
                  {subtasks.map((st) => (
                    <option key={st.code} value={st.code}>
                      Task {st.code}: {st.title} ({st.maxMarks} marks)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  GitHub Repo / Google Drive Link *
                </label>
                <input
                  required
                  type="url"
                  value={submissionUrl}
                  onChange={(e) => setSubmissionUrl(e.target.value)}
                  placeholder="https://github.com/username/project-task"
                  className="w-full rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="url"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="Live Deployment / Demo Video URL (Optional)"
                className="rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
              />
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Implementation summary / notes for mentor..."
                className="rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              <UploadCloud className="h-4 w-4" />
              {submitting
                ? "Submitting & Verifying..."
                : `Submit Task ${subtaskCode}`}
            </button>
          </form>

          {/* Submission History */}
          <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-5 sm:p-6 shadow-soft space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-heading text-base font-bold text-slate-50">
                  Submission history
                </h4>
                <p className="text-xs text-slate-400">{activeTaskSubs.length} submission(s)</p>
              </div>
              <div className="rounded-xl border border-[#242936] bg-[#161922] px-4 py-2 text-xs">
                <span className="text-slate-400 mr-2">TOTAL MARKS</span>
                <strong className="text-slate-50 font-heading text-sm">
                  {activeTaskTotalMarks.toFixed(2)}
                </strong>
                <span className="text-slate-400">/{activeTaskMaxMarks.toFixed(2)}</span>
              </div>
            </div>

            {activeTaskSubs.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center border border-dashed border-[#242936] rounded-xl">
                No submissions for Task {activeTask.taskNumber} yet. Watch the tutorial video and
                submit your link above to unlock the next task.
              </p>
            ) : (
              <div className="space-y-3">
                {activeTaskSubs.map((sub) => (
                  <div
                    key={sub.id}
                    className="rounded-xl border border-[#242936] bg-[#161922] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-[#242936] px-2 py-0.5 text-[10px] font-bold text-slate-300">
                          S{activeTask.taskNumber}
                        </span>
                        <span className="font-heading text-sm font-bold text-slate-100">
                          Task {sub.subtaskCode}
                        </span>
                        {sub.isBest && (
                          <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                            ✓ BEST
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs">
                        <a
                          href={sub.submissionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#2E3547] px-3 py-1.5 text-slate-200 hover:bg-[#1F2533]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Open Work
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedFeedbackId(expandedFeedbackId === sub.id ? null : sub.id)
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-[#2E3547] px-3 py-1.5 text-slate-200 hover:bg-[#1F2533]"
                        >
                          <MessageSquare className="h-3.5 w-3.5" /> Feedback
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                      <span>
                        {new Date(sub.submittedAt).toLocaleString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        • {studentName}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-slate-100">
                          {sub.marksAwarded.toFixed(2)}{" "}
                          <span className="text-slate-400 font-normal">/ {sub.maxMarks}</span>
                        </span>
                        {sub.bonusPoints > 0 && (
                          <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-bold text-violet-300">
                            +{sub.bonusPoints}
                          </span>
                        )}
                      </div>
                    </div>

                    {expandedFeedbackId === sub.id && (
                      <div className="rounded-lg border border-[#242936] bg-[#12151C] p-3 text-xs text-slate-300 space-y-1">
                        <p>
                          <strong className="text-brand-400">Policy Status:</strong>{" "}
                          {sub.penaltyApplied}
                        </p>
                        <p>
                          <strong className="text-emerald-400">Mentor Feedback:</strong>{" "}
                          {sub.feedback || "Reviewed and verified."}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
