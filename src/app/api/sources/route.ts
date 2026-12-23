import { NextResponse } from "next/server";
import { getServers } from "@/lib/sources/registry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ servers: getServers() }, { headers: { "Cache-Control": "public, s-maxage=600" } });
}
