"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { catalog, type Title, type TitleType } from "@/data/catalog";
import { useI18n } from "@/components/locale-provider";
import { fmt, lp } from "@/i18n";
import { TitleCard } from "@/components/title-card";

const TYPES: TitleType[] = ["anime", "donghua", "manga", "manhwa", "manhua"];
const STATUSES = ["ongoing", "completed", "hiatus"] as const;

export function BrowseClient() {
  const { locale, dict } = useI18n();
  const router = useRouter();
  const sp = useSearchParams();

  const q = sp.get("q") ?? "";
  const type = sp.get("type") ?? "";
  const genre = sp.get("genre") ?? "";
  const status = sp.get("status") ?? "";
  const year = sp.get("year") ?? "";
  const sort = sp.get("sort") ?? "popularity";

  const genres = useMemo(() => Array.from(new Set(catalog.flatMap((t) => t.genres))).sort(), []);
  const years = useMemo(() => Array.from(new Set(catalog.map((t) => t.year))).sort((a, b) => b - a), []);

  function setParams(updates: Record<string, string>) {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const qs = next.toString();
    router.push(`${lp(locale, "/browse")}${qs ? `?${qs}` : ""}`, { scroll: false });
  }

  const filtered = useMemo(() => {
    const list = catalog.filter((t) => {
      if (q && !`${t.title} ${t.altTitles.join(" ")} ${t.synopsis}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (type && t.type !== type) return false;
      if (genre && !t.genres.includes(genre)) return false;
      if (status && t.status !== status) return false;
      if (year && String(t.year) !== year) return false;
      return true;
    });
    switch (sort) {
      case "rating":
        return list.sort((a, b) => b.ratingAvg - a.ratingAvg);
      case "newest":
        return list.sort((a, b) => b.year - a.year);
      case "az":
        return list.sort((a, b) => a.title.localeCompare(b.title));
      default:
        return list.sort((a, b) => b.popularity - a.popularity);
    }
  }, [q, type, genre, status, year, sort]);

  const filterKey = [q, type, genre, status, year, sort].join("|");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">{dict.browse.title}</h1>
        <span className="text-sm text-muted tabular-nums">{fmt(dict.browse.results, { count: filtered.length })}</span>
      </div>

      <form
        key={q}
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          setParams({ q: String(fd.get("q") ?? "") });
        }}
        className="max-w-md"
        role="search"
      >
        <input name="q" defaultValue={q} placeholder={dict.browse.search} className="field" aria-label={dict.browse.search} />
      </form>

      <div className="flex flex-wrap gap-2">
        <button onClick={() => setParams({ type: "" })} aria-pressed={!type} className="chip">
          {dict.common.all}
        </button>
        {TYPES.map((t) => (
          <button key={t} onClick={() => setParams({ type: t })} aria-pressed={type === t} className="chip">
            {dict.type[t]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="flex flex-col gap-1 text-xs text-muted">
          {dict.browse.genre}
          <select value={genre} onChange={(e) => setParams({ genre: e.target.value })} className="field">
            <option value="">{dict.common.all}</option>
            {genres.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted">
          {dict.browse.status}
          <select value={status} onChange={(e) => setParams({ status: e.target.value })} className="field">
            <option value="">{dict.common.all}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{dict.status[s]}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted">
          {dict.browse.year}
          <select value={year} onChange={(e) => setParams({ year: e.target.value })} className="field">
            <option value="">{dict.common.all}</option>
            {years.map((y) => (
              <option key={y} value={String(y)}>{y}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted">
          {dict.browse.sort}
          <select value={sort} onChange={(e) => setParams({ sort: e.target.value })} className="field">
            <option value="popularity">{dict.browse.sortPopularity}</option>
            <option value="rating">{dict.browse.sortRating}</option>
            <option value="newest">{dict.browse.sortNewest}</option>
            <option value="az">{dict.browse.sortAz}</option>
          </select>
        </label>
      </div>

      <Results key={filterKey} titles={filtered} />
    </div>
  );
}

function Results({ titles }: { titles: Title[] }) {
  const { locale, dict } = useI18n();
  const [visible, setVisible] = useState(12);
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) setVisible((v) => Math.min(v + 12, titles.length));
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [titles.length]);

  if (!titles.length) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm text-muted">{dict.browse.noResults} {dict.browse.noResultsHint}</p>
        <Link href={lp(locale, "/browse")} className="btn-secondary mt-4">
          {dict.browse.reset}
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {titles.slice(0, visible).map((t) => (
          <TitleCard key={t.slug} title={t} />
        ))}
      </div>
      {visible < titles.length && (
        <div ref={sentinel} className="mt-6">
          <button onClick={() => setVisible((v) => v + 12)} className="btn-secondary w-full">
            {dict.common.loadMore}
          </button>
        </div>
      )}
    </div>
  );
}
