"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Title } from "@/data/catalog";
import { getTitle, isVideo } from "@/data/catalog";
import { useI18n } from "@/components/locale-provider";
import { fmt, lp } from "@/i18n";
import { getProgressMap, type ProgressEntry } from "@/lib/local";
import { formatTime } from "@/lib/format";

export function ContinueRow() {
  const { locale, dict } = useI18n();
  const [items, setItems] = useState<{ title: Title; entry: ProgressEntry }[]>([]);

  useEffect(() => {
    const map = getProgressMap();
    const next = Object.values(map)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((entry) => ({ entry, title: getTitle(entry.slug) }))
      .filter((x): x is { entry: ProgressEntry; title: Title } => Boolean(x.title))
      .slice(0, 10);
    setItems(next);
  }, []);

  if (!items.length) return null;

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">{dict.home.continue}</h2>
      <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
        {items.map(({ title, entry }) => {
          const video = isVideo(title);
          const label = video
            ? `${fmt(dict.title.episodeLabel, { n: entry.chapter })}${entry.position ? ` · ${formatTime(entry.position)}` : ""}`
            : fmt(dict.title.chapterLabel, { n: entry.chapter });
          return (
            <Link
              key={title.slug}
              href={lp(locale, video ? `/watch/${title.slug}/${entry.chapter}` : `/read/${title.slug}/${entry.chapter}`)}
              className="group w-[148px] shrink-0 snap-start md:w-[176px]"
            >
              <div className="relative aspect-[2/3] overflow-hidden rounded-card border border-border bg-surface">
                <img src={`/api/cover/${title.slug}`} alt={title.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]" />
              </div>
              <p className="mt-2 line-clamp-1 text-sm font-medium group-hover:text-accent-hover">{title.title}</p>
              <p className="mt-0.5 truncate text-xs text-muted">{label}</p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
