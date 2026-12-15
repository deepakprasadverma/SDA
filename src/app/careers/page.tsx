import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { SITE_CONFIG } from "@/config/site";
import { absoluteUrl, buildBreadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { CareersPortal } from "@/components/CareersPortal";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Careers, Job Openings & Internships",
  description: `Explore live job openings and internal internship roles at ${SITE_CONFIG.name} in Hazaribagh, Jharkhand and remote. Apply online with your resume and full profile.`,
  alternates: { canonical: absoluteUrl("/careers") },
};

export default async function CareersPage() {
  let openings: {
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
  }[] = [];

  try {
    openings = await prisma.careerOpening.findMany({
      where: { isActive: true },
      orderBy: [{ createdAt: "desc" }],
      select: {
        id: true,
        openingType: true,
        title: true,
        department: true,
        location: true,
        employmentType: true,
        experience: true,
        stipendOrSalary: true,
        description: true,
        requirements: true,
      },
    });
  } catch {
    openings = [];
  }

  return (
    <div className="py-12 sm:py-16 bg-[#F8FAFC]">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Careers", path: "/careers" },
        ])}
      />
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <div className="max-w-3xl space-y-2">
          <span className="inline-block rounded-full bg-blue-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            Careers &amp; Hiring
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
            Jobs &amp; Internship Openings at {SITE_CONFIG.name}
          </h1>
          <p className="text-sm sm:text-base text-[#475569]">
            Browse open full-time, part-time, and internship positions. Select a role and submit your
            resume along with your academic and technical details.
          </p>
        </div>

        <CareersPortal openings={openings} />
      </div>
    </div>
  );
}
