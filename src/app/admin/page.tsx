"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  FileText,
  KeyRound,
  Mail,
  RefreshCw,
  Shield,
  Tag,
  Users,
  Wallet,
} from "lucide-react";
import { formatDate, formatINR } from "@/lib/format";
import { ChangePasswordCard } from "@/components/ChangePasswordCard";

type AdminTab =
  | "analytics"
  | "courses"
  | "students"
  | "orders"
  | "refunds"
  | "certificates"
  | "leads"
  | "careers"
  | "content"
  | "templates"
  | "security";

interface AdminOverviewData {
  analytics: {
    totalRevenue: number;
    paidOrders: number;
    totalStudents: number;
    totalCourses: number;
    pendingRefunds: number;
    pendingPayouts: number;
    totalLeads: number;
    totalCertificates: number;
  };
  courses: {
    id: string;
    title: string;
    slug: string;
    shortDescription: string;
    description: string;
    categoryId: string;
    instructorId: string;
    level: string;
    durationMonths: number;
    totalHours: number;
    strikePrice: number;
    discountPrice: number;
    isFeatured: boolean;
    status: string;
    enrolledCount: number;
    category: { name: string };
    instructor: { name: string };
  }[];
  categories: { id: string; name: string; slug: string }[];
  instructors: {
    id: string;
    name: string;
    title: string;
    bio: string;
    expertise: string[];
    experienceYears: number;
    linkedinUrl: string | null;
  }[];
  users: {
    id: string;
    name: string;
    email: string;
    college: string | null;
    role: string;
    walletBalance: number;
    isActive: boolean;
    _count: { enrollments: number; orders: number };
  }[];
  orders: {
    id: string;
    orderNumber: string;
    totalAmount: number;
    status: string;
    paymentGateway: string;
    createdAt: string;
    user: { name: string; email: string };
  }[];
  coupons: {
    id: string;
    code: string;
    description?: string | null;
    discountType: string;
    discountValue: number;
    minOrderAmount: number;
    usedCount: number;
    isActive: boolean;
  }[];
  refunds: {
    id: string;
    orderNumber: string;
    email: string;
    amount: number;
    refundMethod: string;
    reason: string;
    status: string;
  }[];
  payouts: {
    id: string;
    amount: number;
    payoutMethod: string;
    upiId: string | null;
    status: string;
    user: { name: string; email: string };
  }[];
  certificates: {
    id: string;
    certificateCode: string;
    studentName: string;
    courseTitle: string;
    durationText: string;
    grade: string;
    isValid: boolean;
    isDemo: boolean;
  }[];
  leads: {
    id: string;
    type: string;
    name: string;
    email: string;
    phone: string | null;
    interest: string | null;
    createdAt: string;
  }[];
  registrations: {
    id: string;
    type: string;
    name: string;
    email: string;
    phone: string;
    domain: string | null;
    projectTitle: string | null;
    preferredDate: string | null;
    status: string;
  }[];
  submissions: {
    id: string;
    title: string;
    repoUrl: string | null;
    status: string;
    grade: string | null;
    user: { name: string };
    course: { title: string };
  }[];
  taskSubmissions: {
    id: string;
    subtaskCode: string;
    submissionUrl: string;
    marksAwarded: number;
    maxMarks: number;
    status: string;
    user: { name: string; email: string };
    course: { title: string };
    task: { taskNumber: number; title: string };
  }[];
  internshipTasks?: {
    id: string;
    courseId: string;
    taskNumber: number;
    title: string;
    description: string;
    videoTitle: string | null;
    videoUrl: string | null;
    course: { title: string };
  }[];
  metrics: { id: string; key: string; label: string; value: number }[];
  blogs: {
    id: string;
    title: string;
    category: string;
    excerpt: string;
    content: string;
    authorName: string;
    isPublished: boolean;
    publishedAt: string;
  }[];
  testimonials: {
    id: string;
    name: string;
    role: string;
    collegeOrCompany: string;
    quote: string;
    rating: number;
    isApproved: boolean;
    isFeatured: boolean;
  }[];
  templates: {
    id: string;
    key: string;
    channel: string;
    name: string;
    subject: string | null;
    body: string;
    isActive: boolean;
  }[];
  notificationLogs: {
    id: string;
    channel: string;
    recipient: string;
    templateKey: string | null;
    status: string;
    createdAt: string;
  }[];
  careerOpenings?: {
    id: string;
    openingType: string;
    title: string;
    department: string;
    location: string;
    employmentType: string;
    experience: string;
    stipendOrSalary: string | null;
    description: string;
    requirements: string[];
    isActive: boolean;
    _count: { applications: number };
  }[];
  careerApplications?: {
    id: string;
    openingId: string;
    name: string;
    email: string;
    phone: string;
    city: string | null;
    collegeOrCompany: string | null;
    qualification: string | null;
    experienceText: string | null;
    skills: string | null;
    portfolioUrl: string | null;
    resumeUrl: string;
    resumeFileName: string | null;
    coverLetter: string | null;
    status: string;
    createdAt: string;
    opening: { title: string; openingType: string };
  }[];
  smtpStatus?: {
    configured: boolean;
    host: string | null;
    port: string;
    from: string | null;
  };
}

