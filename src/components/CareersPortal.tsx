"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  FileUp,
  GraduationCap,
  MapPin,
  Send,
  Sparkles,
} from "lucide-react";

export interface PublicCareerOpening {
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
}

export function CareersPortal({ openings }: { openings: PublicCareerOpening[] }) {
  const [filterType, setFilterType] = useState<"ALL" | "JOB" | "INTERNSHIP">("ALL");
  const [selectedOpeningId, setSelectedOpeningId] = useState<string>(openings[0]?.id || "");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    collegeOrCompany: "",
    qualification: "",
    experienceText: "Fresher / 0–1 Year",
    skills: "",
    portfolioUrl: "",
    resumeUrl: "",
    coverLetter: "",
  });
  const [resumeFileName, setResumeFileName] = useState<string>("");
  const [resumeFileData, setResumeFileData] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const filtered = useMemo(() => {
    if (filterType === "ALL") return openings;
    return openings.filter((o) => o.openingType.toUpperCase() === filterType);
  }, [openings, filterType]);

  const selectedOpening = openings.find((o) => o.id === selectedOpeningId) || null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) {
      setResumeFileName("");
      setResumeFileData("");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Resume file size must be 2 MB or less.");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setResumeFileName(file.name);
        setResumeFileData(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyClick = (openingId: string) => {
    setSelectedOpeningId(openingId);
    setSuccess(null);
    setError(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!selectedOpeningId) {
      setError("Please select an open job or internship role.");
      return;
    }
    if (!resumeFileData && !form.resumeUrl.trim()) {
      setError("Please upload your Resume (PDF/DOC) or enter a Resume Drive link.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/careers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          openingId: selectedOpeningId,
          ...form,
          resumeFileName: resumeFileName || undefined,
          resumeFileData: resumeFileData || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to submit application.");
      } else {
        setSuccess(
          `Application received for "${json.openingTitle}"! Reference ID: ${json.application.id}`
        );
        setForm({
          name: "",
          email: "",
          phone: "",
          city: "",
          collegeOrCompany: "",
          qualification: "",
          experienceText: "Fresher / 0–1 Year",
          skills: "",
          portfolioUrl: "",
          resumeUrl: "",
          coverLetter: "",
        });
        setResumeFileName("");
        setResumeFileData("");
      }
    } catch {
      setError("Network error while submitting application.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-12">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
          {[
            { id: "ALL" as const, label: `All Openings (${openings.length})` },
            {
              id: "JOB" as const,
              label: `Jobs (${openings.filter((o) => o.openingType === "JOB").length})`,
            },
            {
              id: "INTERNSHIP" as const,
              label: `Internships (${openings.filter((o) => o.openingType === "INTERNSHIP").length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                filterType === tab.id
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Openings Grid + Application Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 space-y-4">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-soft space-y-2">
              <p className="font-heading text-base font-bold text-slate-900">
                No {filterType === "ALL" ? "openings" : filterType.toLowerCase() + " posts"} right now
              </p>
              <p className="text-xs text-slate-600">
                New job and internship openings are posted by our team regularly. Check back soon or explore our training tracks.
              </p>
            </div>
          ) : (
            filtered.map((job) => {
              const isInternship = job.openingType === "INTERNSHIP";
              const isSelected = selectedOpeningId === job.id;
              return (
                <div
                  key={job.id}
                  className={`rounded-2xl border bg-white p-6 shadow-soft space-y-3 transition-all ${
                    isSelected ? "border-[#2563EB] ring-2 ring-blue-100" : "border-slate-200"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                        isInternship
                          ? "bg-emerald-50 text-[#10B981]"
                          : "bg-blue-50 text-[#2563EB]"
                      }`}
                    >
                      {isInternship ? (
                        <GraduationCap className="h-3.5 w-3.5" />
                      ) : (
                        <Briefcase className="h-3.5 w-3.5" />
                      )}
                      {isInternship ? "Internship Post" : "Job Post"}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{job.department}</span>
                  </div>

                  <h2 className="font-heading text-lg font-bold text-slate-900">{job.title}</h2>

                  <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
                      {job.location}
                    </span>
                    <span>• {job.employmentType}</span>
                    <span>• Exp: {job.experience}</span>
                    {job.stipendOrSalary && (
                      <span className="font-semibold text-[#10B981]">
                        • {job.stipendOrSalary}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">{job.description}</p>

                  {job.requirements.length > 0 && (
                    <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600">
                      {job.requirements.map((req) => (
                        <li key={req}>{req}</li>
                      ))}
                    </ul>
                  )}

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => handleApplyClick(job.id)}
                      className="rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white transition-colors"
                    >
                      {isSelected ? "Selected — Fill Form →" : "Apply Now"}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Full Applicant + Resume Form */}
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card space-y-4 lg:sticky lg:top-24"
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              <Sparkles className="h-3.5 w-3.5" /> Job &amp; Internship Application
            </span>
            <h2 className="font-heading text-xl font-bold text-slate-900">
              Apply with Full Details &amp; Resume
            </h2>
            {selectedOpening && (
              <p className="text-xs text-slate-600">
                Applying for:{" "}
                <strong className="text-slate-900">
                  {selectedOpening.title} ({selectedOpening.openingType})
                </strong>
              </p>
            )}
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Job / Internship Role *
            </label>
            <select
              required
              value={selectedOpeningId}
              onChange={(e) => setSelectedOpeningId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
            >
              <option value="">-- Choose an active role --</option>
              {openings.map((o) => (
                <option key={o.id} value={o.id}>
                  [{o.openingType}] {o.title} — {o.location}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <input
              required
              placeholder="Full Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              type="email"
              required
              placeholder="Email Address *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              placeholder="Phone / WhatsApp Number *"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              placeholder="City, State *"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              placeholder="College / Current Organization *"
              value={form.collegeOrCompany}
              onChange={(e) => setForm({ ...form, collegeOrCompany: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              placeholder="Qualification (e.g. B.Tech CSE 2026) *"
              value={form.qualification}
              onChange={(e) => setForm({ ...form, qualification: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <input
              required
              placeholder="Experience (e.g. Fresher / 2 Years) *"
              value={form.experienceText}
              onChange={(e) => setForm({ ...form, experienceText: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              type="url"
              placeholder="LinkedIn / Portfolio / GitHub URL"
              value={form.portfolioUrl}
              onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          <input
            required
            placeholder="Key Skills (e.g. React, Next.js, Python, SQL, Communication) *"
            value={form.skills}
            onChange={(e) => setForm({ ...form, skills: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />

          {/* Resume Upload OR Link */}
          <div className="rounded-2xl border border-dashed border-blue-300 bg-blue-50/50 p-4 space-y-2.5">
            <label className="block text-xs font-bold text-slate-900">
              Upload Resume (PDF / DOC / DOCX, max 2 MB) *
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50">
              <FileUp className="h-4 w-4" />
              <span>{resumeFileName || "Choose Resume File"}</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            <p className="text-[11px] text-slate-500 text-center">OR paste a Google Drive / PDF Resume link</p>
            <input
              type="url"
              placeholder="https://drive.google.com/... (Resume Link)"
              value={form.resumeUrl}
              onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs"
            />
          </div>

          <textarea
            rows={3}
            placeholder="Cover Letter / Tell us why you're a great fit for this role"
            value={form.coverLetter}
            onChange={(e) => setForm({ ...form, coverLetter: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />

          <button
            type="submit"
            disabled={loading || openings.length === 0}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-6 py-3 text-sm font-semibold text-white transition-colors disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {loading ? "Submitting Application..." : "Submit Application"}
          </button>
        </form>
      </div>
    </div>
  );
}
