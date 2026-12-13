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
  Mail,
  RefreshCw,
  Shield,
  Tag,
  Users,
  Wallet,
} from "lucide-react";
import { formatDate, formatINR } from "@/lib/format";

type AdminTab =
  | "analytics"
  | "courses"
  | "students"
  | "orders"
  | "refunds"
  | "certificates"
  | "leads"
  | "content"
  | "templates";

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
    durationMonths: number;
    discountPrice: number;
    enrolledCount: number;
    category: { name: string };
    instructor: { name: string };
  }[];
  categories: { id: string; name: string; slug: string }[];
  instructors: { id: string; name: string; title: string }[];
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
    discountType: string;
    discountValue: number;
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
  blogs: { id: string; title: string; category: string; authorName: string; publishedAt: string }[];
  testimonials: { id: string; name: string; collegeOrCompany: string; quote: string; rating: number }[];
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
}

export default function AdminPanelPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("analytics");
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  // Forms
  const [courseForm, setCourseForm] = useState({
    title: "",
    shortDescription: "",
    categoryId: "",
    instructorId: "",
    level: "BEGINNER",
    durationMonths: "1",
    totalHours: "40",
    strikePrice: "2999",
    discountPrice: "999",
    isFeatured: true,
  });
  const [categoryName, setCategoryName] = useState("");
  const [instructorForm, setInstructorForm] = useState({ name: "", title: "", bio: "", expertise: "" });
  const [couponForm, setCouponForm] = useState({ code: "", discountType: "PERCENT", discountValue: "15", minOrderAmount: "499" });
  const [certForm, setCertForm] = useState({ studentName: "", email: "", courseTitle: "", durationText: "2 Months", grade: "A+", isDemo: false });
  const [blogForm, setBlogForm] = useState({ title: "", category: "Career Advice", excerpt: "", content: "" });
  const [testimonialForm, setTestimonialForm] = useState({ name: "", role: "Student", collegeOrCompany: "", quote: "" });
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
      <div className="min-h-[70vh] flex items-center justify-center text-sm text-slate-400">
        Loading Admin Control Center...
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100dvh-70px)] bg-[#0B0D11] py-6 sm:py-8">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-6">
        <div className="rounded-2xl bg-slate-900 text-white p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Shield className="h-7 w-7 text-brand-400" />
            <div>
              <h1 className="font-heading text-2xl font-bold">Admin Control Center</h1>
              <p className="text-xs text-slate-400">
                Manage courses, students, orders, refunds, certificates, leads, CMS, and templates.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold">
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
            { id: "content" as const, label: "Metrics, Blog & Testimonials", icon: FileText },
            { id: "templates" as const, label: "Email / WhatsApp Templates", icon: Mail },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                tab === t.id
                  ? "bg-brand-600 text-white"
                  : "border border-[#242936] bg-[#12151C] text-slate-300 hover:bg-[#1A1E29]"
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        {notice && (
          <div className="rounded-xl border border-brand-500/30 bg-brand-500/15 px-4 py-3 text-xs font-semibold text-brand-300">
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
              <div key={card.label} className="rounded-2xl border border-[#242936] bg-[#12151C] p-5 shadow-soft">
                <p className="text-xs text-slate-400">{card.label}</p>
                <p className="font-heading text-2xl font-extrabold text-slate-50 mt-1">{card.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* COURSES & INSTRUCTORS */}
        {tab === "courses" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAdminAction("CREATE_COURSE", courseForm, "Course created!");
                }}
                className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-3"
              >
                <h2 className="font-heading text-base font-bold">Add New Course / Internship</h2>
                <input
                  required
                  placeholder="Course Title"
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  className="w-full rounded-xl border border-[#242936] px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Short Description"
                  value={courseForm.shortDescription}
                  onChange={(e) => setCourseForm({ ...courseForm, shortDescription: e.target.value })}
                  className="w-full rounded-xl border border-[#242936] px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={courseForm.categoryId}
                    onChange={(e) => setCourseForm({ ...courseForm, categoryId: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3 py-2 text-sm bg-[#12151C]"
                  >
                    {data.categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  <select
                    value={courseForm.instructorId}
                    onChange={(e) => setCourseForm({ ...courseForm, instructorId: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3 py-2 text-sm bg-[#12151C]"
                  >
                    {data.instructors.map((i) => (
                      <option key={i.id} value={i.id}>{i.name}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder="Duration (Months)"
                    value={courseForm.durationMonths}
                    onChange={(e) => setCourseForm({ ...courseForm, durationMonths: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Discount Price (INR)"
                    value={courseForm.discountPrice}
                    onChange={(e) => setCourseForm({ ...courseForm, discountPrice: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3 py-2 text-sm"
                  />
                </div>
                <button type="submit" className="rounded-xl bg-brand-600 px-5 py-2 text-xs font-semibold text-white">
                  Create Course
                </button>
              </form>

              <div className="space-y-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runAdminAction("CREATE_CATEGORY", { name: categoryName }, "Category added!");
                    setCategoryName("");
                  }}
                  className="rounded-2xl border border-[#242936] bg-[#12151C] p-5 shadow-soft flex gap-2"
                >
                  <input
                    required
                    placeholder="New Category Name"
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    className="flex-1 rounded-xl border border-[#242936] px-3 py-2 text-sm"
                  />
                  <button type="submit" className="rounded-xl bg-[#1E2432] border border-[#2F374A] px-4 py-2 text-xs font-semibold text-white">
                    Add Category
                  </button>
                </form>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runAdminAction("CREATE_INSTRUCTOR", instructorForm, "Instructor added!");
                    setInstructorForm({ name: "", title: "", bio: "", expertise: "" });
                  }}
                  className="rounded-2xl border border-[#242936] bg-[#12151C] p-5 shadow-soft space-y-2.5"
                >
                  <h3 className="font-heading text-sm font-bold">Add Instructor</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      placeholder="Name"
                      value={instructorForm.name}
                      onChange={(e) => setInstructorForm({ ...instructorForm, name: e.target.value })}
                      className="rounded-xl border border-[#242936] px-3 py-2 text-xs"
                    />
                    <input
                      required
                      placeholder="Title"
                      value={instructorForm.title}
                      onChange={(e) => setInstructorForm({ ...instructorForm, title: e.target.value })}
                      className="rounded-xl border border-[#242936] px-3 py-2 text-xs"
                    />
                  </div>
                  <input
                    required
                    placeholder="Bio"
                    value={instructorForm.bio}
                    onChange={(e) => setInstructorForm({ ...instructorForm, bio: e.target.value })}
                    className="w-full rounded-xl border border-[#242936] px-3 py-2 text-xs"
                  />
                  <button type="submit" className="rounded-xl bg-[#1E2432] border border-[#2F374A] px-4 py-2 text-xs font-semibold text-white">
                    Add Instructor
                  </button>
                </form>
              </div>
            </div>

            <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-5 shadow-soft overflow-x-auto">
              <h3 className="font-heading text-base font-bold mb-3">All Courses ({data.courses.length})</h3>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#242936] text-slate-400">
                  <tr>
                    <th className="py-2">Title</th>
                    <th className="py-2">Category</th>
                    <th className="py-2">Duration</th>
                    <th className="py-2">Price</th>
                    <th className="py-2">Enrolled</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E2330]">
                  {data.courses.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2.5 font-semibold">{c.title}</td>
                      <td className="py-2.5">{c.category.name}</td>
                      <td className="py-2.5">{c.durationMonths}m</td>
                      <td className="py-2.5">{formatINR(c.discountPrice)}</td>
                      <td className="py-2.5">{c.enrolledCount}</td>
                      <td className="py-2.5">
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
          </div>
        )}

        {/* STUDENTS & ROLES */}
        {tab === "students" && (
          <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft overflow-x-auto">
            <h2 className="font-heading text-lg font-bold mb-4">Users &amp; Role Management</h2>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#242936] text-slate-400">
                <tr>
                  <th className="py-2">Name</th>
                  <th className="py-2">Email</th>
                  <th className="py-2">College</th>
                  <th className="py-2">Enrollments</th>
                  <th className="py-2">Wallet</th>
                  <th className="py-2">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2330]">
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
                        className="rounded-lg border border-[#242936] px-2 py-1 text-xs bg-[#12151C]"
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
                onSubmit={(e) => {
                  e.preventDefault();
                  runAdminAction("CREATE_COUPON", couponForm, "Coupon created!");
                }}
                className="lg:col-span-5 rounded-2xl border border-[#242936] bg-[#12151C] p-5 shadow-soft space-y-3"
              >
                <h2 className="font-heading text-base font-bold">Create Coupon</h2>
                <input
                  required
                  placeholder="Code (e.g. FEST25)"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })}
                  className="w-full rounded-xl border border-[#242936] px-3 py-2 text-sm uppercase"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={couponForm.discountType}
                    onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3 py-2 text-sm bg-[#12151C]"
                  >
                    <option value="PERCENT">Percent (%)</option>
                    <option value="FIXED">Fixed (INR)</option>
                  </select>
                  <input
                    type="number"
                    required
                    value={couponForm.discountValue}
                    onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })}
                    className="rounded-xl border border-[#242936] px-3 py-2 text-sm"
                  />
                </div>
                <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white">
                  Save Coupon
                </button>
              </form>

              <div className="lg:col-span-7 rounded-2xl border border-[#242936] bg-[#12151C] p-5 shadow-soft space-y-2">
                <h2 className="font-heading text-base font-bold">Active Coupons</h2>
                {data.coupons.map((cp) => (
                  <div key={cp.id} className="flex items-center justify-between rounded-xl bg-[#0B0D11] p-3 text-xs">
                    <div>
                      <strong className="font-mono">{cp.code}</strong> ({cp.discountType} {cp.discountValue}) • Used: {cp.usedCount}
                    </div>
                    <button
                      type="button"
                      onClick={() => runAdminAction("TOGGLE_COUPON", { id: cp.id, isActive: !cp.isActive })}
                      className={`rounded-lg px-3 py-1 font-semibold ${cp.isActive ? "bg-emerald-100 text-emerald-400" : "bg-slate-200 text-slate-400"}`}
                    >
                      {cp.isActive ? "Active" : "Paused"}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft overflow-x-auto">
              <h2 className="font-heading text-lg font-bold mb-3">Recent Orders</h2>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#242936] text-slate-400">
                  <tr>
                    <th className="py-2">Order</th>
                    <th className="py-2">Student</th>
                    <th className="py-2">Amount</th>
                    <th className="py-2">Gateway</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E2330]">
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
            <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-3">
              <h2 className="font-heading text-lg font-bold">Refund Requests</h2>
              {data.refunds.map((r) => (
                <div key={r.id} className="rounded-xl border border-[#242936] p-4 text-xs space-y-2">
                  <div className="flex justify-between font-bold">
                    <span>{r.orderNumber} • {formatINR(r.amount)}</span>
                    <span className="text-brand-400">{r.status}</span>
                  </div>
                  <p className="text-slate-400">{r.email} ({r.refundMethod}) — {r.reason}</p>
                  <div className="flex gap-2">
                    {["APPROVED", "PROCESSED", "REJECTED"].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => runAdminAction("UPDATE_REFUND", { id: r.id, status: st }, `Refund ${st}`)}
                        className="rounded-lg border border-[#242936] px-2.5 py-1 font-semibold hover:bg-[#1A1E29]"
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-3">
              <h2 className="font-heading text-lg font-bold">Referral Payouts</h2>
              {data.payouts.map((p) => (
                <div key={p.id} className="rounded-xl border border-[#242936] p-4 text-xs space-y-2">
                  <div className="flex justify-between font-bold">
                    <span>{p.user.name} • {formatINR(p.amount)}</span>
                    <span className="text-brand-400">{p.status}</span>
                  </div>
                  <p className="text-slate-400">{p.payoutMethod} {p.upiId || ""}</p>
                  <div className="flex gap-2">
                    {["APPROVED", "PAID", "REJECTED"].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => runAdminAction("UPDATE_PAYOUT", { id: p.id, status: st }, `Payout ${st}`)}
                        className="rounded-lg border border-[#242936] px-2.5 py-1 font-semibold hover:bg-[#1A1E29]"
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
              className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-3"
            >
              <h2 className="font-heading text-lg font-bold">Issue New Verified Certificate</h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  required
                  placeholder="Student Name"
                  value={certForm.studentName}
                  onChange={(e) => setCertForm({ ...certForm, studentName: e.target.value })}
                  className="rounded-xl border border-[#242936] px-3 py-2 text-sm"
                />
                <input
                  placeholder="Student Email (optional)"
                  value={certForm.email}
                  onChange={(e) => setCertForm({ ...certForm, email: e.target.value })}
                  className="rounded-xl border border-[#242936] px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Course / Internship Title"
                  value={certForm.courseTitle}
                  onChange={(e) => setCertForm({ ...certForm, courseTitle: e.target.value })}
                  className="rounded-xl border border-[#242936] px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Duration e.g. 2 Months"
                  value={certForm.durationText}
                  onChange={(e) => setCertForm({ ...certForm, durationText: e.target.value })}
                  className="rounded-xl border border-[#242936] px-3 py-2 text-sm"
                />
              </div>
              <button type="submit" className="rounded-xl bg-brand-600 px-5 py-2 text-xs font-semibold text-white">
                Generate &amp; Issue Certificate PDF
              </button>
            </form>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-3">
                <h3 className="font-heading text-base font-bold">Issued Certificates</h3>
                {data.certificates.map((c) => (
                  <div key={c.id} className="rounded-xl bg-[#0B0D11] p-3 text-xs flex justify-between items-center gap-2">
                    <div>
                      <p className="font-mono font-bold text-brand-400">{c.certificateCode}</p>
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

              <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-3">
                <h3 className="font-heading text-base font-bold">Sequential Task Submissions</h3>
                {(data.taskSubmissions || []).length === 0 ? (
                  <p className="text-xs text-slate-400">No sequential task submissions yet.</p>
                ) : (
                  (data.taskSubmissions || []).map((ts) => (
                    <div key={ts.id} className="rounded-xl bg-[#0B0D11] p-3 text-xs space-y-2">
                      <div className="flex justify-between font-bold gap-2">
                        <span>
                          Task {ts.task.taskNumber} ({ts.subtaskCode}) — {ts.user.name}
                        </span>
                        <span className="text-brand-400">
                          {ts.status} ({ts.marksAwarded}/{ts.maxMarks})
                        </span>
                      </div>
                      <p className="text-slate-400">{ts.course.title}</p>
                      <a
                        href={ts.submissionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-400 underline block truncate"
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
                          className="rounded-lg border border-[#242936] px-2.5 py-1 font-semibold text-slate-300"
                        >
                          Request Revision
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-3">
                <h3 className="font-heading text-base font-bold">Project Submissions</h3>
                {data.submissions.map((s) => (
                  <div key={s.id} className="rounded-xl bg-[#0B0D11] p-3 text-xs space-y-2">
                    <div className="flex justify-between font-bold">
                      <span>{s.title} ({s.user.name})</span>
                      <span className="text-brand-400">{s.status}</span>
                    </div>
                    <p className="text-slate-400">{s.course.title}</p>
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
              className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-4"
            >
              <div>
                <h3 className="font-heading text-lg font-bold">Internship Tasks &amp; Video Walkthrough Editor</h3>
                <p className="text-xs text-slate-400">
                  Select any internship task to attach or update its MP4 / YouTube walkthrough video and instructions.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <select
                  value={selectedTaskId}
                  onChange={(e) => handleSelectTask(e.target.value)}
                  className="rounded-xl border border-[#242936] bg-[#0B0D11] px-3 py-2 text-sm text-white"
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
                  className="rounded-xl border border-[#242936] bg-[#0B0D11] px-3 py-2 text-sm text-white"
                />
                <input
                  placeholder="Video Title (e.g. Architecture & Setup Walkthrough)"
                  value={taskVideoForm.videoTitle}
                  onChange={(e) => setTaskVideoForm({ ...taskVideoForm, videoTitle: e.target.value })}
                  className="rounded-xl border border-[#242936] bg-[#0B0D11] px-3 py-2 text-sm text-white"
                />
                <input
                  placeholder="Video URL (MP4 or YouTube URL)"
                  value={taskVideoForm.videoUrl}
                  onChange={(e) => setTaskVideoForm({ ...taskVideoForm, videoUrl: e.target.value })}
                  className="rounded-xl border border-[#242936] bg-[#0B0D11] px-3 py-2 text-sm text-white"
                />
              </div>
              <textarea
                rows={2}
                required
                placeholder="Task Description / Implementation Instructions"
                value={taskVideoForm.description}
                onChange={(e) => setTaskVideoForm({ ...taskVideoForm, description: e.target.value })}
                className="w-full rounded-xl border border-[#242936] bg-[#0B0D11] px-3 py-2 text-sm text-white"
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
            <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-3">
              <h2 className="font-heading text-lg font-bold">Free Kit &amp; Contact Leads</h2>
              {data.leads.map((l) => (
                <div key={l.id} className="rounded-xl bg-[#0B0D11] p-3 text-xs">
                  <div className="flex justify-between font-bold">
                    <span>{l.name} ({l.type})</span>
                    <span className="text-slate-400">{formatDate(l.createdAt)}</span>
                  </div>
                  <p className="text-slate-400">{l.email} • {l.phone || "No phone"} • {l.interest || ""}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-3">
              <h2 className="font-heading text-lg font-bold">Placement, Hackathon &amp; Meetings</h2>
              {data.registrations.map((r) => (
                <div key={r.id} className="rounded-xl bg-[#0B0D11] p-3 text-xs space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>{r.name} ({r.type})</span>
                    <span className="text-brand-400">{r.status}</span>
                  </div>
                  <p className="text-slate-400">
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

        {/* METRICS, BLOG & TESTIMONIALS */}
        {tab === "content" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-4">
              <h2 className="font-heading text-lg font-bold">Site Resource Counters &amp; Config</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {data.metrics.map((m) => (
                  <div key={m.id} className="rounded-xl border border-[#242936] p-3 space-y-2 text-xs">
                    <p className="font-bold text-slate-200">{m.label}</p>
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
                        className="w-24 rounded-lg border border-[#242936] px-2 py-1"
                      />
                      <span className="text-slate-400 self-center">blur to save</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAdminAction("CREATE_BLOG", blogForm, "Blog post published!");
                  setBlogForm({ title: "", category: "Career Advice", excerpt: "", content: "" });
                }}
                className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-3"
              >
                <h3 className="font-heading text-base font-bold">Publish Blog Article</h3>
                <input
                  required
                  placeholder="Article Title"
                  value={blogForm.title}
                  onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                  className="w-full rounded-xl border border-[#242936] px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Excerpt"
                  value={blogForm.excerpt}
                  onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                  className="w-full rounded-xl border border-[#242936] px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Full Article Content"
                  value={blogForm.content}
                  onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                  className="w-full rounded-xl border border-[#242936] px-3 py-2 text-sm"
                />
                <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white">
                  Publish Post
                </button>
              </form>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAdminAction("CREATE_TESTIMONIAL", testimonialForm, "Testimonial added!");
                  setTestimonialForm({ name: "", role: "Student", collegeOrCompany: "", quote: "" });
                }}
                className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-3"
              >
                <h3 className="font-heading text-base font-bold">Add Student Testimonial</h3>
                <input
                  required
                  placeholder="Student Name"
                  value={testimonialForm.name}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, name: e.target.value })}
                  className="w-full rounded-xl border border-[#242936] px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="College / Company"
                  value={testimonialForm.collegeOrCompany}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, collegeOrCompany: e.target.value })}
                  className="w-full rounded-xl border border-[#242936] px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Quote"
                  value={testimonialForm.quote}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, quote: e.target.value })}
                  className="w-full rounded-xl border border-[#242936] px-3 py-2 text-sm"
                />
                <button type="submit" className="rounded-xl bg-[#1E2432] border border-[#2F374A] px-4 py-2 text-xs font-semibold text-white">
                  Save Testimonial
                </button>
              </form>
            </div>
          </div>
        )}

        {/* NOTIFICATION TEMPLATES */}
        {tab === "templates" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              {data.templates.map((tpl) => (
                <div key={tpl.id} className="rounded-2xl border border-[#242936] bg-[#12151C] p-5 shadow-soft space-y-2 text-xs">
                  <div className="flex justify-between font-bold">
                    <span>{tpl.name}</span>
                    <span className="rounded bg-brand-500/15 px-2 py-0.5 text-brand-400">{tpl.channel}</span>
                  </div>
                  {tpl.subject && <p className="text-slate-300">Subject: {tpl.subject}</p>}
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
                    className="w-full rounded-xl border border-[#242936] p-2.5 text-xs"
                  />
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-5 shadow-soft space-y-3">
              <h2 className="font-heading text-base font-bold flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-brand-600" /> Recent Email &amp; WhatsApp Logs
              </h2>
              <div className="space-y-2 text-xs max-h-96 overflow-y-auto">
                {data.notificationLogs.map((log) => (
                  <div key={log.id} className="rounded-xl bg-[#0B0D11] p-3 border border-[#1E2330]">
                    <div className="flex justify-between font-bold">
                      <span>{log.channel} → {log.recipient}</span>
                      <span className="text-brand-400">{log.status}</span>
                    </div>
                    <p className="text-slate-400">{log.templateKey} • {formatDate(log.createdAt)}</p>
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
              className="rounded-2xl border border-[#242936] bg-[#12151C] p-6 shadow-soft space-y-4"
            >
              <div>
                <h3 className="font-heading text-lg font-bold">Internship Tasks &amp; Video Walkthrough Editor</h3>
                <p className="text-xs text-slate-400">
                  Select any internship task to attach or update its MP4 / YouTube walkthrough video and instructions.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <select
                  value={selectedTaskId}
                  onChange={(e) => handleSelectTask(e.target.value)}
                  className="rounded-xl border border-[#242936] bg-[#0B0D11] px-3 py-2 text-sm text-white"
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
                  className="rounded-xl border border-[#242936] bg-[#0B0D11] px-3 py-2 text-sm text-white"
                />
                <input
                  placeholder="Video Title (e.g. Architecture & Setup Walkthrough)"
                  value={taskVideoForm.videoTitle}
                  onChange={(e) => setTaskVideoForm({ ...taskVideoForm, videoTitle: e.target.value })}
                  className="rounded-xl border border-[#242936] bg-[#0B0D11] px-3 py-2 text-sm text-white"
                />
                <input
                  placeholder="Video URL (MP4 or YouTube URL)"
                  value={taskVideoForm.videoUrl}
                  onChange={(e) => setTaskVideoForm({ ...taskVideoForm, videoUrl: e.target.value })}
                  className="rounded-xl border border-[#242936] bg-[#0B0D11] px-3 py-2 text-sm text-white"
                />
              </div>
              <textarea
                rows={2}
                required
                placeholder="Task Description / Implementation Instructions"
                value={taskVideoForm.description}
                onChange={(e) => setTaskVideoForm({ ...taskVideoForm, description: e.target.value })}
                className="w-full rounded-xl border border-[#242936] bg-[#0B0D11] px-3 py-2 text-sm text-white"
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
      </div>
    </div>
  );
}
