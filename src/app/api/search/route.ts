import { NextResponse } from "next/server";
import { aggregateSearch } from "@/lib/sources/aggregator";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  const kindParam = url.searchParams.get("kind");
  const kind = kindParam === "video" || kindParam === "comic" ? kindParam : undefined;
  if (!q) return NextResponse.json({ items: [] });
  const items = await aggregateSearch(q, kind);
  return NextResponse.json({ items }, { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300" } });
}
