"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useI18n } from "@/components/locale-provider";
import { lp } from "@/i18n";

interface Item {
  source: string;
  sourceLabel?: string;
  id: string;
  url: string;
  title: string;
  cover?: string;
}

export function LiveBrowse() {
  const { locale } = useI18n();
  const [kind, setKind] = useState<"video" | "comic">("video");
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"latest" | "search">("latest");

  useEffect(() => {
    if (mode !== "latest") return;
    setLoading(true);
    fetch(`/api/latest?kind=${kind}`)
      .then((r) => r.json())
      .then((d: unknown) => setItems((d as { items?: Item[] }).items ?? []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [kind, mode]);

  useEffect(() => {
    if (mode !== "search") return;
    const t = window.setTimeout(() => {
      if (!q.trim()) {
        setItems([]);
        return;
      }
      setLoading(true);
      fetch(`/api/search?q=${encodeURIComponent(q.trim())}&kind=${kind}`)
        .then((r) => r.json())
        .then((d: unknown) => setItems((d as { items?: Item[] }).items ?? []))
        .catch(() => setItems([]))
        .finally(() => setLoading(false));
    }, 450);
    return () => window.clearTimeout(t);
  }, [q, kind, mode]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {(["video", "comic"] as const).map((k) => (
          <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k} className={`chip ${kind === k ? "border-accent bg-accent/15 text-accent" : ""}`}>
            {k === "video" ? "Anime / Donghua" : "Komik"}
          </button>
        ))}
        <div className="ml-auto flex gap-2">
          <button onClick={() => { setMode("latest"); setQ(""); }} aria-pressed={mode === "latest"} className="chip">
            Terbaru
          </button>
          <button onClick={() => setMode("search")} aria-pressed={mode === "search"} className="chip">
            Cari
          </button>
        </div>
      </div>

      {mode === "search" && (
        <div className="relative max-w-lg">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari judul di semua server..." className="field pl-9" aria-label="Cari judul" />
        </div>
      )}

      {loading && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="aspect-[2/3] animate-pulse rounded-card bg-surface" />
          ))}
        </div>
      )}

      {!loading && items.length === 0 && <p className="card p-8 text-center text-sm text-muted">{mode === "search" ? "Ketik judul untuk cari di semua server." : "Belum ada data dari server."}</p>}

      {!loading && items.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {items.map((it) => (
            <Link key={`${it.source}:${it.url}`} href={`${lp(locale, "/live/title")}?source=${it.source}&id=${encodeURIComponent(it.id)}`} className="group block">
              <div className="relative aspect-[2/3] overflow-hidden rounded-card border border-border bg-surface">
                {it.cover ? (
                  <img src={it.cover} alt={it.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]" />
                ) : (
                  <div className="grid h-full place-items-center text-xs text-muted">Tanpa cover</div>
                )}
                <span className="absolute left-2 top-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur">{it.sourceLabel ?? it.source}</span>
              </div>
              <p className="mt-2 line-clamp-2 text-sm font-medium group-hover:text-accent-hover">{it.title}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
