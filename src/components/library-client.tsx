"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { getTitle, isVideo, type Title } from "@/data/catalog";
import { useI18n } from "@/components/locale-provider";
import { fmt, lp } from "@/i18n";
import { TitleCard } from "@/components/title-card";
import { clearProgress, getBookmarks, getProgressMap, removeProgress, toggleBookmark, type ProgressEntry } from "@/lib/local";
import { formatTime } from "@/lib/format";

export function LibraryClient() {
  const { locale, dict } = useI18n();
  const [bookmarks, setBookmarks] = useState<Title[]>([]);
  const [progress, setProgress] = useState<{ title: Title; entry: ProgressEntry }[]>([]);

  function refresh() {
    const b = getBookmarks().map(getTitle).filter((t): t is Title => Boolean(t));
    setBookmarks(b);
    const p = Object.values(getProgressMap())
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((entry) => ({ entry, title: getTitle(entry.slug) }))
      .filter((x): x is { entry: ProgressEntry; title: Title } => Boolean(x.title));
    setProgress(p);
  }

  useEffect(() => {
    refresh();
  }, []);

  return (
    <div className="space-y-10">
      <h1 className="text-2xl font-bold tracking-tight">{dict.library.title}</h1>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{dict.library.continue}</h2>
          {progress.length > 0 && (
            <button
              onClick={() => {
                clearProgress();
                refresh();
              }}
              className="text-xs text-muted hover:text-danger"
            >
              {dict.library.clear}
            </button>
          )}
        </div>
        {progress.length === 0 ? (
          <p className="card p-6 text-sm text-muted">{dict.library.empty}</p>
        ) : (
          <div className="divide-y divide-border rounded-card border border-border bg-surface">
            {progress.map(({ title, entry }) => {
              const video = isVideo(title);
              const href = video ? `/watch/${title.slug}/${entry.chapter}` : `/read/${title.slug}/${entry.chapter}`;
              const label = `${video ? fmt(dict.title.episodeLabel, { n: entry.chapter }) : fmt(dict.title.chapterLabel, { n: entry.chapter })}${
                entry.position ? ` · ${formatTime(entry.position)}` : ""
              }`;
              return (
                <div key={title.slug} className="flex items-center gap-3 px-3 py-2">
                  <img src={`/api/cover/${title.slug}`} alt="" className="h-16 w-11 rounded-md border border-border object-cover" />
                  <div className="min-w-0 flex-1">
                    <Link href={lp(locale, href)} className="block truncate text-sm font-medium hover:text-accent-hover">
                      {title.title}
                    </Link>
                    <p className="text-xs text-muted">{label}</p>
                  </div>
                  <Link href={lp(locale, href)} className="btn-secondary">
                    {dict.library.continue}
                  </Link>
                  <button
                    onClick={() => {
                      removeProgress(title.slug);
                      refresh();
                    }}
                    aria-label={dict.library.remove}
                    className="rounded-lg p-2 text-muted hover:text-danger"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">{dict.library.bookmarks}</h2>
        {bookmarks.length === 0 ? (
          <div className="card p-6">
            <p className="text-sm text-muted">{dict.library.empty}</p>
            <p className="mt-1 text-xs text-muted">{dict.library.emptyHint}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {bookmarks.map((t) => (
              <div key={t.slug} className="space-y-1">
                <TitleCard title={t} />
                <button
                  onClick={() => {
                    toggleBookmark(t.slug);
                    refresh();
                  }}
                  className="text-xs text-muted hover:text-danger"
                >
                  {dict.library.remove}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
