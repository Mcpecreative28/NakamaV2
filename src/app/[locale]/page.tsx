import Link from "next/link";
import type { Title } from "@/data/catalog";
import { catalog, latestRelease } from "@/data/catalog";
import { getDict, lp } from "@/i18n";
import { HeroSpotlight } from "@/components/hero-spotlight";
import { TitleCard } from "@/components/title-card";
import { ContinueRow } from "@/components/continue-row";
import { PopularRow } from "@/components/popular-row";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = getDict(locale);
  const featured = catalog.filter((x) => x.featured).slice(0, 5);
  const latest = [...catalog].sort((a, b) => latestRelease(b).localeCompare(latestRelease(a))).slice(0, 12);
  const top = [...catalog].sort((a, b) => b.ratingAvg - a.ratingAvg).slice(0, 12);
  const genres = Array.from(new Set(catalog.flatMap((x) => x.genres))).sort();

  return (
    <div className="space-y-10">
      <HeroSpotlight titles={featured} />
      <ContinueRow />

      <section>
        <h2 className="mb-3 text-lg font-semibold">{t.home.popular}</h2>
        <PopularRow />
      </section>

      <Row title={t.home.latest} href={lp(locale, "/browse?sort=newest")} more={t.common.more} titles={latest} />
      <Row title={t.home.topRated} href={lp(locale, "/browse?sort=rating")} more={t.common.more} titles={top} />

      <section>
        <h2 className="mb-3 text-lg font-semibold">{t.home.genres}</h2>
        <div className="flex flex-wrap gap-2">
          {genres.map((g) => (
            <Link key={g} href={lp(locale, `/browse?genre=${encodeURIComponent(g)}`)} className="chip">
              {g}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function Row({ title, href, more, titles }: { title: string; href: string; more: string; titles: Title[] }) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Link href={href} className="text-xs text-muted hover:text-primary">
          {more}
        </Link>
      </div>
      <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
        {titles.map((t) => (
          <div key={t.slug} className="w-[148px] shrink-0 snap-start md:w-[176px]">
            <TitleCard title={t} />
          </div>
        ))}
      </div>
    </section>
  );
}
