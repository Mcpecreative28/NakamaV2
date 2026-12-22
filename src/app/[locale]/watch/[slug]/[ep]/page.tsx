import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { episodeList, getTitle, isVideo } from "@/data/catalog";
import { getDict, lp } from "@/i18n";
import { WatchClient } from "@/components/watch-client";

export async function generateMetadata({ params }: { params: Promise<{ slug: string; ep: string }> }): Promise<Metadata> {
  const { slug, ep } = await params;
  const title = getTitle(slug);
  return { title: title ? `${title.title} — Episode ${ep}` : "Nakama" };
}

export default async function WatchPage({ params }: { params: Promise<{ locale: string; slug: string; ep: string }> }) {
  const { locale, slug, ep } = await params;
  getDict(locale);
  const title = getTitle(slug);
  if (!title || !isVideo(title)) notFound();
  const episodes = episodeList(title);
  const n = Number(ep);
  const current = episodes.find((e) => e.number === n);
  if (!current) notFound();
  const next = episodes.find((e) => e.number === n + 1);
  return (
    <WatchClient
      title={title}
      episode={current}
      episodes={episodes}
      nextHref={next ? lp(locale, `/watch/${slug}/${next.number}`) : null}
    />
  );
}
