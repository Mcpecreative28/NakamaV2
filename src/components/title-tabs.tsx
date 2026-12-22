"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Star } from "lucide-react";
import type { ItemRef, Title } from "@/data/catalog";
import { useI18n } from "@/components/locale-provider";
import { fmt, lp } from "@/i18n";
import { formatDate } from "@/lib/format";
import { getGuest, getProgress } from "@/lib/local";
import { Chat } from "@/components/chat";

type Tab = "list" | "reviews" | "discussion" | "info";

interface LocalReview {
  id: string;
  author: string;
  score: number;
  body: string;
  spoiler: boolean;
  helpful: number;
  createdAt: number;
}

export function TitleTabs({ slug, title, items, video }: { slug: string; title: Title; items: ItemRef[]; video: boolean }) {
  const { locale, dict } = useI18n();
  const [tab, setTab] = useState<Tab>("list");
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(60);
  const [done, setDone] = useState<Record<number, boolean>>({});
  const [reviews, setReviews] = useState<LocalReview[]>([]);
  const [score, setScore] = useState(8);
  const [body, setBody] = useState("");
  const [spoiler, setSpoiler] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openSpoilers, setOpenSpoilers] = useState<Set<string>>(new Set());

  useEffect(() => {
    const p = getProgress(slug);
    if (p) setDone({ [p.chapter]: Boolean(p.completed || p.page) });
  }, [slug]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(`nakama:reviews:${slug}`);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) setReviews(parsed as LocalReview[]);
    } catch {}
  }, [slug]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => i.title.toLowerCase().includes(q) || String(i.number).includes(q));
  }, [items, query]);

  function submitReview() {
    const text = body.trim();
    if (text.length < 40) {
      setError(dict.title.reviewTooShort);
      return;
    }
    if (text.length > 4000) {
      setError(dict.title.reviewTooLong);
      return;
    }
    const guest = getGuest();
    const r: LocalReview = { id: crypto.randomUUID(), author: guest.name, score, body: text, spoiler, helpful: 0, createdAt: Date.now() };
    const next = [r, ...reviews];
    setReviews(next);
    try {
      window.localStorage.setItem(`nakama:reviews:${slug}`, JSON.stringify(next));
    } catch {}
    setBody("");
    setSpoiler(false);
    setError(null);
  }

  function markHelpful(id: string) {
    const next = reviews.map((r) => (r.id === id ? { ...r, helpful: r.helpful + 1 } : r));
    setReviews(next);
    try {
      window.localStorage.setItem(`nakama:reviews:${slug}`, JSON.stringify(next));
    } catch {}
  }

  function toggleSpoiler(id: string) {
    setOpenSpoilers((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "list", label: video ? dict.title.episodes : dict.title.chapters },
    { key: "reviews", label: dict.title.reviews },
    { key: "discussion", label: dict.title.discussion },
    { key: "info", label: dict.title.info }
  ];

  return (
    <div>
      <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-border">
        {tabs.map((x) => (
          <button
            key={x.key}
            role="tab"
            aria-selected={tab === x.key}
            onClick={() => setTab(x.key)}
            className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
              tab === x.key ? "border-accent text-primary" : "border-transparent text-muted hover:text-primary"
            }`}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div className="pt-4">
        {tab === "list" && (
          <div>
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisible(60);
              }}
              placeholder={dict.title.searchList}
              className="field mb-3 max-w-sm"
              aria-label={dict.title.searchList}
            />
            <div className="divide-y divide-border rounded-card border border-border bg-surface">
              {filtered.slice(0, visible).map((it) => (
                <Link
                  key={it.number}
                  href={lp(locale, video ? `/watch/${slug}/${it.number}` : `/read/${slug}/${it.number}`)}
                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-elevated"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="w-14 shrink-0 text-xs tabular-nums text-muted">{it.number}</span>
                    <span className="truncate text-sm">{it.title}</span>
                    {done[it.number] && <Check size={14} className="text-success" />}
                  </div>
                  <div className="flex shrink-0 items-center gap-3 text-xs text-muted">
                    <span>{video ? fmt(dict.title.duration, { n: Math.round((it.durationSec ?? 1440) / 60) }) : fmt(dict.title.pages, { n: it.pages ?? 18 })}</span>
                    <span className="hidden sm:inline">{formatDate(it.releasedAt, locale)}</span>
                  </div>
                </Link>
              ))}
            </div>
            {visible < filtered.length && (
              <button onClick={() => setVisible((v) => v + 60)} className="btn-secondary mt-3 w-full">
                {dict.common.loadMore}
              </button>
            )}
          </div>
        )}

        {tab === "reviews" && (
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-4">
              {reviews.length === 0 && <p className="text-sm text-muted">{dict.title.noReviews}</p>}
              {reviews.map((r) => (
                <article key={r.id} className="card p-4">
                  <header className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-semibold">{r.author}</span>
                    <span className="flex items-center gap-1 text-gold">
                      <Star size={13} className="fill-gold" />
                      <span className="tabular-nums">{r.score}</span>
                    </span>
                  </header>
                  {r.spoiler && !openSpoilers.has(r.id) ? (
                    <button onClick={() => toggleSpoiler(r.id)} className="mt-2 w-full rounded-lg bg-elevated px-3 py-4 text-xs text-muted">
                      {dict.title.spoiler}
                    </button>
                  ) : (
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-primary/90">{r.body}</p>
                  )}
                  <footer className="mt-3 flex items-center gap-3 text-xs text-muted">
                    <button onClick={() => markHelpful(r.id)} className="hover:text-primary">
                      {dict.title.helpful} · {r.helpful}
                    </button>
                    <span>{formatDate(new Date(r.createdAt).toISOString(), locale)}</span>
                  </footer>
                </article>
              ))}
            </div>

            <div className="card h-fit p-4">
              <h3 className="text-sm font-semibold">{dict.title.writeReview}</h3>
              <div className="mt-3 flex flex-wrap gap-1">
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    onClick={() => setScore(n)}
                    aria-pressed={score === n}
                    className={`h-8 w-8 rounded-md border text-xs tabular-nums ${
                      score === n ? "border-accent bg-accent/15 text-accent" : "border-border text-muted hover:text-primary"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={5} placeholder={dict.title.reviewBody} className="field mt-3 resize-y" maxLength={4000} />
              <label className="mt-2 flex items-center gap-2 text-xs text-muted">
                <input type="checkbox" checked={spoiler} onChange={(e) => setSpoiler(e.target.checked)} className="accent-[var(--color-accent)]" />
                {dict.title.spoiler}
              </label>
              {error && <p className="mt-2 text-xs text-danger">{error}</p>}
              <button onClick={submitReview} className="btn-primary mt-3 w-full">
                {dict.title.postReview}
              </button>
              <p className="mt-2 text-[11px] text-muted">{dict.title.localNote}</p>
            </div>
          </div>
        )}

        {tab === "discussion" && (
          <div className="h-[520px] overflow-hidden rounded-card border border-border bg-surface">
            <Chat room={`title-${slug}`} />
          </div>
        )}

        {tab === "info" && (
          <dl className="grid gap-3 rounded-card border border-border bg-surface p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted">{dict.title.status}</dt>
              <dd className="mt-1">{dict.status[title.status]}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">{dict.title.year}</dt>
              <dd className="mt-1">{title.year}</dd>
            </div>
            {title.studio && (
              <div>
                <dt className="text-xs text-muted">{dict.title.studio}</dt>
                <dd className="mt-1">{title.studio}</dd>
              </div>
            )}
            {title.author && (
              <div>
                <dt className="text-xs text-muted">{dict.title.author}</dt>
                <dd className="mt-1">{title.author}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs text-muted">{dict.title.source}</dt>
              <dd className="mt-1">{title.source}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">{dict.title.genres}</dt>
              <dd className="mt-1">{title.genres.join(", ")}</dd>
            </div>
            {title.altTitles.length > 0 && (
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted">{dict.title.altTitles}</dt>
                <dd className="mt-1">{title.altTitles.join(" · ")}</dd>
              </div>
            )}
            <div className="sm:col-span-2">
              <dt className="text-xs text-muted">{dict.title.synopsis}</dt>
              <dd className="mt-1 leading-relaxed text-primary/90">{title.synopsis}</dd>
            </div>
          </dl>
        )}
      </div>
    </div>
  );
}
