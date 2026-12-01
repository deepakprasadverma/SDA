import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [courses, categories, users] = await Promise.all([
      prisma.course.count(),
      prisma.category.count(),
      prisma.user.count(),
    ]);
    return NextResponse.json({
      ok: true,
      database: "connected",
      counts: { courses, categories, users },
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        database: "disconnected",
        error: err instanceof Error ? err.message : "Database connection failed",
      },
      { status: 500 }
    );
  }
}
