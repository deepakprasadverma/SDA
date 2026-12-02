"use client";

import React, { useMemo, useState } from "react";
import { Filter, Search, SlidersHorizontal } from "lucide-react";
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
}: {
  courses: CourseCardData[];
  categories: CategoryItem[];
  heading: string;
  subheading: string;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [level, setLevel] = useState("all");
  const [duration, setDuration] = useState("all");
  const [maxPrice, setMaxPrice] = useState("all");
  const [sort, setSort] = useState("popular");
  const [page, setPage] = useState(1);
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
      if (maxPrice !== "all" && c.discountPrice > Number(maxPrice)) return false;
      return true;
    });

    if (sort === "price-asc") list.sort((a, b) => a.discountPrice - b.discountPrice);
    else if (sort === "price-desc") list.sort((a, b) => b.discountPrice - a.discountPrice);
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
    <div className="py-12 bg-[#0B0D11]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Program Catalog
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-50 mt-1">
            {heading}
          </h1>
          <p className="text-sm sm:text-base text-slate-400 mt-1">{subheading}</p>
        </div>

        {/* Filters */}
        <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-5 shadow-soft space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-4 relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search AI, MERN, VLSI, mentor..."
                className="w-full rounded-xl border border-[#242936] pl-10 pr-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Filter by category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-[#242936] px-3 py-2.5 text-sm bg-[#12151C]"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Filter by level"
                value={level}
                onChange={(e) => {
                  setLevel(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-[#242936] px-3 py-2.5 text-sm bg-[#12151C]"
              >
                <option value="all">All Levels</option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Filter by duration"
                value={duration}
                onChange={(e) => {
                  setDuration(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-[#242936] px-3 py-2.5 text-sm bg-[#12151C]"
              >
                <option value="all">Any Duration</option>
                <option value="1">1 Month</option>
                <option value="2">2 Months</option>
                <option value="3">3 Months</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Filter by price"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-[#242936] px-3 py-2.5 text-sm bg-[#12151C]"
              >
                <option value="all">Any Price</option>
                <option value="1200">Under ₹1,200</option>
                <option value="2000">Under ₹2,000</option>
                <option value="3000">Under ₹3,000</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1E2330] text-xs">
            <div className="flex items-center gap-2 text-slate-400">
              <Filter className="h-3.5 w-3.5 text-brand-600" />
              <span>
                Showing <strong className="text-slate-50">{filtered.length}</strong> programs
              </span>
              {(search || category !== "all" || level !== "all" || duration !== "all" || maxPrice !== "all") && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="ml-2 font-semibold text-brand-600 hover:underline"
                >
                  Reset Filters
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
              <select
                aria-label="Sort courses"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-lg border border-[#242936] px-2.5 py-1.5 text-xs bg-[#12151C]"
              >
                <option value="popular">Most Popular</option>
                <option value="rating">Highest Rated</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Grid */}
        {visible.length === 0 ? (
          <div className="rounded-2xl border border-[#242936] bg-[#12151C] p-12 text-center">
            <p className="font-heading text-lg font-bold text-slate-50">No matching courses found</p>
            <p className="text-sm text-slate-400 mt-1">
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visible.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-4">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-xl border border-[#242936] bg-[#12151C] px-3.5 py-2 text-xs font-semibold text-slate-300 disabled:opacity-40"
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
                    : "border border-[#242936] bg-[#12151C] text-slate-300 hover:bg-[#1A1E29]"
                }`}
              >
                {idx + 1}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-xl border border-[#242936] bg-[#12151C] px-3.5 py-2 text-xs font-semibold text-slate-300 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
