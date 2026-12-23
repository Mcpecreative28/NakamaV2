"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Server } from "lucide-react";
import { useI18n } from "@/components/locale-provider";
import { lp } from "@/i18n";

interface Item {
  source: string;
  sourceLabel?: string;
  id: string;
  url: string;
  title: string;
}

export function ServerSwitcher({ title, kind, currentSource, locale }: { title: string; kind: "video" | "comic"; currentSource: string; locale: string }) {
  const { dict } = useI18n();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetch(`/api/search?q=${encodeURIComponent(title)}&kind=${kind}`)
      .then((r) => r.json())
      .then((d: unknown) => {
        if (!alive) return;
        const list = (d as { items?: Item[] }).items ?? [];
        const seen = new Set<string>();
        setItems(
          list.filter((it) => {
            const k = `${it.source}`;
            if (seen.has(k)) return false;
            seen.add(k);
            return true;
          })
        );
      })
      .catch(() => undefined)
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [title, kind]);

  return (
    <section className="card p-4">
      <h2 className="flex items-center gap-2 text-sm font-semibold">
        <Server size={15} className="text-accent" />
        Pilih server
      </h2>
      <p className="mt-1 text-xs text-muted">{dict.community.rooms} — satu judul bisa ada di beberapa server.</p>
      {loading ? (
        <div className="mt-3 flex gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-8 w-24 animate-pulse rounded-lg bg-elevated" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="mt-3 text-xs text-muted">Belum ketemu di server lain.</p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {items.map((it) => {
            const active = it.source === currentSource;
            return (
              <Link
                key={`${it.source}:${it.id}`}
                href={`${lp(locale, "/live/title")}?source=${it.source}&id=${encodeURIComponent(it.id)}`}
                className={`chip ${active ? "border-accent bg-accent/15 text-accent" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                {it.sourceLabel ?? it.source}
                <span className="ml-1 text-[10px] opacity-70">{it.title.slice(0, 18)}</span>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
