import { NextResponse } from "next/server";
import { getTitle, isVideo } from "@/data/catalog";
import { pageSvg } from "@/lib/art";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string; ch: string; page: string }> }) {
  const { slug, ch, page } = await params;
  const title = getTitle(slug);
  const c = Number(ch);
  const p = Number(page);
  if (!title || isVideo(title) || !Number.isInteger(c) || !Number.isInteger(p)) return new NextResponse("Not found", { status: 404 });
  if (c < 1 || c > (title.chapterCount ?? 0) || p < 1 || p > 18) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(pageSvg(slug, c, p), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
