"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Copy,
  FileDown,
  Gift,
  HelpCircle,
  LogOut,
  PlayCircle,
  Receipt,
  Rocket,
  Send,
  User as UserIcon,
} from "lucide-react";
import { formatDate, formatINR } from "@/lib/format";
import { BRAND_CONFIG } from "@/config/brand";
import {
  InternshipTasksSection,
  TaskItem,
  TaskSubmissionItem,
} from "@/components/dashboard/InternshipTasksSection";

interface Lesson {
  id: string;
  title: string;
  type: "VIDEO" | "READING" | "QUIZ" | "ASSIGNMENT";
  videoUrl: string | null;
  content: string | null;
  durationMinutes: number;
  quizQuestions: { id: string; question: string; options: string[] }[];
}

interface Enrollment {
  id: string;
  courseId: string;
  offerLetterCode: string | null;
  lorCode: string | null;
  enrolledAt: string;
  progressPercent: number;
  completedLessonIds: string[];
  watchedTaskIds?: string[];
  status: string;
  course: {
    id: string;
    title: string;
    slug: string;
    thumbnailUrl?: string | null;
    durationMonths: number;
    category: { name: string; slug: string };
    instructor: { name: string };
    tasks: TaskItem[];
    modules: { id: string; title: string; lessons: Lesson[] }[];
  };
}

interface DashboardPayload {
  user: {
    id: string;
    name: string;
    username: string;
    email: string;
    phone: string | null;
    college: string | null;
    year: string | null;
    branch: string | null;
    referralCode: string;
    walletBalance: number;
    totalEarned: number;
  };
  enrollments: Enrollment[];
  orders: {
    id: string;
    orderNumber: string;
    invoiceNumber: string;
    totalAmount: number;
    status: string;
    createdAt: string;
    items: { id: string; title: string; price: number }[];
  }[];
  certificates: {
    id: string;
    courseId: string | null;
    certificateCode: string;
    courseTitle: string;
    durationText: string;
    grade: string;
    issueDate: string;
  }[];
  taskSubmissions: TaskSubmissionItem[];
  submissions: {
    id: string;
    title: string;
    repoUrl: string | null;
    liveUrl: string | null;
    status: string;
    mentorFeedback: string | null;
    grade: string | null;
    submittedAt: string;
    course: { title: string };
  }[];
  referrals: {
    referredCount: number;
    credits: { id: string; amount: number; createdAt: string; referredUser: { name: string } }[];
    payouts: { id: string; amount: number; payoutMethod: string; status: string; createdAt: string }[];
  };
  supportTickets: {
    id: string;
    ticketNumber: string;
    subject: string;
    status: string;
    messages: { senderRole: string; senderName: string; message: string; createdAt: string }[];
  }[];
}

type Tab = "courses" | "tasks" | "certificates" | "referrals" | "orders" | "support" | "profile";

