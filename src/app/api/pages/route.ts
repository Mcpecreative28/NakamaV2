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
  if (!adapter?.resolvePages || !id) return NextResponse.json({ pages: [] });
  try {
    const pages = await cached(`pages:${source}:${id}`, 10 * 60_000, () => adapter.resolvePages!(id));
    return NextResponse.json({ pages }, { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1800" } });
  } catch (e) {
    return NextResponse.json({ pages: [], error: e instanceof Error ? e.message : "gagal resolve halaman" }, { status: 502 });
  }
}
