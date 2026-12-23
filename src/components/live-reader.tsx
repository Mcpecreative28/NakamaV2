"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/components/locale-provider";

interface Page {
  index: number;
  url: string;
}

export function LiveReader({ source, chapterId }: { source: string; chapterId: string }) {
  const { dict } = useI18n();
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(false);
    fetch(`/api/pages?source=${source}&id=${encodeURIComponent(chapterId)}`)
      .then((r) => r.json())
      .then((d: unknown) => {
        if (!alive) return;
        const list = (d as { pages?: Page[] }).pages ?? [];
        setPages(list);
        if (list.length === 0) setError(true);
      })
      .catch(() => alive && setError(true))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [source, chapterId]);

  if (loading) return <div className="h-[60vh] animate-pulse rounded-card bg-surface" />;
  if (error) return <p className="card p-8 text-center text-sm text-muted">{dict.reader.endHint}</p>;

  return (
    <div className="mx-auto max-w-[800px] space-y-1">
      {pages.map((p) => (
        <img key={p.index} src={p.url} alt={`Halaman ${p.index}`} loading={p.index <= 2 ? "eager" : "lazy"} className="block w-full" />
      ))}
    </div>
  );
}
