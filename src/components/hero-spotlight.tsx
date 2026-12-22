"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Title } from "@/data/catalog";
import { isVideo } from "@/data/catalog";
import { useI18n } from "@/components/locale-provider";
import { lp } from "@/i18n";

export function HeroSpotlight({ titles }: { titles: Title[] }) {
  const { locale, dict } = useI18n();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (titles.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % titles.length), 8000);
    return () => window.clearInterval(id);
  }, [titles.length]);

  if (!titles.length) return null;
  const current = titles[index];
  const video = isVideo(current);

  return (
    <section className="relative h-[420px] overflow-hidden rounded-2xl border border-border md:h-[460px]" aria-label={dict.home.spotlight}>
      {titles.map((t, i) => (
        <div key={t.slug} className={`absolute inset-0 transition-opacity duration-500 ${i === index ? "opacity-100" : "opacity-0"}`} aria-hidden={i !== index}>
          <img src={`/api/backdrop/${t.slug}`} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-base via-base/60 to-transparent" />
        </div>
      ))}
      <div className="absolute inset-x-0 bottom-0 p-5 md:p-8">
        <span className="rounded-md bg-accent/20 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-accent">
          {dict.type[current.type]}
        </span>
        <h1 className="mt-3 max-w-2xl text-2xl font-bold tracking-tight md:text-4xl">{current.title}</h1>
        <p className="mt-2 hidden max-w-xl text-sm leading-relaxed text-muted sm:block">{current.synopsis}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href={lp(locale, video ? `/watch/${current.slug}/1` : `/read/${current.slug}/1`)} className="btn-primary">
            {video ? dict.home.watchNow : dict.home.readNow}
          </Link>
          <Link href={lp(locale, `/title/${current.slug}`)} className="btn-secondary">
            {dict.home.moreInfo}
          </Link>
        </div>
      </div>
      {titles.length > 1 && (
        <div className="absolute bottom-4 right-4 flex gap-1.5">
          {titles.map((t, i) => (
            <button
              key={t.slug}
              onClick={() => setIndex(i)}
              aria-label={`${dict.home.spotlight} ${i + 1}`}
              aria-pressed={i === index}
              className={`h-1.5 rounded-full transition-all ${i === index ? "w-6 bg-accent" : "w-2 bg-white/40 hover:bg-white/70"}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
