import { NextResponse } from "next/server";
import { aggregateLatest } from "@/lib/sources/aggregator";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const kind = url.searchParams.get("kind") === "comic" ? "comic" : "video";
  const page = Math.max(1, Number(url.searchParams.get("page") ?? "1") || 1);
  const items = await aggregateLatest(kind, page);
  return NextResponse.json({ items }, { headers: { "Cache-Control": "public, s-maxage=180, stale-while-revalidate=600" } });
}
