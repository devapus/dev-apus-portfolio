import { NextResponse } from "next/server";
import { getExperiencePage } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * GET /api/experience?limit=3&cursor=<opaque>&year=all|2026|2025|2024|earlier
 * Recent-first, server-paginated: the homepage loads one batch at a time,
 * so hundreds of experience entries never load at once.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const limitRaw = Number(url.searchParams.get("limit") || "3");
  const year = url.searchParams.get("year") || "all";
  if (!["all", "earlier"].includes(year) && !/^\d{4}$/.test(year)) {
    return NextResponse.json({ error: "year must be all, earlier, or YYYY" }, { status: 400 });
  }
  const page = await getExperiencePage({
    limit: Number.isFinite(limitRaw) ? limitRaw : 3,
    cursor: url.searchParams.get("cursor"),
    year,
  });
  return NextResponse.json(page, {
    headers: { "Cache-Control": "no-store" },
  });
}
