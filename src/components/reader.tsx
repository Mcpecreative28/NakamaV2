"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, List, Minus, Plus, Settings, X } from "lucide-react";
import type { ItemRef } from "@/data/catalog";
import { useI18n } from "@/components/locale-provider";
import { fmt, lp } from "@/i18n";
import { getProgress, saveProgress } from "@/lib/local";

type Mode = "webtoon" | "single" | "double" | "doubleRtl";

export function Reader({
  slug,
  chapter,
  chapters,
  prevHref,
  nextHref
}: {
  slug: string;
  chapter: ItemRef;
  chapters: ItemRef[];
  prevHref: string | null;
  nextHref: string | null;
}) {
  const { locale, dict } = useI18n();
  const router = useRouter();
  const total = chapter.pages ?? 18;
  const areaRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);

  const [mode, setMode] = useState<Mode>("webtoon");
  const [zoom, setZoom] = useState(100);
  const [page, setPage] = useState(1);
  const [brightness, setBrightness] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const [marathon, setMarathon] = useState(false);
  const [segments, setSegments] = useState<number[]>([chapter.number]);

  useEffect(() => {
    try {
      const savedMode = window.localStorage.getItem("nakama:readerMode");
      if (savedMode === "webtoon" || savedMode === "single" || savedMode === "double" || savedMode === "doubleRtl") setMode(savedMode);
    } catch {}
    const p = getProgress(slug);
    if (p && p.chapter === chapter.number && p.page && p.page >= 1 && p.page <= total) setPage(p.page);
  }, [slug, chapter.number, total]);

  useEffect(() => {
    saveProgress({ slug, chapter: chapter.number, position: 0, page, updatedAt: Date.now() });
  }, [slug, chapter.number, page]);

  useEffect(() => {
    if (mode === "webtoon") return;
    for (let i = 1; i <= 3; i++) {
      if (page + i <= total) {
        const img = new Image();
        img.src = `/api/page/${slug}/${chapter.number}/${page + i}`;
      }
    }
  }, [mode, page, slug, chapter.number, total]);

  const lastSeg = segments[segments.length - 1];
  const nextItem = chapters.find((c) => c.number === lastSeg + 1) ?? null;
  const nextNum = nextItem?.number ?? (lastSeg === chapter.number && nextHref ? chapter.number + 1 : null);

  function pagesOf(n: number): number {
    if (n === chapter.number) return total;
    return chapters.find((c) => c.number === n)?.pages ?? 18;
  }

  function goNextChapter() {
    if (mode === "webtoon" && marathon) {
      const nxt = chapters.find((c) => c.number === lastSeg + 1);
      if (nxt) {
        setSegments((s) => [...s, nxt.number]);
        return;
      }
    }
    if (lastSeg === chapter.number && nextHref) router.push(nextHref);
    else {
      const nxt = chapters.find((c) => c.number === lastSeg + 1);
      if (nxt) router.push(lp(locale, `/read/${slug}/${nxt.number}`));
    }
  }

  function goPrevChapter() {
    if (prevHref) router.push(prevHref);
  }

  function nextPage() {
    if (mode === "webtoon") return;
    const inc = mode === "single" ? 1 : 2;
    const target = page + inc;
    if (target <= total) setPage(target);
    else goNextChapter();
  }

  function prevPage() {
    if (mode === "webtoon") return;
    const inc = mode === "single" ? 1 : 2;
    const target = page - inc;
    if (target >= 1) setPage(target);
    else goPrevChapter();
  }

  function fitHeight() {
    const el = areaRef.current;
    if (!el) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    const pageW = mode === "single" ? w : w / 2;
    const z = Math.round((h / (pageW * 1.5)) * 100);
    setZoom(Math.max(50, Math.min(300, z)));
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable)) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        nextPage();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevPage();
      } else if (e.key === "]") {
        e.preventDefault();
        goNextChapter();
      } else if (e.key === "[") {
        e.preventDefault();
        goPrevChapter();
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        setZoom((z) => Math.min(300, z + 10));
      } else if (e.key === "-") {
        e.preventDefault();
        setZoom((z) => Math.max(50, z - 10));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const singlePages = mode === "single" ? [page] : [page, page + 1].filter((p) => p <= total);
  const counter =
    mode === "single"
      ? fmt(dict.reader.pageOf, { page, total })
      : fmt(dict.reader.pageOf, { page: singlePages.length > 1 ? `${page}–${page + 1}` : String(page), total });

  function onNextFromLast() {
    if (nextItem && marathon && mode === "webtoon") {
      setSegments((s) => [...s, nextItem.number]);
    } else if (nextItem) {
      router.push(lp(locale, `/read/${slug}/${nextItem.number}`));
    } else if (lastSeg === chapter.number && nextHref) {
      router.push(nextHref);
    }
  }

  return (
    <div className="relative space-y-3">
      <div className="sticky top-14 z-20 flex items-center gap-2 rounded-card border border-border bg-base/90 px-2 py-2 backdrop-blur">
        <Link href={lp(locale, `/title/${slug}`)} className="rounded-lg p-2 text-muted hover:bg-elevated hover:text-primary" aria-label={dict.common.back}>
          <ChevronLeft size={18} />
        </Link>
        <button onClick={() => setChaptersOpen(true)} className="min-w-0 flex-1 truncate text-left text-sm font-semibold">
          {chapter.title}
        </button>
        <span className="hidden text-xs text-muted sm:inline">{mode === "webtoon" ? fmt(dict.title.pages, { n: total }) : counter}</span>
        <button onClick={goPrevChapter} disabled={!prevHref} aria-label={dict.reader.prevChapter} className="rounded-lg p-2 text-muted hover:bg-elevated hover:text-primary disabled:opacity-30">
          <ChevronLeft size={18} />
        </button>
        <button onClick={goNextChapter} disabled={!nextHref && !nextItem} aria-label={dict.reader.nextChapter} className="rounded-lg p-2 text-muted hover:bg-elevated hover:text-primary disabled:opacity-30">
          <ChevronRight size={18} />
        </button>
        <button onClick={() => setSettingsOpen((v) => !v)} aria-label={dict.player.settings} className="rounded-lg p-2 text-muted hover:bg-elevated hover:text-primary">
          <Settings size={18} />
        </button>
      </div>

      <div
        ref={areaRef}
        className="h-[calc(100dvh-190px)] min-h-[420px] overflow-auto rounded-card border border-border bg-black/50"
        onTouchStart={(e) => {
          touchX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const start = touchX.current;
          const end = e.changedTouches[0]?.clientX;
          touchX.current = null;
          if (start == null || end == null) return;
          const dx = end - start;
          if (Math.abs(dx) < 50) return;
          if (dx < 0) nextPage();
          else prevPage();
        }}
      >
        {mode === "webtoon" ? (
          <div>
            <div className="mx-auto w-full max-w-[800px]">
              <div style={{ width: `${zoom}%` }}>
                {segments.map((n) => (
                  <div key={n}>
                    {Array.from({ length: pagesOf(n) }, (_, i) => (
                      <img
                        key={i}
                        src={`/api/page/${slug}/${n}/${i + 1}`}
                        alt={`Chapter ${n} halaman ${i + 1}`}
                        loading={n === chapter.number && i < 2 ? "eager" : "lazy"}
                        className="block w-full"
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div className="mx-auto max-w-md p-4">
              <EndCard slug={slug} chapterNum={lastSeg} nextNum={nextNum} hasNext={Boolean(nextNum)} onNext={onNextFromLast} locale={locale} />
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-[1100px] p-2">
            <div style={{ width: `${zoom}%` }} className="mx-auto">
              <div className={`flex w-full items-start justify-center gap-2 ${mode === "doubleRtl" ? "flex-row-reverse" : ""}`}>
                {singlePages.map((p) => (
                  <img key={p} src={`/api/page/${slug}/${chapter.number}/${p}`} alt={`Halaman ${p}`} className={mode === "single" ? "w-full" : "w-1/2"} />
                ))}
              </div>
              {page >= total && (
                <div className="mt-4">
                  <EndCard slug={slug} chapterNum={chapter.number} nextNum={nextNum} hasNext={Boolean(nextNum)} onNext={onNextFromLast} locale={locale} />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {brightness > 0 && <div className="pointer-events-none fixed inset-0 z-[70] bg-black" style={{ opacity: brightness / 100 }} />}

      {settingsOpen && (
        <div className="absolute right-2 top-14 z-30 w-72 rounded-card border border-border bg-elevated/95 p-3 text-sm backdrop-blur">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">{dict.reader.mode}</span>
            <button onClick={() => setSettingsOpen(false)} aria-label={dict.common.close}>
              <X size={14} />
            </button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1">
            {(["webtoon", "single", "double", "doubleRtl"] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                aria-pressed={mode === m}
                className={`rounded-lg border px-2 py-1.5 text-xs ${mode === m ? "border-accent bg-accent/15 text-accent" : "border-border text-muted hover:text-primary"}`}
              >
                {dict.reader[m]}
              </button>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <span className="text-xs text-muted">{dict.reader.zoom}</span>
            <button onClick={() => setZoom((z) => Math.max(50, z - 10))} className="rounded border border-border p-1 text-muted" aria-label="Zoom out">
              <Minus size={12} />
            </button>
            <input type="range" min={50} max={300} step={10} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="flex-1" style={{ accentColor: "var(--color-accent)" }} aria-label={dict.reader.zoom} />
            <button onClick={() => setZoom((z) => Math.min(300, z + 10))} className="rounded border border-border p-1 text-muted" aria-label="Zoom in">
              <Plus size={12} />
            </button>
            <span className="w-10 text-right text-xs tabular-nums text-muted">{zoom}%</span>
          </div>

          {mode !== "webtoon" && (
            <div className="mt-2 flex gap-1">
              <button onClick={() => setZoom(100)} className="chip flex-1 justify-center">
                {dict.reader.fitWidth}
              </button>
              <button onClick={fitHeight} className="chip flex-1 justify-center">
                {dict.reader.fitHeight}
              </button>
            </div>
          )}

          <div className="mt-3">
            <span className="text-xs text-muted">{dict.reader.brightness}</span>
            <input type="range" min={0} max={70} step={5} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="mt-1 w-full" style={{ accentColor: "var(--color-accent)" }} aria-label={dict.reader.brightness} />
          </div>

          {mode === "webtoon" && (
            <label className="mt-3 flex items-center gap-2 text-xs text-muted">
              <input type="checkbox" checked={marathon} onChange={(e) => setMarathon(e.target.checked)} className="accent-[var(--color-accent)]" />
              {dict.reader.marathon}
            </label>
          )}
        </div>
      )}

      {chaptersOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60" onClick={() => setChaptersOpen(false)}>
          <aside className="flex h-full w-full max-w-sm flex-col border-l border-border bg-surface" onClick={(e) => e.stopPropagation()}>
            <header className="flex h-14 items-center justify-between border-b border-border px-4 font-semibold">
              {dict.reader.chapters}
              <button onClick={() => setChaptersOpen(false)} aria-label={dict.common.close}>
                <X size={18} />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto p-2">
              {chapters.map((c) => (
                <Link
                  key={c.number}
                  href={lp(locale, `/read/${slug}/${c.number}`)}
                  onClick={() => setChaptersOpen(false)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${
                    c.number === chapter.number ? "bg-accent/15 text-accent" : "text-primary hover:bg-elevated"
                  }`}
                >
                  <span>{c.title}</span>
                  <List size={14} className="text-muted" />
                </Link>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function EndCard({
  slug,
  chapterNum,
  nextNum,
  hasNext,
  onNext,
  locale
}: {
  slug: string;
  chapterNum: number;
  nextNum: number | null;
  hasNext: boolean;
  onNext: () => void;
  locale: string;
}) {
  const { dict } = useI18n();
  const [rating, setRating] = useState(0);

  useEffect(() => {
    try {
      const v = Number(window.localStorage.getItem(`nakama:rating:${slug}:${chapterNum}`) ?? "0");
      if (v >= 1 && v <= 10) setRating(v);
    } catch {}
  }, [slug, chapterNum]);

  function rate(n: number) {
    setRating(n);
    try {
      window.localStorage.setItem(`nakama:rating:${slug}:${chapterNum}`, String(n));
    } catch {}
  }

  return (
    <div className="card p-4 text-center">
      <h3 className="font-semibold">{dict.reader.endTitle}</h3>
      <p className="mt-1 text-sm text-muted">{dict.reader.endHint}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-1">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            onClick={() => rate(n)}
            aria-pressed={rating === n}
            className={`h-8 w-8 rounded-md border text-xs ${rating === n ? "border-accent bg-accent/15 text-accent" : "border-border text-muted"}`}
          >
            {n}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-muted">{dict.reader.rateChapter}</p>
      {hasNext && nextNum ? (
        <button onClick={onNext} className="btn-primary mt-4 w-full">
          {fmt(dict.reader.endNext, { n: nextNum })}
        </button>
      ) : (
        <Link href={lp(locale, `/title/${slug}`)} className="btn-secondary mt-4 inline-flex">
          {dict.common.back}
        </Link>
      )}
    </div>
  );
}
