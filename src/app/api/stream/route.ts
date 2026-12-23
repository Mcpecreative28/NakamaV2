import { NextResponse } from "next/server";
import { cached } from "@/lib/sources/cache";
import { getAdapter } from "@/lib/sources/registry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const source = url.searchParams.get("source") ?? "";
  const id = url.searchParams.get("id") ?? "";
  const adapter = getAdapter(source);
  if (!adapter?.resolveStream || !id) return NextResponse.json({ streams: [] });
  try {
    const streams = await cached(`stream:${source}:${id}`, 2 * 60_000, () => adapter.resolveStream!(id));
    return NextResponse.json({ streams }, { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300" } });
  } catch (e) {
    return NextResponse.json({ streams: [], error: e instanceof Error ? e.message : "gagal resolve stream" }, { status: 502 });
  }
}