export default function StudentDashboardPage() {
  const { status } = useSession();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("courses");
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const [activeEnrollmentId, setActiveEnrollmentId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<string | null>(null);

  const [projectForm, setProjectForm] = useState({ title: "", repoUrl: "", liveUrl: "", notes: "" });
  const [payoutForm, setPayoutForm] = useState({ amount: "250", payoutMethod: "UPI", upiId: "", bankDetails: "" });
  const [ticketForm, setTicketForm] = useState({ subject: "", category: "General", message: "" });
  const [profileForm, setProfileForm] = useState({ name: "", phone: "", college: "", year: "", branch: "" });
  const [notice, setNotice] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    const res = await fetch("/api/student/dashboard");
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    const json = await res.json();
    setData(json);
    if (json.user) {
      setProfileForm({
        name: json.user.name || "",
        phone: json.user.phone || "",
        college: json.user.college || "",
        year: json.user.year || "",
        branch: json.user.branch || "",
      });
    }
    if (json.enrollments?.length > 0) {
      setActiveEnrollmentId((prev) => prev || json.enrollments[0].id);
      const firstLesson = json.enrollments[0]?.course?.modules?.[0]?.lessons?.[0]?.id;
      if (firstLesson) setActiveLessonId((prev) => prev || firstLesson);
    }
    setLoading(false);
  }, [router]);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    else if (status === "authenticated") loadDashboard();
  }, [status, router, loadDashboard]);

  const callAction = async (payload: Record<string, unknown>, successMsg?: string) => {
    setNotice(null);
    const res = await fetch("/api/student/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice(json.error || "Action failed");
      return null;
    }
    if (successMsg) setNotice(successMsg);
    await loadDashboard();
    return json;
  };

  if (loading || !data) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-sm text-slate-400">
        Loading your Student Portal...
      </div>
    );
  }

  const activeEnrollment =
    data.enrollments.find((e) => e.id === activeEnrollmentId) || data.enrollments[0];
  const allLessons =
    activeEnrollment?.course.modules.flatMap((m) => m.lessons) || [];
  const activeLesson =
    allLessons.find((l) => l.id === activeLessonId) || allLessons[0];

  const referralUrl = `${BRAND_CONFIG.siteUrl}/register?ref=${data.user.referralCode}`;

  return (
    <div className="min-h-[calc(100dvh-70px)] bg-[#0B0D11] py-6 sm:py-8">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-6">
        {/* Top bar */}
        <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Student LMS Portal
            </p>
            <h1 className="font-heading text-2xl font-bold text-slate-50">
              Welcome, {data.user.name}
            </h1>
            <p className="text-xs text-slate-400">
              {data.user.college || "Student Account"} • {data.enrollments.length} Enrolled • Wallet:{" "}
              <strong className="text-emerald-400">{formatINR(data.user.walletBalance)}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="inline-flex items-center gap-2 rounded-xl border border-[#242936] px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-[#0B0D11] self-start"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-1">
          {[
            { id: "courses" as const, label: "My Courses & LMS", icon: BookOpen },
            { id: "tasks" as const, label: "Internship Tasks & Offer / LOR", icon: Rocket },
            { id: "certificates" as const, label: "Certificates", icon: Award },
            { id: "referrals" as const, label: "Refer & Earn", icon: Gift },
            { id: "orders" as const, label: "Orders & Invoices", icon: Receipt },
            { id: "support" as const, label: "Support Tickets", icon: HelpCircle },
            { id: "profile" as const, label: "Profile", icon: UserIcon },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`shrink-0 whitespace-nowrap inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                tab === t.id
                  ? "bg-brand-600 text-white shadow-sm"
                  : "border border-[#242936] bg-[#12151C] text-slate-300 hover:bg-[#1A1E29]"
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </div>

        {notice && (
          <div className="rounded-xl border border-brand-500/30 bg-brand-500/15 px-4 py-3 text-xs font-semibold text-brand-300">
            {notice}
          </div>
        )}

        {/* TAB: COURSES & LMS */}
        {tab === "courses" && (
          <div className="space-y-6">
            {data.enrollments.length === 0 ? (
              <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-10 text-center space-y-3">
                <h2 className="font-heading text-lg font-bold text-slate-50">
                  No enrolled courses yet
                </h2>
                <Link
                  href="/internships"
                  className="inline-block rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Browse Internships
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Course & Lesson sidebar */}
                <div className="lg:col-span-4 space-y-4">
                  <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-4 shadow-soft space-y-3">
                    <h2 className="font-heading text-sm font-bold text-slate-50">
                      Enrolled Programs
                    </h2>
                    {data.enrollments.map((enr) => (
                      <button
                        key={enr.id}
                        type="button"
                        onClick={() => {
                          setActiveEnrollmentId(enr.id);
                          const first = enr.course.modules[0]?.lessons[0]?.id || null;
                          setActiveLessonId(first);
                          setQuizResult(null);
                        }}
                        className={`w-full text-left rounded-xl border p-3 transition-all ${
                          enr.id === activeEnrollment?.id
                            ? "border-brand-600 bg-brand-500/15"
                            : "border-[#242936] hover:bg-[#0B0D11]"
                        }`}
                      >
                        <p className="text-xs font-bold text-slate-50 line-clamp-1">
                          {enr.course.title}
                        </p>
                        <div className="mt-2 h-2 w-full rounded-full bg-[#242936] overflow-hidden">
                          <div
                            className="h-full bg-brand-600"
                            style={{ width: `${enr.progressPercent}%` }}
                          />
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {enr.progressPercent}% complete • {enr.status}
                        </p>
                      </button>
                    ))}
                    {activeEnrollment && (
                      <div className="pt-2 border-t border-[#1E2330] flex flex-wrap gap-2">
                        <a
                          href={`/api/documents/offer-letter/${activeEnrollment.id}`}
                          className="flex-1 text-center rounded-lg bg-brand-600 px-3 py-2 text-[11px] font-semibold text-white hover:bg-brand-700"
                        >
                          Offer Letter PDF
                        </a>
                        <button
                          type="button"
                          onClick={() => setTab("tasks")}
                          className="flex-1 text-center rounded-lg border border-brand-500/40 bg-brand-500/15 px-3 py-2 text-[11px] font-semibold text-brand-300 hover:bg-brand-500/25"
                        >
                          Open Tasks →
                        </button>
                      </div>
                    )}
                  </div>

                  {activeEnrollment && (
                    <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-4 shadow-soft space-y-3">
                      <h3 className="font-heading text-sm font-bold text-slate-50">Curriculum</h3>
                      {activeEnrollment.course.modules.map((mod) => (
                        <div key={mod.id} className="space-y-1">
                          <p className="text-xs font-bold text-slate-300">{mod.title}</p>
                          {mod.lessons.map((lesson) => {
                            const done = activeEnrollment.completedLessonIds.includes(lesson.id);
                            return (
                              <button
                                key={lesson.id}
                                type="button"
                                onClick={() => {
                                  setActiveLessonId(lesson.id);
                                  setQuizResult(null);
                                }}
                                className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs ${
                                  activeLesson?.id === lesson.id
                                    ? "bg-brand-600 text-white"
                                    : "hover:bg-[#1A1E29] text-slate-300"
                                }`}
                              >
                                <span className="flex items-center gap-1.5 line-clamp-1">
                                  <PlayCircle className="h-3.5 w-3.5 shrink-0" />
                                  {lesson.title}
                                </span>
                                {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Main Lesson Player & Project Submission */}
                <div className="lg:col-span-8 space-y-6">
                  {activeEnrollment && activeLesson && (
                    <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-600">
                            {activeLesson.type} • {activeLesson.durationMinutes} min
                          </span>
                          <h2 className="font-heading text-xl font-bold text-slate-50">
                            {activeLesson.title}
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            callAction(
                              {
                                action: "TOGGLE_LESSON",
                                courseId: activeEnrollment.courseId,
                                lessonId: activeLesson.id,
                              },
                              "Lesson progress updated."
                            )
                          }
                          className={`rounded-xl px-4 py-2 text-xs font-semibold ${
                            activeEnrollment.completedLessonIds.includes(activeLesson.id)
                              ? "bg-emerald-600 text-white"
                              : "border border-brand-500/30 bg-brand-500/15 text-brand-400"
                          }`}
                        >
                          {activeEnrollment.completedLessonIds.includes(activeLesson.id)
                            ? "Completed ✓"
                            : "Mark as Complete"}
                        </button>
                      </div>

                      {activeLesson.type === "VIDEO" && activeLesson.videoUrl && (
                        <video
                          key={activeLesson.videoUrl}
                          controls
                          playsInline
                          preload="auto"
                          poster={
                            activeEnrollment.course.thumbnailUrl ||
                            `/images/domains/${activeEnrollment.course.category.slug}.svg`
                          }
                          className="w-full rounded-xl bg-slate-950 aspect-video"
                          src={activeLesson.videoUrl}
                        />
                      )}

                      {activeLesson.content && (
                        <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                          {activeLesson.content}
                        </p>
                      )}

                      {activeLesson.type === "QUIZ" && activeLesson.quizQuestions.length > 0 && (
                        <div className="rounded-2xl border border-[#242936] bg-[#0B0D11] p-5 space-y-4">
                          <h3 className="font-heading text-sm font-bold text-slate-50">
                            Checkpoint Quiz
                          </h3>
                          {activeLesson.quizQuestions.map((q, idx) => (
                            <div key={q.id} className="space-y-2">
                              <p className="text-xs font-semibold text-slate-50">
                                {idx + 1}. {q.question}
                              </p>
                              <div className="space-y-1.5">
                                {(q.options as string[]).map((opt, optIdx) => (
                                  <label
                                    key={opt}
                                    className="flex items-center gap-2 rounded-lg border border-[#242936] bg-[#12151C] px-3 py-2 text-xs cursor-pointer"
                                  >
                                    <input
                                      type="radio"
                                      name={q.id}
                                      checked={quizAnswers[q.id] === optIdx}
                                      onChange={() =>
                                        setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                      }
                                    />
                                    <span>{opt}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          ))}
                          {quizResult && (
                            <p className="text-xs font-bold text-brand-400">{quizResult}</p>
                          )}
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await callAction({
                                action: "SUBMIT_QUIZ",
                                courseId: activeEnrollment.courseId,
                                lessonId: activeLesson.id,
                                answers: quizAnswers,
                              });
                              if (res) {
                                setQuizResult(
                                  `Scored ${res.score}/${res.total} — ${
                                    res.passed ? "Passed!" : "Review and retry."
                                  }`
                                );
                              }
                            }}
                            className="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white"
                          >
                            Submit Quiz Answers
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Capstone Project Submission */}
                  {activeEnrollment && (
                    <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-4">
                      <h3 className="font-heading text-lg font-bold text-slate-50">
                        Capstone Project Submission ({activeEnrollment.course.title})
                      </h3>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          await callAction(
                            {
                              action: "SUBMIT_PROJECT",
                              courseId: activeEnrollment.courseId,
                              lessonId: activeLesson?.id,
                              ...projectForm,
                            },
                            "Project submitted for mentor review!"
                          );
                          setProjectForm({ title: "", repoUrl: "", liveUrl: "", notes: "" });
                        }}
                        className="space-y-3"
                      >
                        <input
                          required
                          placeholder="Project Title"
                          value={projectForm.title}
                          onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                          className="w-full rounded-xl border border-[#242936] px-3.5 py-2 text-sm"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            placeholder="GitHub Repository URL"
                            value={projectForm.repoUrl}
                            onChange={(e) => setProjectForm({ ...projectForm, repoUrl: e.target.value })}
                            className="rounded-xl border border-[#242936] px-3.5 py-2 text-sm"
                          />
                          <input
                            placeholder="Live Demo URL"
                            value={projectForm.liveUrl}
                            onChange={(e) => setProjectForm({ ...projectForm, liveUrl: e.target.value })}
                            className="rounded-xl border border-[#242936] px-3.5 py-2 text-sm"
                          />
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Notes for your mentor..."
                          value={projectForm.notes}
                          onChange={(e) => setProjectForm({ ...projectForm, notes: e.target.value })}
                          className="w-full rounded-xl border border-[#242936] px-3.5 py-2 text-sm"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 rounded-xl bg-[#1E2432] border border-[#2F374A] px-5 py-2.5 text-xs font-semibold text-white"
                        >
                          <Send className="h-3.5 w-3.5" /> Submit Project
                        </button>
                      </form>

                      {data.submissions.length > 0 && (
                        <div className="pt-4 border-t border-[#1E2330] space-y-2">
                          <p className="text-xs font-bold text-slate-300">Your Submissions</p>
                          {data.submissions.map((s) => (
                            <div key={s.id} className="rounded-xl bg-[#0B0D11] p-3 text-xs flex justify-between gap-3">
                              <div>
                                <p className="font-bold text-slate-50">{s.title}</p>
                                <p className="text-slate-400">{s.course.title}</p>
                                {s.mentorFeedback && (
                                  <p className="text-brand-400 mt-1">Feedback: {s.mentorFeedback}</p>
                                )}
                              </div>
                              <span className="font-semibold text-brand-400 shrink-0">
                                {s.status} {s.grade ? `(${s.grade})` : ""}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: INTERNSHIP TASKS & OFFER / LOR */}
        {tab === "tasks" && (
          <div className="space-y-6">
            {data.enrollments.length === 0 ? (
              <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-10 text-center space-y-3">
                <h2 className="font-heading text-lg font-bold text-slate-50">
                  Enroll in an Internship to Unlock Offer Letter &amp; Sequential Tasks
                </h2>
                <Link
                  href="/internships"
                  className="inline-block rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Browse Internships
                </Link>
              </div>
            ) : (
              <>
                {data.enrollments.length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {data.enrollments.map((enr) => (
                      <button
                        key={enr.id}
                        type="button"
                        onClick={() => setActiveEnrollmentId(enr.id)}
                        className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                          enr.id === activeEnrollment?.id
                            ? "border-brand-500 bg-brand-500/15 text-brand-300"
                            : "border-[#242936] bg-[#12151C] text-slate-300"
                        }`}
                      >
                        {enr.course.title}
                      </button>
                    ))}
                  </div>
                )}

                {activeEnrollment && (
                  <InternshipTasksSection
                    enrollmentId={activeEnrollment.id}
                    courseId={activeEnrollment.courseId}
                    courseTitle={activeEnrollment.course.title}
                    courseThumbnail={
                      activeEnrollment.course.thumbnailUrl ||
                      `/images/domains/${activeEnrollment.course.category.slug}.svg`
                    }
                    enrolledAt={activeEnrollment.enrolledAt}
                    offerLetterCode={activeEnrollment.offerLetterCode}
                    lorCode={activeEnrollment.lorCode}
                    watchedTaskIds={activeEnrollment.watchedTaskIds || []}
                    studentName={data.user.name}
                    tasks={activeEnrollment.course.tasks || []}
                    submissions={(data.taskSubmissions || []).filter(
                      (s) => s.taskId && activeEnrollment.course.tasks?.some((t) => t.id === s.taskId)
                    )}
                    certificateCode={
                      data.certificates.find((c) => c.courseId === activeEnrollment.courseId)
                        ?.certificateCode || null
                    }
                    onSubmitted={loadDashboard}
                  />
                )}
              </>
            )}
          </div>
        )}

        {/* TAB: CERTIFICATES */}
        {tab === "certificates" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.certificates.length === 0 ? (
              <div className="md:col-span-2 rounded-2xl border border-[#242936] bg-[#12151C] p-10 text-center text-sm text-slate-400">
                Complete your course modules &amp; capstone evaluation to unlock your verified certificate.
              </div>
            ) : (
              data.certificates.map((c) => (
                <div key={c.id} className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-3">
                  <span className="font-mono text-xs font-bold text-brand-400">{c.certificateCode}</span>
                  <h2 className="font-heading text-lg font-bold text-slate-50">{c.courseTitle}</h2>
                  <p className="text-xs text-slate-400">
                    Duration: {c.durationText} • Grade: {c.grade} • Issued: {formatDate(c.issueDate)}
                  </p>
                  <div className="flex gap-3 pt-2">
                    <a
                      href={`/api/certificates/${c.certificateCode}/pdf`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white"
                    >
                      <FileDown className="h-3.5 w-3.5" /> Download PDF
                    </a>
                    <Link
                      href={`/verify-certificate?code=${c.certificateCode}`}
                      className="rounded-xl border border-[#242936] px-4 py-2 text-xs font-semibold text-slate-300"
                    >
                      Public Verify Link
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB: REFERRALS */}
        {tab === "referrals" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-4">
              <h2 className="font-heading text-lg font-bold text-slate-50">Your Referral Link</h2>
              <div className="flex gap-2">
                <input
                  readOnly
                  value={referralUrl}
                  className="flex-1 rounded-xl border border-[#242936] bg-[#0B0D11] px-3 py-2 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(referralUrl);
                    setNotice("Referral link copied!");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-[#0B0D11] p-3">
                  <p className="text-lg font-bold text-slate-50">{data.referrals.referredCount}</p>
                  <p className="text-[11px] text-slate-400">Signups</p>
                </div>
                <div className="rounded-xl bg-emerald-500/15 p-3">
                  <p className="text-lg font-bold text-emerald-400">{formatINR(data.user.walletBalance)}</p>
                  <p className="text-[11px] text-emerald-400">Wallet</p>
                </div>
                <div className="rounded-xl bg-brand-500/15 p-3">
                  <p className="text-lg font-bold text-brand-400">{formatINR(data.user.totalEarned)}</p>
                  <p className="text-[11px] text-brand-400">Total Earned</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-4">
              <h2 className="font-heading text-lg font-bold text-slate-50">Request Payout</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await callAction(
                    { action: "REQUEST_PAYOUT", ...payoutForm },
                    "Payout request submitted!"
                  );
                }}
                className="space-y-3"
              >
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    min={250}
                    required
                    value={payoutForm.amount}
                    onChange={(e) => setPayoutForm({ ...payoutForm, amount: e.target.value })}
                    placeholder="Amount (INR)"
                    className="rounded-xl border border-[#242936] px-3 py-2 text-sm"
                  />
                  <select
                    value={payoutForm.payoutMethod}
                    onChange={(e) => setPayoutForm({ ...payoutForm, payoutMethod: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3 py-2 text-sm bg-[#12151C]"
                  >
                    <option value="UPI">UPI</option>
                    <option value="BANK">Bank Transfer</option>
                  </select>
                </div>
                <input
                  required
                  placeholder={payoutForm.payoutMethod === "UPI" ? "Your UPI ID" : "Account & IFSC"}
                  value={payoutForm.payoutMethod === "UPI" ? payoutForm.upiId : payoutForm.bankDetails}
                  onChange={(e) =>
                    setPayoutForm(
                      payoutForm.payoutMethod === "UPI"
                        ? { ...payoutForm, upiId: e.target.value }
                        : { ...payoutForm, bankDetails: e.target.value }
                    )
                  }
                  className="w-full rounded-xl border border-[#242936] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#1E2432] border border-[#2F374A] px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Request Withdrawal
                </button>
              </form>
              {data.referrals.payouts.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#1E2330] text-xs">
                  {data.referrals.payouts.map((p) => (
                    <div key={p.id} className="flex justify-between">
                      <span>
                        {formatINR(p.amount)} ({p.payoutMethod})
                      </span>
                      <span className="font-bold text-brand-400">{p.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: ORDERS */}
        {tab === "orders" && (
          <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft overflow-x-auto">
            <h2 className="font-heading text-lg font-bold text-slate-50 mb-4">Order History</h2>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#242936] text-slate-400">
                <tr>
                  <th className="py-2 pr-4">Order ID</th>
                  <th className="py-2 pr-4">Programs</th>
                  <th className="py-2 pr-4">Total</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2330]">
                {data.orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-4 font-mono font-bold">{o.orderNumber}</td>
                    <td className="py-3 pr-4">{o.items.map((i) => i.title).join(", ")}</td>
                    <td className="py-3 pr-4 font-semibold">{formatINR(o.totalAmount)}</td>
                    <td className="py-3 pr-4">{o.status}</td>
                    <td className="py-3">
                      <a
                        href={`/api/invoices/${o.orderNumber}/pdf`}
                        className="font-semibold text-brand-600 hover:underline"
                      >
                        GST PDF
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB: SUPPORT */}
        {tab === "support" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-3">
              <h2 className="font-heading text-lg font-bold text-slate-50">New Support Ticket</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await callAction(
                    { action: "CREATE_TICKET", ...ticketForm },
                    "Support ticket created!"
                  );
                  setTicketForm({ subject: "", category: "General", message: "" });
                }}
                className="space-y-3"
              >
                <input
                  required
                  placeholder="Subject"
                  value={ticketForm.subject}
                  onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                  className="w-full rounded-xl border border-[#242936] px-3 py-2 text-sm"
                />
                <select
                  value={ticketForm.category}
                  onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                  className="w-full rounded-xl border border-[#242936] px-3 py-2 text-sm bg-[#12151C]"
                >
                  <option>General</option>
                  <option>Documentation</option>
                  <option>Technical / LMS</option>
                  <option>Billing &amp; Refund</option>
                </select>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe your question..."
                  value={ticketForm.message}
                  onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                  className="w-full rounded-xl border border-[#242936] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Create Ticket
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {data.supportTickets.map((t) => (
                <div key={t.id} className="rounded-2xl border border-[#242936] bg-[#12151C] p-5 shadow-soft space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="font-mono font-bold text-brand-400">{t.ticketNumber}</span>
                    <span className="rounded-full bg-[#1A1E29] px-2.5 py-0.5 font-semibold">{t.status}</span>
                  </div>
                  <h3 className="font-heading text-sm font-bold text-slate-50">{t.subject}</h3>
                  <div className="space-y-2 pt-2">
                    {(t.messages || []).map((m, idx) => (
                      <div key={idx} className="rounded-xl bg-[#0B0D11] p-3 text-xs">
                        <p className="font-bold text-slate-200">{m.senderName} ({m.senderRole})</p>
                        <p className="text-slate-400 mt-0.5">{m.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: PROFILE */}
        {tab === "profile" && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await callAction({ action: "UPDATE_PROFILE", ...profileForm }, "Profile updated!");
            }}
            className="max-w-2xl rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-4"
          >
            <h2 className="font-heading text-lg font-bold text-slate-50">Student Profile</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                placeholder="Full Name"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
              />
              <input
                placeholder="Phone"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
              />
              <input
                placeholder="College"
                value={profileForm.college}
                onChange={(e) => setProfileForm({ ...profileForm, college: e.target.value })}
                className="rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
              />
              <input
                placeholder="Year"
                value={profileForm.year}
                onChange={(e) => setProfileForm({ ...profileForm, year: e.target.value })}
                className="rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm"
              />
              <input
                placeholder="Branch"
                value={profileForm.branch}
                onChange={(e) => setProfileForm({ ...profileForm, branch: e.target.value })}
                className="rounded-xl border border-[#242936] px-3.5 py-2.5 text-sm sm:col-span-2"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-brand-600 px-6 py-2.5 text-xs font-semibold text-white"
            >
              Save Changes
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