export default function AdminPanelPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("analytics");
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  // Forms & Edit States
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [courseForm, setCourseForm] = useState({
    title: "",
    shortDescription: "",
    description: "",
    categoryId: "",
    instructorId: "",
    level: "BEGINNER",
    durationMonths: "1",
    totalHours: "40",
    strikePrice: "499",
    discountPrice: "499",
    isFeatured: true,
  });
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const [editingInstructorId, setEditingInstructorId] = useState<string | null>(null);
  const [instructorForm, setInstructorForm] = useState({
    name: "",
    title: "",
    bio: "",
    expertise: "",
    experienceYears: "5",
    linkedinUrl: "",
  });
  const [editingCouponId, setEditingCouponId] = useState<string | null>(null);
  const [couponForm, setCouponForm] = useState({ code: "", discountType: "PERCENT", discountValue: "15", minOrderAmount: "499" });
  const [certForm, setCertForm] = useState({ studentName: "", email: "", courseTitle: "", durationText: "2 Months", grade: "A+", isDemo: false });
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null);
  const [blogForm, setBlogForm] = useState({ title: "", category: "Career Advice", excerpt: "", content: "" });
  const [editingTestimonialId, setEditingTestimonialId] = useState<string | null>(null);
  const [testimonialForm, setTestimonialForm] = useState({
    name: "",
    role: "Student",
    collegeOrCompany: "",
    quote: "",
    isApproved: true,
    isFeatured: true,
  });
  const [editingCareerId, setEditingCareerId] = useState<string | null>(null);
  const [careerForm, setCareerForm] = useState({
    openingType: "JOB",
    title: "",
    department: "Engineering",
    location: "Hazaribagh, Jharkhand / Remote",
    employmentType: "Full-Time",
    experience: "0–2 Years",
    stipendOrSalary: "",
    description: "",
    requirements: "",
    isActive: true,
  });
  const [testEmailAddress, setTestEmailAddress] = useState("syntrixad@gmail.com");
  const [selectedTaskId, setSelectedTaskId] = useState("");
  const [taskVideoForm, setTaskVideoForm] = useState({
    title: "",
    videoTitle: "",
    videoUrl: "",
    description: "",
  });

  const handleSelectTask = (taskId: string, tasksList = data?.internshipTasks || []) => {
    setSelectedTaskId(taskId);
    const found = tasksList.find((t) => t.id === taskId);
    if (found) {
      setTaskVideoForm({
        title: found.title,
        videoTitle: found.videoTitle || "",
        videoUrl: found.videoUrl || "",
        description: found.description,
      });
    }
  };

  const loadOverview = useCallback(async () => {
    const res = await fetch("/api/admin/overview");
    if (res.status === 403 || res.status === 401) {
      router.push("/dashboard");
      return;
    }
    const json = await res.json();
    setData(json);
    if (json.categories?.[0] && !courseForm.categoryId) {
      setCourseForm((f) => ({
        ...f,
        categoryId: json.categories[0]?.id || "",
        instructorId: json.instructors[0]?.id || "",
      }));
    }
    if (json.internshipTasks?.[0] && !selectedTaskId) {
      const firstTask = json.internshipTasks[0];
      setSelectedTaskId(firstTask.id);
      setTaskVideoForm({
        title: firstTask.title,
        videoTitle: firstTask.videoTitle || "",
        videoUrl: firstTask.videoUrl || "",
        description: firstTask.description,
      });
    }
    setLoading(false);
  }, [router, courseForm.categoryId, selectedTaskId]);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    else if (status === "authenticated") {
      if (session?.user?.role !== "ADMIN" && session?.user?.role !== "SUPER_ADMIN") {
        router.push("/dashboard");
      } else {
        loadOverview();
      }
    }
  }, [status, session, router, loadOverview]);

  const runAdminAction = async (action: string, payload: Record<string, unknown>, msg?: string) => {
    setNotice(null);
    const res = await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, payload }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice(json.error || "Admin action failed");
      return;
    }
    if (msg) setNotice(msg);
    await loadOverview();
  };

  if (loading || !data) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-sm text-slate-600">
        Loading Admin Control Center...
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100dvh-70px)] bg-[#F8FAFC] py-6 sm:py-8">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-[#EEF4FF] via-[#EEF4FF] to-[#EAF5FF] border border-blue-200 text-slate-900 p-6 shadow-soft flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Shield className="h-7 w-7 text-brand-600" />
            <div>
              <h1 className="font-heading text-2xl font-bold">Admin Control Center</h1>
              <p className="text-xs text-slate-600">
                Manage courses, students, orders, refunds, certificates, leads, CMS, and templates.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-brand-600 text-white px-3.5 py-1 text-xs font-semibold">
            Role: {session?.user?.role}
          </span>
        </div>

        {/* Admin Tabs */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-1">
          {[
            { id: "analytics" as const, label: "Analytics", icon: BarChart3 },
            { id: "courses" as const, label: "Courses & Instructors", icon: BookOpen },
            { id: "students" as const, label: "Students & Roles", icon: Users },
            { id: "orders" as const, label: "Orders & Coupons", icon: Tag },
            { id: "refunds" as const, label: "Refunds & Payouts", icon: Wallet },
            { id: "certificates" as const, label: "Certificates & Submissions", icon: Award },
            { id: "leads" as const, label: "Leads & Placements", icon: Briefcase },
            { id: "careers" as const, label: "Careers & Resumes", icon: Briefcase },
            { id: "content" as const, label: "Metrics, Blog & Testimonials", icon: FileText },
            { id: "templates" as const, label: "Email / WhatsApp Templates", icon: Mail },
            { id: "security" as const, label: "Security & Password", icon: KeyRound },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                tab === t.id
                  ? "bg-brand-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-blue-50"
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        {notice && (
          <div className="rounded-xl border border-brand-500/30 bg-brand-500/15 px-4 py-3 text-xs font-semibold text-brand-700">
            {notice}
          </div>
        )}

        {/* ANALYTICS */}
        {tab === "analytics" && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { label: "Total Paid Revenue", value: formatINR(data.analytics.totalRevenue) },
              { label: "Paid Orders", value: data.analytics.paidOrders },
              { label: "Registered Students", value: data.analytics.totalStudents },
              { label: "Published Courses", value: data.analytics.totalCourses },
              { label: "Pending Refunds", value: data.analytics.pendingRefunds },
              { label: "Pending Referral Payouts", value: data.analytics.pendingPayouts },
              { label: "Total Leads Captured", value: data.analytics.totalLeads },
              { label: "Valid Certificates", value: data.analytics.totalCertificates },
            ].map((card) => (
              <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
                <p className="text-xs text-slate-600">{card.label}</p>
                <p className="font-heading text-2xl font-extrabold text-slate-900 mt-1">{card.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* COURSES & INSTRUCTORS */}
        {tab === "courses" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (editingCourseId) {
                    await runAdminAction(
                      "UPDATE_COURSE",
                      { id: editingCourseId, ...courseForm },
                      "Course updated!"
                    );
                    setEditingCourseId(null);
                  } else {
                    await runAdminAction("CREATE_COURSE", courseForm, "Course created!");
                  }
                  setCourseForm((prev) => ({
                    ...prev,
                    title: "",
                    shortDescription: "",
                    description: "",
                  }));
                }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading text-base font-bold">
                    {editingCourseId ? "Edit Course / Internship" : "Add New Course / Internship"}
                  </h2>
                  {editingCourseId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCourseId(null);
                        setCourseForm((prev) => ({
                          ...prev,
                          title: "",
                          shortDescription: "",
                          description: "",
                        }));
                      }}
                      className="text-xs font-semibold text-slate-600 hover:underline"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
                <input
                  required
                  placeholder="Course Title"
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Short Description"
                  value={courseForm.shortDescription}
                  onChange={(e) => setCourseForm({ ...courseForm, shortDescription: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Detailed Description (optional)"
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={courseForm.categoryId}
                    onChange={(e) => setCourseForm({ ...courseForm, categoryId: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    {data.categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  <select
                    value={courseForm.instructorId}
                    onChange={(e) => setCourseForm({ ...courseForm, instructorId: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    {data.instructors.map((i) => (
                      <option key={i.id} value={i.id}>{i.name}</option>
                    ))}
                  </select>
                  <select
                    value={courseForm.level}
                    onChange={(e) => setCourseForm({ ...courseForm, level: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    placeholder="Duration (Months)"
                    value={courseForm.durationMonths}
                    onChange={(e) => setCourseForm({ ...courseForm, durationMonths: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="Total Hours"
                    value={courseForm.totalHours}
                    onChange={(e) => setCourseForm({ ...courseForm, totalHours: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder="Original Fee (INR)"
                    value={courseForm.strikePrice}
                    onChange={(e) => setCourseForm({ ...courseForm, strikePrice: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder="Offer / Trial Fee (INR)"
                    value={courseForm.discountPrice}
                    onChange={(e) => setCourseForm({ ...courseForm, discountPrice: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 px-2">
                    <input
                      type="checkbox"
                      checked={courseForm.isFeatured}
                      onChange={(e) => setCourseForm({ ...courseForm, isFeatured: e.target.checked })}
                    />
                    Featured on Homepage
                  </label>
                </div>
                <button type="submit" className="rounded-xl bg-brand-600 px-5 py-2 text-xs font-semibold text-white">
                  {editingCourseId ? "Update Course" : "Create Course"}
                </button>
              </form>

              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft space-y-3">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (editingCategoryId) {
                        await runAdminAction(
                          "UPDATE_CATEGORY",
                          { id: editingCategoryId, name: categoryName },
                          "Category updated!"
                        );
                        setEditingCategoryId(null);
                      } else {
                        await runAdminAction("CREATE_CATEGORY", { name: categoryName }, "Category added!");
                      }
                      setCategoryName("");
                    }}
                    className="flex gap-2"
                  >
                    <input
                      required
                      placeholder={editingCategoryId ? "Edit Category Name" : "New Category Name"}
                      value={categoryName}
                      onChange={(e) => setCategoryName(e.target.value)}
                      className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                    <button type="submit" className="rounded-xl bg-brand-700 border border-brand-600 px-4 py-2 text-xs font-semibold text-white">
                      {editingCategoryId ? "Update" : "Add Category"}
                    </button>
                    {editingCategoryId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCategoryId(null);
                          setCategoryName("");
                        }}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600"
                      >
                        Cancel
                      </button>
                    )}
                  </form>
                  <div className="flex flex-wrap gap-1.5">
                    {data.categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setEditingCategoryId(cat.id);
                          setCategoryName(cat.name);
                        }}
                        title="Click to edit category"
                        className="rounded-lg border border-slate-200 bg-[#F8FAFC] hover:border-blue-300 hover:text-brand-600 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                      >
                        {cat.name} ✎
                      </button>
                    ))}
                  </div>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (editingInstructorId) {
                      await runAdminAction(
                        "UPDATE_INSTRUCTOR",
                        { id: editingInstructorId, ...instructorForm },
                        "Instructor updated!"
                      );
                      setEditingInstructorId(null);
                    } else {
                      await runAdminAction("CREATE_INSTRUCTOR", instructorForm, "Instructor added!");
                    }
                    setInstructorForm({
                      name: "",
                      title: "",
                      bio: "",
                      expertise: "",
                      experienceYears: "5",
                      linkedinUrl: "",
                    });
                  }}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading text-sm font-bold">
                      {editingInstructorId ? "Edit Instructor" : "Add Instructor"}
                    </h3>
                    {editingInstructorId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingInstructorId(null);
                          setInstructorForm({
                            name: "",
                            title: "",
                            bio: "",
                            expertise: "",
                            experienceYears: "5",
                            linkedinUrl: "",
                          });
                        }}
                        className="text-xs font-semibold text-slate-600 hover:underline"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      placeholder="Name"
                      value={instructorForm.name}
                      onChange={(e) => setInstructorForm({ ...instructorForm, name: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      required
                      placeholder="Title"
                      value={instructorForm.title}
                      onChange={(e) => setInstructorForm({ ...instructorForm, title: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      placeholder="Expertise (comma separated)"
                      value={instructorForm.expertise}
                      onChange={(e) => setInstructorForm({ ...instructorForm, expertise: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      min={1}
                      placeholder="Experience (Years)"
                      value={instructorForm.experienceYears}
                      onChange={(e) => setInstructorForm({ ...instructorForm, experienceYears: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </div>
                  <input
                    type="url"
                    placeholder="LinkedIn Profile URL (only LinkedIn, e.g. https://linkedin.com/in/...)"
                    value={instructorForm.linkedinUrl}
                    onChange={(e) => setInstructorForm({ ...instructorForm, linkedinUrl: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    placeholder="Bio"
                    value={instructorForm.bio}
                    onChange={(e) => setInstructorForm({ ...instructorForm, bio: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <button type="submit" className="rounded-xl bg-brand-700 border border-brand-600 px-4 py-2 text-xs font-semibold text-white">
                    {editingInstructorId ? "Update Instructor" : "Add Instructor"}
                  </button>
                </form>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft overflow-x-auto">
              <h3 className="font-heading text-base font-bold mb-3">All Courses ({data.courses.length})</h3>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2">Title</th>
                    <th className="py-2">Category</th>
                    <th className="py-2">Duration</th>
                    <th className="py-2">Program Fee</th>
                    <th className="py-2">Enrolled</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {data.courses.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2.5 font-semibold">{c.title}</td>
                      <td className="py-2.5">{c.category.name}</td>
                      <td className="py-2.5">{c.durationMonths}m</td>
                      <td className="py-2.5">{formatINR(c.strikePrice > 0 ? c.strikePrice : c.discountPrice)}</td>
                      <td className="py-2.5">{c.enrolledCount}</td>
                      <td className="py-2.5 space-x-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCourseId(c.id);
                            setCourseForm({
                              title: c.title,
                              shortDescription: c.shortDescription,
                              description: c.description || "",
                              categoryId: c.categoryId,
                              instructorId: c.instructorId,
                              level: c.level,
                              durationMonths: String(c.durationMonths),
                              totalHours: String(c.totalHours),
                              strikePrice: String(c.strikePrice),
                              discountPrice: String(c.discountPrice),
                              isFeatured: Boolean(c.isFeatured),
                            });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="text-brand-600 hover:underline font-semibold"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => runAdminAction("DELETE_COURSE", { id: c.id }, "Course removed")}
                          className="text-red-600 hover:underline font-semibold"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft overflow-x-auto">
              <h3 className="font-heading text-base font-bold mb-3">All Instructors ({data.instructors.length})</h3>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2">Name</th>
                    <th className="py-2">Title</th>
                    <th className="py-2">Exp</th>
                    <th className="py-2">LinkedIn</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {data.instructors.map((inst) => (
                    <tr key={inst.id}>
                      <td className="py-2.5 font-semibold">{inst.name}</td>
                      <td className="py-2.5">{inst.title}</td>
                      <td className="py-2.5">{inst.experienceYears} yrs</td>
                      <td className="py-2.5">
                        {inst.linkedinUrl ? (
                          <a
                            href={inst.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-brand-600 hover:underline font-medium"
                          >
                            LinkedIn ↗
                          </a>
                        ) : (
                          <span className="text-slate-400">Not added</span>
                        )}
                      </td>
                      <td className="py-2.5 space-x-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingInstructorId(inst.id);
                            setInstructorForm({
                              name: inst.name,
                              title: inst.title,
                              bio: inst.bio,
                              expertise: inst.expertise.join(", "),
                              experienceYears: String(inst.experienceYears),
                              linkedinUrl: inst.linkedinUrl || "",
                            });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="text-brand-600 hover:underline font-semibold"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            runAdminAction("DELETE_INSTRUCTOR", { id: inst.id }, "Instructor removed")
                          }
                          className="text-red-600 hover:underline font-semibold"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* STUDENTS & ROLES */}
        {tab === "students" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft overflow-x-auto">
            <h2 className="font-heading text-lg font-bold mb-4">Users &amp; Role Management</h2>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2">Name</th>
                  <th className="py-2">Email</th>
                  <th className="py-2">College</th>
                  <th className="py-2">Enrollments</th>
                  <th className="py-2">Wallet</th>
                  <th className="py-2">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 font-semibold">{u.name}</td>
                    <td className="py-3">{u.email}</td>
                    <td className="py-3">{u.college || "—"}</td>
                    <td className="py-3">{u._count.enrollments}</td>
                    <td className="py-3">{formatINR(u.walletBalance)}</td>
                    <td className="py-3">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          runAdminAction("UPDATE_USER_ROLE", { id: u.id, role: e.target.value }, "Role updated")
                        }
                        className="rounded-lg border border-slate-200 px-2 py-1 text-xs bg-white"
                      >
                        <option value="STUDENT">STUDENT</option>
                        <option value="INSTRUCTOR">INSTRUCTOR</option>
                        <option value="MENTOR">MENTOR</option>
                        <option value="ADMIN">ADMIN</option>
                        <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ORDERS & COUPONS */}
        {tab === "orders" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (editingCouponId) {
                    await runAdminAction("UPDATE_COUPON", { id: editingCouponId, ...couponForm }, "Coupon updated!");
                    setEditingCouponId(null);
                  } else {
                    await runAdminAction("CREATE_COUPON", couponForm, "Coupon created!");
                  }
                  setCouponForm({ code: "", discountType: "PERCENT", discountValue: "15", minOrderAmount: "499" });
                }}
                className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading text-base font-bold">
                    {editingCouponId ? "Edit Coupon" : "Create Coupon"}
                  </h2>
                  {editingCouponId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCouponId(null);
                        setCouponForm({ code: "", discountType: "PERCENT", discountValue: "15", minOrderAmount: "499" });
                      }}
                      className="text-xs font-semibold text-slate-600 hover:underline"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
                <input
                  required
                  placeholder="Code (e.g. FEST25)"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm uppercase"
                />
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={couponForm.discountType}
                    onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    <option value="PERCENT">Percent (%)</option>
                    <option value="FIXED">Fixed (INR)</option>
                  </select>
                  <input
                    type="number"
                    required
                    placeholder="Value"
                    value={couponForm.discountValue}
                    onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Min Order"
                    value={couponForm.minOrderAmount}
                    onChange={(e) => setCouponForm({ ...couponForm, minOrderAmount: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white">
                  {editingCouponId ? "Update Coupon" : "Save Coupon"}
                </button>
              </form>

              <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft space-y-2">
                <h2 className="font-heading text-base font-bold">Active Coupons</h2>
                {data.coupons.map((cp) => (
                  <div key={cp.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F8FAFC] p-3 text-xs">
                    <div>
                      <strong className="font-mono">{cp.code}</strong> ({cp.discountType} {cp.discountValue}) • Min: ₹{cp.minOrderAmount} • Used: {cp.usedCount}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCouponId(cp.id);
                          setCouponForm({
                            code: cp.code,
                            discountType: cp.discountType,
                            discountValue: String(cp.discountValue),
                            minOrderAmount: String(cp.minOrderAmount || 0),
                          });
                        }}
                        className="text-brand-600 hover:underline font-semibold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => runAdminAction("TOGGLE_COUPON", { id: cp.id, isActive: !cp.isActive })}
                        className={`rounded-lg px-3 py-1 font-semibold ${cp.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}
                      >
                        {cp.isActive ? "Active" : "Paused"}
                      </button>
                      <button
                        type="button"
                        onClick={() => runAdminAction("DELETE_COUPON", { id: cp.id }, "Coupon deleted")}
                        className="text-red-600 hover:underline font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft overflow-x-auto">
              <h2 className="font-heading text-lg font-bold mb-3">Recent Orders</h2>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2">Order</th>
                    <th className="py-2">Student</th>
                    <th className="py-2">Amount</th>
                    <th className="py-2">Gateway</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {data.orders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-2.5 font-mono font-bold">{o.orderNumber}</td>
                      <td className="py-2.5">{o.user.name}</td>
                      <td className="py-2.5">{formatINR(o.totalAmount)}</td>
                      <td className="py-2.5">{o.paymentGateway}</td>
                      <td className="py-2.5">{o.status}</td>
                      <td className="py-2.5">{formatDate(o.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REFUNDS & PAYOUTS */}
        {tab === "refunds" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-3">
              <h2 className="font-heading text-lg font-bold">Refund Requests</h2>
              {data.refunds.map((r) => (
                <div key={r.id} className="rounded-xl border border-slate-200 p-4 text-xs space-y-2">
                  <div className="flex justify-between font-bold">
                    <span>{r.orderNumber} • {formatINR(r.amount)}</span>
                    <span className="text-brand-600">{r.status}</span>
                  </div>
                  <p className="text-slate-600">{r.email} ({r.refundMethod}) — {r.reason}</p>
                  <div className="flex gap-2">
                    {["APPROVED", "PROCESSED", "REJECTED"].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => runAdminAction("UPDATE_REFUND", { id: r.id, status: st }, `Refund ${st}`)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 font-semibold hover:bg-blue-50"
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-3">
              <h2 className="font-heading text-lg font-bold">Referral Payouts</h2>
              {data.payouts.map((p) => (
                <div key={p.id} className="rounded-xl border border-slate-200 p-4 text-xs space-y-2">
                  <div className="flex justify-between font-bold">
                    <span>{p.user.name} • {formatINR(p.amount)}</span>
                    <span className="text-brand-600">{p.status}</span>
                  </div>
                  <p className="text-slate-600">{p.payoutMethod} {p.upiId || ""}</p>
                  <div className="flex gap-2">
                    {["APPROVED", "PAID", "REJECTED"].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => runAdminAction("UPDATE_PAYOUT", { id: p.id, status: st }, `Payout ${st}`)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 font-semibold hover:bg-blue-50"
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CERTIFICATES & SUBMISSIONS */}
        {tab === "certificates" && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runAdminAction("ISSUE_CERTIFICATE", certForm, "Certificate issued with QR code!");
                setCertForm({ studentName: "", email: "", courseTitle: "", durationText: "2 Months", grade: "A+", isDemo: false });
              }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-3"
            >
              <h2 className="font-heading text-lg font-bold">Issue New Verified Certificate</h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  required
                  placeholder="Student Name"
                  value={certForm.studentName}
                  onChange={(e) => setCertForm({ ...certForm, studentName: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Student Email (optional)"
                  value={certForm.email}
                  onChange={(e) => setCertForm({ ...certForm, email: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Course / Internship Title"
                  value={certForm.courseTitle}
                  onChange={(e) => setCertForm({ ...certForm, courseTitle: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Duration e.g. 2 Months"
                  value={certForm.durationText}
                  onChange={(e) => setCertForm({ ...certForm, durationText: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <button type="submit" className="rounded-xl bg-brand-600 px-5 py-2 text-xs font-semibold text-white">
                Generate &amp; Issue Certificate PDF
              </button>
            </form>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-3">
                <h3 className="font-heading text-base font-bold">Issued Certificates</h3>
                {data.certificates.map((c) => (
                  <div key={c.id} className="rounded-xl bg-[#F8FAFC] p-3 text-xs flex justify-between items-center gap-2">
                    <div>
                      <p className="font-mono font-bold text-brand-600">{c.certificateCode}</p>
                      <p className="font-semibold">{c.studentName} — {c.courseTitle}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <a href={`/api/certificates/${c.certificateCode}/pdf`} className="text-brand-600 underline font-semibold">
                        PDF
                      </a>
                      <button
                        type="button"
                        onClick={() => runAdminAction("TOGGLE_CERTIFICATE", { id: c.id, isValid: !c.isValid })}
                        className="rounded border px-2 py-1"
                      >
                        {c.isValid ? "Valid" : "Revoked"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-3">
                <h3 className="font-heading text-base font-bold">Sequential Task Submissions</h3>
                {(data.taskSubmissions || []).length === 0 ? (
                  <p className="text-xs text-slate-600">No sequential task submissions yet.</p>
                ) : (
                  (data.taskSubmissions || []).map((ts) => (
                    <div key={ts.id} className="rounded-xl bg-[#F8FAFC] p-3 text-xs space-y-2">
                      <div className="flex justify-between font-bold gap-2">
                        <span>
                          Task {ts.task.taskNumber} ({ts.subtaskCode}) — {ts.user.name}
                        </span>
                        <span className="text-brand-600">
                          {ts.status} ({ts.marksAwarded}/{ts.maxMarks})
                        </span>
                      </div>
                      <p className="text-slate-600">{ts.course.title}</p>
                      <a
                        href={ts.submissionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-600 underline block truncate"
                      >
                        {ts.submissionUrl}
                      </a>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            runAdminAction(
                              "REVIEW_TASK_SUBMISSION",
                              {
                                id: ts.id,
                                status: "APPROVED",
                                marksAwarded: ts.maxMarks,
                                feedback: "Verified and awarded full marks!",
                              },
                              "Task submission approved!"
                            )
                          }
                          className="rounded-lg bg-emerald-600 px-2.5 py-1 text-white font-semibold"
                        >
                          Approve (Full Marks)
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            runAdminAction(
                              "REVIEW_TASK_SUBMISSION",
                              {
                                id: ts.id,
                                status: "REVISION_NEEDED",
                                feedback: "Please update repository README and resubmit.",
                              },
                              "Marked as revision needed."
                            )
                          }
                          className="rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700"
                        >
                          Request Revision
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-3">
                <h3 className="font-heading text-base font-bold">Project Submissions</h3>
                {data.submissions.map((s) => (
                  <div key={s.id} className="rounded-xl bg-[#F8FAFC] p-3 text-xs space-y-2">
                    <div className="flex justify-between font-bold">
                      <span>{s.title} ({s.user.name})</span>
                      <span className="text-brand-600">{s.status}</span>
                    </div>
                    <p className="text-slate-600">{s.course.title}</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          runAdminAction("REVIEW_SUBMISSION", {
                            id: s.id,
                            status: "APPROVED",
                            grade: "A+",
                            mentorFeedback: "Great implementation and documentation!",
                          })
                        }
                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-white font-semibold"
                      >
                        Approve (A+)
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          runAdminAction("REVIEW_SUBMISSION", {
                            id: s.id,
                            status: "REVISION_NEEDED",
                            mentorFeedback: "Please add README setup steps and re-submit.",
                          })
                        }
                        className="rounded-lg border border-slate-300 px-2.5 py-1 font-semibold"
                      >
                        Request Revision
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!selectedTaskId) return;
                runAdminAction(
                  "UPDATE_TASK_VIDEO",
                  {
                    id: selectedTaskId,
                    title: taskVideoForm.title,
                    videoTitle: taskVideoForm.videoTitle || null,
                    videoUrl: taskVideoForm.videoUrl || null,
                    description: taskVideoForm.description,
                  },
                  "Internship task & video walkthrough updated!"
                );
              }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-4"
            >
              <div>
                <h3 className="font-heading text-lg font-bold">Internship Tasks &amp; Video Walkthrough Editor</h3>
                <p className="text-xs text-slate-600">
                  Select any internship task to attach or update its MP4 / YouTube walkthrough video and instructions.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <select
                  value={selectedTaskId}
                  onChange={(e) => handleSelectTask(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-900"
                >
                  {(data.internshipTasks || []).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.course.title} — Task {t.taskNumber}: {t.title}
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Task Title"
                  value={taskVideoForm.title}
                  onChange={(e) => setTaskVideoForm({ ...taskVideoForm, title: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-900"
                />
                <input
                  placeholder="Video Title (e.g. Architecture & Setup Walkthrough)"
                  value={taskVideoForm.videoTitle}
                  onChange={(e) => setTaskVideoForm({ ...taskVideoForm, videoTitle: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-900"
                />
                <input
                  placeholder="Video URL (MP4 or YouTube URL)"
                  value={taskVideoForm.videoUrl}
                  onChange={(e) => setTaskVideoForm({ ...taskVideoForm, videoUrl: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <textarea
                rows={2}
                required
                placeholder="Task Description / Implementation Instructions"
                value={taskVideoForm.description}
                onChange={(e) => setTaskVideoForm({ ...taskVideoForm, description: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-900"
              />
              <button
                type="submit"
                disabled={!selectedTaskId}
                className="rounded-xl bg-brand-600 px-5 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
              >
                Save Task &amp; Video Guide
              </button>
            </form>
          </div>
        )}

        {/* LEADS & PLACEMENTS */}
        {tab === "leads" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-3">
              <h2 className="font-heading text-lg font-bold">Free Kit &amp; Contact Leads</h2>
              {data.leads.map((l) => (
                <div key={l.id} className="rounded-xl bg-[#F8FAFC] p-3 text-xs">
                  <div className="flex justify-between font-bold">
                    <span>{l.name} ({l.type})</span>
                    <span className="text-slate-600">{formatDate(l.createdAt)}</span>
                  </div>
                  <p className="text-slate-600">{l.email} • {l.phone || "No phone"} • {l.interest || ""}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-3">
              <h2 className="font-heading text-lg font-bold">Placement, Hackathon &amp; Meetings</h2>
              {data.registrations.map((r) => (
                <div key={r.id} className="rounded-xl bg-[#F8FAFC] p-3 text-xs space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>{r.name} ({r.type})</span>
                    <span className="text-brand-600">{r.status}</span>
                  </div>
                  <p className="text-slate-600">
                    {r.email} • {r.phone} • {r.projectTitle || r.domain || ""} {r.preferredDate || ""}
                  </p>
                  <button
                    type="button"
                    onClick={() => runAdminAction("UPDATE_REGISTRATION", { id: r.id, status: "COMPLETED" })}
                    className="rounded border border-slate-300 px-2 py-0.5 font-semibold"
                  >
                    Mark Completed
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CAREERS & APPLICANTS */}
        {tab === "careers" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (editingCareerId) {
                    await runAdminAction(
                      "UPDATE_CAREER_OPENING",
                      { id: editingCareerId, ...careerForm },
                      "Career post updated!"
                    );
                    setEditingCareerId(null);
                  } else {
                    await runAdminAction(
                      "CREATE_CAREER_OPENING",
                      careerForm,
                      "Job / Internship post published!"
                    );
                  }
                  setCareerForm({
                    openingType: "JOB",
                    title: "",
                    department: "Engineering",
                    location: "Hazaribagh, Jharkhand / Remote",
                    employmentType: "Full-Time",
                    experience: "0–2 Years",
                    stipendOrSalary: "",
                    description: "",
                    requirements: "",
                    isActive: true,
                  });
                }}
                className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading text-base font-bold">
                    {editingCareerId ? "Edit Job / Internship Post" : "Post Job or Internship"}
                  </h2>
                  {editingCareerId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCareerId(null);
                        setCareerForm({
                          openingType: "JOB",
                          title: "",
                          department: "Engineering",
                          location: "Hazaribagh, Jharkhand / Remote",
                          employmentType: "Full-Time",
                          experience: "0–2 Years",
                          stipendOrSalary: "",
                          description: "",
                          requirements: "",
                          isActive: true,
                        });
                      }}
                      className="text-xs font-semibold text-slate-600 hover:underline"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={careerForm.openingType}
                    onChange={(e) => setCareerForm({ ...careerForm, openingType: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    <option value="JOB">Job Post</option>
                    <option value="INTERNSHIP">Internship Post</option>
                  </select>
                  <input
                    required
                    placeholder="Department (e.g. Tech)"
                    value={careerForm.department}
                    onChange={(e) => setCareerForm({ ...careerForm, department: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <input
                  required
                  placeholder="Role Title (e.g. Junior Full Stack Developer)"
                  value={careerForm.title}
                  onChange={(e) => setCareerForm({ ...careerForm, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />

                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Location"
                    value={careerForm.location}
                    onChange={(e) => setCareerForm({ ...careerForm, location: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Type (Full-Time / Part-Time)"
                    value={careerForm.employmentType}
                    onChange={(e) => setCareerForm({ ...careerForm, employmentType: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Experience (e.g. Fresher)"
                    value={careerForm.experience}
                    onChange={(e) => setCareerForm({ ...careerForm, experience: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Stipend / Salary (optional)"
                    value={careerForm.stipendOrSalary}
                    onChange={(e) => setCareerForm({ ...careerForm, stipendOrSalary: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <textarea
                  required
                  rows={2}
                  placeholder="Role Description & Responsibilities"
                  value={careerForm.description}
                  onChange={(e) => setCareerForm({ ...careerForm, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />

                <textarea
                  rows={2}
                  placeholder="Requirements (comma or line separated)"
                  value={careerForm.requirements}
                  onChange={(e) => setCareerForm({ ...careerForm, requirements: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={careerForm.isActive}
                    onChange={(e) => setCareerForm({ ...careerForm, isActive: e.target.checked })}
                  />
                  Active (Visible on /careers)
                </label>

                <button type="submit" className="w-full rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white">
                  {editingCareerId ? "Update Career Post" : "Publish Career Post"}
                </button>
              </form>

              <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-3">
                <h2 className="font-heading text-base font-bold">
                  Posted Jobs &amp; Internships ({data.careerOpenings?.length || 0})
                </h2>
                <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                  {(data.careerOpenings || []).length === 0 ? (
                    <p className="text-xs text-slate-500">No job or internship posts yet.</p>
                  ) : (
                    (data.careerOpenings || []).map((op) => (
                      <div key={op.id} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-xs space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                              op.openingType === "INTERNSHIP"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-blue-100 text-blue-700"
                            }`}>
                              {op.openingType}
                            </span>
                            <strong className="text-sm text-slate-900">{op.title}</strong>
                          </div>
                          <span className={op.isActive ? "text-emerald-600 font-semibold" : "text-slate-400 font-semibold"}>
                            {op.isActive ? "Active" : "Paused"} • {op._count.applications} applicants
                          </span>
                        </div>
                        <p className="text-slate-600">
                          {op.department} • {op.location} • {op.employmentType} • {op.experience}
                          {op.stipendOrSalary ? ` • ${op.stipendOrSalary}` : ""}
                        </p>
                        <div className="flex items-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCareerId(op.id);
                              setCareerForm({
                                openingType: op.openingType,
                                title: op.title,
                                department: op.department,
                                location: op.location,
                                employmentType: op.employmentType,
                                experience: op.experience,
                                stipendOrSalary: op.stipendOrSalary || "",
                                description: op.description,
                                requirements: op.requirements.join(", "),
                                isActive: Boolean(op.isActive),
                              });
                            }}
                            className="text-brand-600 hover:underline font-semibold"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              runAdminAction("DELETE_CAREER_OPENING", { id: op.id }, "Career post removed")
                            }
                            className="text-red-600 hover:underline font-semibold"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-3">
              <h2 className="font-heading text-lg font-bold">
                Applicant Submissions &amp; Resumes ({data.careerApplications?.length || 0})
              </h2>
              {(data.careerApplications || []).length === 0 ? (
                <p className="text-xs text-slate-500">No applications received yet.</p>
              ) : (
                <div className="space-y-3">
                  {(data.careerApplications || []).map((app) => (
                    <div key={app.id} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-xs space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <strong className="text-sm text-slate-900">{app.name}</strong>
                          <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                            [{app.opening.openingType}] {app.opening.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={app.status}
                            onChange={(e) =>
                              runAdminAction(
                                "UPDATE_CAREER_APPLICATION",
                                { id: app.id, status: e.target.value },
                                "Application status updated"
                              )
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold"
                          >
                            <option value="RECEIVED">RECEIVED</option>
                            <option value="SHORTLISTED">SHORTLISTED</option>
                            <option value="INTERVIEWING">INTERVIEWING</option>
                            <option value="HIRED">HIRED</option>
                            <option value="REJECTED">REJECTED</option>
                          </select>
                        </div>
                      </div>
                      <p className="text-slate-700">
                        Email: <strong>{app.email}</strong> • Phone: <strong>{app.phone}</strong> • City: {app.city || "—"}
                      </p>
                      <p className="text-slate-600">
                        Org/College: {app.collegeOrCompany || "—"} • Qualification: {app.qualification || "—"} • Exp: {app.experienceText || "—"}
                      </p>
                      {app.skills && <p className="text-slate-600">Skills: {app.skills}</p>}
                      {app.coverLetter && <p className="text-slate-600 italic">&ldquo;{app.coverLetter}&rdquo;</p>}
                      <div className="flex flex-wrap items-center gap-4 pt-1">
                        {app.resumeFileName && (
                          <a
                            href={`/api/careers/resume/${app.id}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3 py-1 font-semibold text-white hover:bg-brand-700"
                          >
                            Download Resume ({app.resumeFileName})
                          </a>
                        )}
                        {app.resumeUrl && !app.resumeUrl.startsWith("UPLOADED:") && (
                          <a
                            href={app.resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-brand-600 hover:underline font-semibold"
                          >
                            Open Resume Link ↗
                          </a>
                        )}
                        {app.portfolioUrl && (
                          <a
                            href={app.portfolioUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-brand-600 hover:underline font-semibold"
                          >
                            Portfolio / LinkedIn ↗
                          </a>
                        )}
                        <span className="text-slate-400 ml-auto">{formatDate(app.createdAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* METRICS, BLOG & TESTIMONIALS */}
        {tab === "content" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-4">
              <h2 className="font-heading text-lg font-bold">Site Resource Counters &amp; Config</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {data.metrics.map((m) => (
                  <div key={m.id} className="rounded-xl border border-slate-200 p-3 space-y-2 text-xs">
                    <p className="font-bold text-slate-700">{m.label}</p>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        defaultValue={m.value}
                        onBlur={(e) =>
                          runAdminAction("UPDATE_METRIC", {
                            key: m.key,
                            label: m.label,
                            value: Number(e.target.value),
                          }, `Updated ${m.key}`)
                        }
                        className="w-24 rounded-lg border border-slate-200 px-2 py-1"
                      />
                      <span className="text-slate-600 self-center">blur to save</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (editingBlogId) {
                      await runAdminAction("UPDATE_BLOG", { id: editingBlogId, ...blogForm }, "Blog post updated!");
                      setEditingBlogId(null);
                    } else {
                      await runAdminAction("CREATE_BLOG", blogForm, "Blog post published!");
                    }
                    setBlogForm({ title: "", category: "Career Advice", excerpt: "", content: "" });
                  }}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading text-base font-bold">
                      {editingBlogId ? "Edit Blog Article" : "Publish Blog Article"}
                    </h3>
                    {editingBlogId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBlogId(null);
                          setBlogForm({ title: "", category: "Career Advice", excerpt: "", content: "" });
                        }}
                        className="text-xs font-semibold text-slate-600 hover:underline"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                  <input
                    required
                    placeholder="Article Title"
                    value={blogForm.title}
                    onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Category (e.g. Placements, Career Advice)"
                    value={blogForm.category}
                    onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Excerpt"
                    value={blogForm.excerpt}
                    onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="Full Article Content"
                    value={blogForm.content}
                    onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white">
                    {editingBlogId ? "Update Post" : "Publish Post"}
                  </button>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft space-y-2">
                  <h4 className="font-heading text-sm font-bold">All Blog Articles ({data.blogs.length})</h4>
                  {data.blogs.map((b) => (
                    <div key={b.id} className="flex items-center justify-between gap-2 rounded-xl bg-[#F8FAFC] p-3 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{b.title}</p>
                        <p className="text-slate-500">{b.category}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBlogId(b.id);
                            setBlogForm({
                              title: b.title,
                              category: b.category,
                              excerpt: b.excerpt,
                              content: b.content,
                            });
                          }}
                          className="text-brand-600 hover:underline font-semibold"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => runAdminAction("DELETE_BLOG", { id: b.id }, "Blog deleted")}
                          className="text-red-600 hover:underline font-semibold"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (editingTestimonialId) {
                      await runAdminAction(
                        "UPDATE_TESTIMONIAL",
                        { id: editingTestimonialId, ...testimonialForm },
                        "Testimonial updated!"
                      );
                      setEditingTestimonialId(null);
                    } else {
                      await runAdminAction("CREATE_TESTIMONIAL", testimonialForm, "Testimonial added!");
                    }
                    setTestimonialForm({
                      name: "",
                      role: "Student",
                      collegeOrCompany: "",
                      quote: "",
                      isApproved: true,
                      isFeatured: true,
                    });
                  }}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading text-base font-bold">
                      {editingTestimonialId ? "Edit Student Testimonial" : "Add Student Testimonial"}
                    </h3>
                    {editingTestimonialId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTestimonialId(null);
                          setTestimonialForm({
                            name: "",
                            role: "Student",
                            collegeOrCompany: "",
                            quote: "",
                            isApproved: true,
                            isFeatured: true,
                          });
                        }}
                        className="text-xs font-semibold text-slate-600 hover:underline"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      placeholder="Student Name"
                      value={testimonialForm.name}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, name: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                    <input
                      required
                      placeholder="Role (e.g. Web Dev Intern)"
                      value={testimonialForm.role}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, role: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <input
                    required
                    placeholder="College / Company"
                    value={testimonialForm.collegeOrCompany}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, collegeOrCompany: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="Quote"
                    value={testimonialForm.quote}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, quote: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
                    <label className="inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={testimonialForm.isApproved}
                        onChange={(e) => setTestimonialForm({ ...testimonialForm, isApproved: e.target.checked })}
                      />
                      Approved
                    </label>
                    <label className="inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={testimonialForm.isFeatured}
                        onChange={(e) => setTestimonialForm({ ...testimonialForm, isFeatured: e.target.checked })}
                      />
                      Featured on Homepage
                    </label>
                  </div>
                  <button type="submit" className="rounded-xl bg-brand-700 border border-brand-600 px-4 py-2 text-xs font-semibold text-white">
                    {editingTestimonialId ? "Update Testimonial" : "Save Testimonial"}
                  </button>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft space-y-2">
                  <h4 className="font-heading text-sm font-bold">Testimonials ({data.testimonials.length})</h4>
                  {data.testimonials.length === 0 ? (
                    <p className="text-xs text-slate-500">No testimonials added yet.</p>
                  ) : (
                    data.testimonials.map((t) => (
                      <div key={t.id} className="flex items-center justify-between gap-2 rounded-xl bg-[#F8FAFC] p-3 text-xs">
                        <div className="min-w-0">
                          <p className="font-semibold truncate">{t.name} ({t.collegeOrCompany})</p>
                          <p className="text-slate-500 truncate">{t.quote}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTestimonialId(t.id);
                              setTestimonialForm({
                                name: t.name,
                                role: t.role,
                                collegeOrCompany: t.collegeOrCompany,
                                quote: t.quote,
                                isApproved: Boolean(t.isApproved),
                                isFeatured: Boolean(t.isFeatured),
                              });
                            }}
                            className="text-brand-600 hover:underline font-semibold"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              runAdminAction("DELETE_TESTIMONIAL", { id: t.id }, "Testimonial deleted")
                            }
                            className="text-red-600 hover:underline font-semibold"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* NOTIFICATION TEMPLATES */}
        {tab === "templates" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-heading text-sm font-bold text-slate-900">
                    SMTP Email Status:
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      data.smtpStatus?.configured
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {data.smtpStatus?.configured
                      ? `Connected (${data.smtpStatus.host}:${data.smtpStatus.port})`
                      : "Not Configured (Emails Logged Only)"}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM in Vercel Environment Variables and redeploy, then test below.
                </p>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAdminAction(
                    "TEST_SMTP_EMAIL",
                    { email: testEmailAddress },
                    `Test email sent to ${testEmailAddress}!`
                  );
                }}
                className="flex flex-wrap sm:flex-nowrap gap-2"
              >
                <input
                  type="email"
                  required
                  value={testEmailAddress}
                  onChange={(e) => setTestEmailAddress(e.target.value)}
                  placeholder="Recipient email for test"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs min-w-[220px]"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-brand-600 hover:bg-brand-700 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap"
                >
                  Send Test Email
                </button>
              </form>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              {data.templates.map((tpl) => (
                <div key={tpl.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft space-y-2 text-xs">
                  <div className="flex justify-between font-bold">
                    <span>{tpl.name}</span>
                    <span className="rounded bg-brand-500/15 px-2 py-0.5 text-brand-600">{tpl.channel}</span>
                  </div>
                  {tpl.subject && <p className="text-slate-700">Subject: {tpl.subject}</p>}
                  <textarea
                    rows={3}
                    defaultValue={tpl.body}
                    onBlur={(e) =>
                      runAdminAction("UPDATE_TEMPLATE", {
                        id: tpl.id,
                        subject: tpl.subject,
                        body: e.target.value,
                        isActive: tpl.isActive,
                      }, "Template saved!")
                    }
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                  />
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft space-y-3">
              <h2 className="font-heading text-base font-bold flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-brand-600" /> Recent Email &amp; WhatsApp Logs
              </h2>
              <div className="space-y-2 text-xs max-h-96 overflow-y-auto">
                {data.notificationLogs.map((log) => (
                  <div key={log.id} className="rounded-xl bg-[#F8FAFC] p-3 border border-slate-200">
                    <div className="flex justify-between font-bold">
                      <span>{log.channel} → {log.recipient}</span>
                      <span className="text-brand-600">{log.status}</span>
                    </div>
                    <p className="text-slate-600">{log.templateKey} • {formatDate(log.createdAt)}</p>
                  </div>
                ))}
              </div>
            </div>
            </div>
          </div>
        )}

        {/* SECURITY & PASSWORD */}
        {tab === "security" && (
          <div className="space-y-4">
            <ChangePasswordCard subtitle="Update your Admin / Super Admin login password. Changes take effect immediately for your next sign-in." />
          </div>
        )}
      </div>
    </div>
  );
}
