import { NextResponse } from "next/server";
import { cached } from "@/lib/sources/cache";
import { getAdapter, getServerById } from "@/lib/sources/registry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const source = url.searchParams.get("source") ?? "";
  const id = url.searchParams.get("id") ?? "";
  const adapter = getAdapter(source);
  if (!adapter || !id) return NextResponse.json({ error: "source atau id tidak valid" }, { status: 400 });
  try {
    const detail = await cached(`title:${source}:${id}`, 5 * 60_000, () => adapter.getDetail(id));
    return NextResponse.json({ ...detail, sourceLabel: getServerById(source)?.label }, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900" } });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "gagal ambil detail" }, { status: 502 });
  }
}
