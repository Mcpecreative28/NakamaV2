import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { chapterList, getTitle, isVideo } from "@/data/catalog";
import { lp } from "@/i18n";
import { Reader } from "@/components/reader";

export async function generateMetadata({ params }: { params: Promise<{ slug: string; ch: string }> }): Promise<Metadata> {
  const { slug, ch } = await params;
  const title = getTitle(slug);
  return { title: title ? `${title.title} — Chapter ${ch}` : "Nakama" };
}

export default async function ReadPage({ params }: { params: Promise<{ locale: string; slug: string; ch: string }> }) {
  const { locale, slug, ch } = await params;
  const title = getTitle(slug);
  if (!title || isVideo(title)) notFound();
  const all = chapterList(title);
  const n = Number(ch);
  const idx = all.findIndex((c) => c.number === n);
  if (idx < 0) notFound();
  const current = all[idx];
  const prev = all[idx - 1];
  const next = all[idx + 1];
  const windowed = all.slice(Math.max(0, idx - 30), Math.min(all.length, idx + 40));

  return (
    <Reader
      key={current.number}
      slug={slug}
      chapter={current}
      chapters={windowed}
      prevHref={prev ? lp(locale, `/read/${slug}/${prev.number}`) : null}
      nextHref={next ? lp(locale, `/read/${slug}/${next.number}`) : null}
    />
  );
}
