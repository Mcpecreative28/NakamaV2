import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Star } from "lucide-react";
import { getDict, lp } from "@/i18n";
import { getAdapter, getServerById } from "@/lib/sources/registry";
import { cached } from "@/lib/sources/cache";
import { ServerSwitcher } from "@/components/server-switcher";
import type { LiveTitleDetail } from "@/lib/sources/types";

export const dynamic = "force-dynamic";

export default async function LiveTitlePage({ searchParams }: { searchParams: Promise<{ source?: string; id?: string }> }) {
  const sp = await searchParams;
  const source = sp.source ?? "";
  const id = sp.id ?? "";
  const adapter = getAdapter(source);
  if (!adapter || !id) notFound();
  let detail: LiveTitleDetail;
  try {
    detail = await cached(`title:${source}:${id}`, 5 * 60_000, () => adapter.getDetail(id));
  } catch {
    notFound();
  }
  const server = getServerById(source);
  const isVideo = adapter.kind === "video";

  return (
    <div className="space-y-6">
      <Link href="/live" className="inline-flex items-center gap-1 text-sm text-muted hover:text-primary">
        <ChevronLeft size={16} />
        Live
      </Link>
      <div className="flex flex-col gap-5 md:flex-row">
        {detail.cover && <img src={detail.cover} alt={detail.title} className="aspect-[2/3] w-40 shrink-0 rounded-card border border-border object-cover md:w-48" />}
        <div className="min-w-0 flex-1">
          <span className="rounded-md bg-accent/20 px-2 py-0.5 text-[11px] font-semibold text-accent">{server?.label} · {adapter.name}</span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">{detail.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted">
            {detail.score && (
              <span className="flex items-center gap-1 text-primary">
                <Star size={14} className="fill-gold text-gold" />
                <span className="tabular-nums">{detail.score}</span>
              </span>
            )}
            {detail.year && <span>{detail.year}</span>}
            {detail.status && <span>{detail.status}</span>}
          </div>
          {detail.genres?.length ? <p className="mt-2 text-sm text-muted">{detail.genres.join(", ")}</p> : null}
          {detail.synopsis && <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">{detail.synopsis}</p>}
        </div>
      </div>

      <ServerSwitcher title={detail.title} kind={adapter.kind} currentSource={source} locale={localeFromPath()} />

      <section>
        <h2 className="mb-2 text-lg font-semibold">{isVideo ? "Episode" : "Chapter"}</h2>
        <div className="max-h-[520px] divide-y divide-border overflow-y-auto rounded-card border border-border bg-surface">
          {detail.episodes.map((ep) => (
            <Link
              key={ep.url}
              href={`/live/${isVideo ? "watch" : "read"}?source=${source}&series=${encodeURIComponent(id)}&ep=${encodeURIComponent(ep.url)}`}
              className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm hover:bg-elevated"
            >
              <span className="truncate">{ep.title}</span>
              <span className="shrink-0 text-xs text-muted">{ep.date ?? ""}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function localeFromPath(): string {
  return "id";
}
