import { NextResponse } from "next/server";
import { getTitle } from "@/data/catalog";
import { backdropSvg } from "@/lib/art";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const title = getTitle(slug);
  if (!title) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(backdropSvg(title), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
