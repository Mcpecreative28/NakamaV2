import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";
import { chapterList, episodeList, getTitle, isVideo } from "@/data/catalog";
import { fmt, getDict, lp } from "@/i18n";
import { TitleActions } from "@/components/title-actions";
import { TitleTabs } from "@/components/title-tabs";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const title = getTitle(slug);
  return { title: title?.title ?? "Nakama" };
}

export default async function TitlePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const t = getDict(locale);
  const title = getTitle(slug);
  if (!title) notFound();
  const video = isVideo(title);
  const items = video ? episodeList(title) : chapterList(title);
  const startHref = lp(locale, video ? `/watch/${slug}/1` : `/read/${slug}/1`);

  return (
    <article className="pb-6">
      <div className="relative -mx-4 -mt-6 h-[260px] overflow-hidden md:-mx-6 md:h-[360px]">
        <img src={`/api/backdrop/${slug}`} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-base via-base/60 to-transparent" />
      </div>

      <div className="relative -mt-24 flex flex-col gap-5 md:-mt-32 md:flex-row md:items-end md:gap-8">
        <img src={`/api/cover/${slug}`} alt={title.title} className="aspect-[2/3] w-32 shrink-0 rounded-card border border-border object-cover shadow-xl md:w-48" />
        <div className="min-w-0 flex-1 md:pb-1">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wide">
            <span className="rounded-md bg-accent/20 px-2 py-0.5 text-accent">{t.type[title.type]}</span>
            <span className="rounded-md bg-surface px-2 py-0.5 text-muted">{t.status[title.status]}</span>
            <span className="rounded-md bg-surface px-2 py-0.5 text-muted">{title.source}</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight md:text-4xl">{title.title}</h1>
          {title.altTitles.length > 0 && <p className="mt-1 text-sm text-muted">{title.altTitles.join(" · ")}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted">
            <span className="flex items-center gap-1 text-primary">
              <Star size={15} className="fill-gold text-gold" />
              <span className="font-semibold tabular-nums">{title.ratingAvg.toFixed(1)}</span>
            </span>
            <span className="tabular-nums">{fmt(t.title.votes, { count: title.ratingCount.toLocaleString(locale === "en" ? "en-US" : "id-ID") })}</span>
            <span>{title.year}</span>
            <span>{title.genres.slice(0, 3).join(", ")}</span>
          </div>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">{title.synopsis}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Link href={startHref} className="btn-primary">
              {video ? t.title.watch : t.title.read}
            </Link>
            <TitleActions slug={slug} title={title.title} />
          </div>
        </div>
      </div>

      <div className="mt-8">
        <TitleTabs slug={slug} title={title} items={items} video={video} />
      </div>
    </article>
  );
}
