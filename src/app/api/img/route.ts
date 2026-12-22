import { NextResponse } from "next/server";
import { safeFetch } from "@/lib/sources/safe-fetch";

export const runtime = "nodejs";

const ALLOWED = (process.env.IMAGE_HOSTS ?? "")
  .split(",")
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

function sniff(b: Buffer): string | null {
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8) return "image/jpeg";
  if (b.length > 6 && b.subarray(0, 3).toString() === "GIF") return "image/gif";
  if (b.length > 12 && b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return "image/webp";
  return null;
}

export async function GET(req: Request) {
  const raw = new URL(req.url).searchParams.get("u");
  if (!raw) return new NextResponse("Bad request", { status: 400 });
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || !ALLOWED.includes(url.hostname.toLowerCase())) return new NextResponse("Bad request", { status: 400 });
    const res = await safeFetch(url.toString(), { allowlist: ALLOWED, timeoutMs: 10000, bodyCapBytes: 8 * 1024 * 1024 });
    if (res.status !== 200) return new NextResponse("Upstream error", { status: 502 });
    const type = sniff(res.body);
    if (!type) return new NextResponse("Unsupported media", { status: 415 });
    return new NextResponse(new Uint8Array(res.body), {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=604800, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": "inline"
      }
    });
  } catch {
    return new NextResponse("Bad request", { status: 400 });
  }
}
