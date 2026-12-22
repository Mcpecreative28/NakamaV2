"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import type { Title } from "@/data/catalog";
import { useI18n } from "@/components/locale-provider";
import { lp } from "@/i18n";

export function TitleCard({ title }: { title: Title }) {
  const { locale, dict } = useI18n();
  return (
    <Link href={lp(locale, `/title/${title.slug}`)} className="group block">
      <div className="relative aspect-[2/3] overflow-hidden rounded-card border border-border bg-surface">
        <img
          src={`/api/cover/${title.slug}`}
          alt={title.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
        />
        <span className="absolute left-2 top-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur">
          {dict.type[title.type]}
        </span>
        <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 text-xs font-semibold tabular-nums text-white backdrop-blur">
          <Star size={11} className="fill-gold text-gold" />
          {title.ratingAvg.toFixed(1)}
        </span>
      </div>
      <p className="mt-2 line-clamp-2 text-sm font-medium leading-snug text-primary group-hover:text-accent-hover">{title.title}</p>
      <p className="mt-0.5 text-xs text-muted">{title.year}</p>
    </Link>
  );
}
