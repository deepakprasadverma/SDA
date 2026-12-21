"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Filter, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { CourseCard, CourseCardData } from "@/components/CourseCard";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
}

export function CatalogExplorer({
  courses,
  categories,
  heading,
  subheading,
  initialQuery = "",
}: {
  courses: CourseCardData[];
  categories: CategoryItem[];
  heading: string;
  subheading: string;
  initialQuery?: string;
}) {
  const [search, setSearch] = useState(initialQuery);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    const cat = params.get("cat");
    if (q) setSearch(q);
    if (cat) setCategory(cat);
  }, []);
  const [category, setCategory] = useState("all");
  const [level, setLevel] = useState("all");
  const [duration, setDuration] = useState("all");
  const [maxPrice, setMaxPrice] = useState("all");
  const [sort, setSort] = useState("popular");
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const pageSize = 12;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = courses.filter((c) => {
      if (q) {
        const hay = `${c.title} ${c.shortDescription} ${c.category.name} ${c.instructor.name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (category !== "all" && c.category.slug !== category) return false;
      if (level !== "all" && c.level !== level) return false;
      if (duration !== "all" && String(c.durationMonths) !== duration) return false;
      const sellingPrice = c.discountPrice > 0 ? c.discountPrice : c.strikePrice;
      if (maxPrice !== "all" && sellingPrice > Number(maxPrice)) return false;
      return true;
    });

    const getFee = (c: CourseCardData) => (c.discountPrice > 0 ? c.discountPrice : c.strikePrice);
    if (sort === "price-asc") list.sort((a, b) => getFee(a) - getFee(b));
    else if (sort === "price-desc") list.sort((a, b) => getFee(b) - getFee(a));
    else if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
    else list.sort((a, b) => b.enrolledCount - a.enrolledCount);

    return list;
  }, [courses, search, category, level, duration, maxPrice, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const resetFilters = () => {
    setSearch("");
    setCategory("all");
    setLevel("all");
    setDuration("all");
    setMaxPrice("all");
    setSort("popular");
    setPage(1);
  };

  return (
    <div className="py-8 sm:py-12 bg-[#F8FAFC]">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-10 space-y-6 sm:space-y-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Program Catalog
          </span>
          <h1 className="font-heading text-2xl sm:text-4xl font-bold text-slate-900 mt-1">
            {heading}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">{subheading}</p>
        </div>

        {/* Mobile Filter Toggle */}
        <div className="lg:hidden flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700"
          >
            <Filter className="h-4 w-4 text-brand-600" />
            {mobileFiltersOpen ? "Hide Filters" : "Filter & Search Courses"}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Sidebar Filters (Tutor LMS style in Matte Black) */}
          <aside
            className={`${
              mobileFiltersOpen ? "block" : "hidden"
            } lg:block lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft space-y-5 lg:sticky lg:top-24`}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <span className="inline-flex items-center gap-2 font-heading text-sm font-bold text-slate-900">
                <Filter className="h-4 w-4 text-brand-600" /> Filters
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
              >
                <RotateCcw className="h-3 w-3" /> Clear All Filters
              </button>
            </div>

            <div className="relative">
              <Search className="h-4 w-4 text-slate-600 absolute left-3 top-3" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search AI, MERN, VLSI..."
                className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">Duration</label>
              <div className="space-y-1.5 text-xs text-slate-700">
                {[
                  { value: "all", label: "All Durations" },
                  { value: "1", label: "1-Month Internship" },
                  { value: "2", label: "2-Month Internship" },
                  { value: "3", label: "3-Month Internship" },
                ].map((opt) => (
                  <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="duration"
                      checked={duration === opt.value}
                      onChange={() => {
                        setDuration(opt.value);
                        setPage(1);
                      }}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">Level</label>
              <select
                aria-label="Filter by level"
                value={level}
                onChange={(e) => {
                  setLevel(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              >
                <option value="all">All Levels</option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">Course Fee (INR)</label>
              <select
                aria-label="Filter by program fee"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              >
                <option value="all">Any Program Fee</option>
                <option value="500">₹500 &amp; Under</option>
                <option value="2500">Under ₹2,500</option>
                <option value="5000">Under ₹5,000</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">Category</label>
              <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 text-xs text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="category"
                    checked={category === "all"}
                    onChange={() => {
                      setCategory("all");
                      setPage(1);
                    }}
                  />
                  <span>All Categories</span>
                </label>
                {categories.map((cat) => (
                  <label key={cat.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="category"
                      checked={category === cat.slug}
                      onChange={() => {
                        setCategory(cat.slug);
                        setPage(1);
                      }}
                    />
                    <span>{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Main Grid */}
          <div className="lg:col-span-9 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-slate-600">
                Showing <strong className="text-slate-900">{filtered.length}</strong> programs
              </span>
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-slate-600" />
                <select
                  aria-label="Sort courses"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                >
                  <option value="popular">Most Popular</option>
                  <option value="rating">Highest Rated</option>
                  <option value="price-asc">Program Fee: Low to High</option>
                  <option value="price-desc">Program Fee: High to Low</option>
                </select>
              </div>
            </div>

            {visible.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                <p className="font-heading text-lg font-bold text-slate-900">
                  No matching courses found
                </p>
                <p className="text-sm text-slate-600 mt-1">
                  Try clearing some filters or searching a broader keyword.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Show All Programs
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {visible.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPage(idx + 1)}
                    className={`h-9 w-9 rounded-xl text-xs font-semibold ${
                      safePage === idx + 1
                        ? "bg-brand-600 text-white"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-brand-700"
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
