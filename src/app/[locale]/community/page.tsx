import Link from "next/link";
import { Hash } from "lucide-react";
import { getDict, lp } from "@/i18n";

const ROOMS = [
  { slug: "general", key: "general", desc: "generalDesc" },
  { slug: "anime", key: "anime", desc: "animeDesc" },
  { slug: "donghua", key: "donghua", desc: "donghuaDesc" },
  { slug: "komik", key: "komik", desc: "komikDesc" },
  { slug: "spoiler-free", key: "spoilerFree", desc: "spoilerFreeDesc" }
] as const;

export default async function CommunityPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = getDict(locale);
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">{t.community.title}</h1>
        <p className="mt-1 text-sm text-muted">{t.community.subtitle}</p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2">
        {ROOMS.map((r) => (
          <Link key={r.slug} href={lp(locale, `/community/${r.slug}`)} className="card group p-4 transition-colors hover:border-accent/60">
            <div className="flex items-center gap-2 text-sm font-semibold group-hover:text-accent-hover">
              <Hash size={16} className="text-accent" />
              {t.community[r.key]}
            </div>
            <p className="mt-1.5 text-sm text-muted">{t.community[r.desc]}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
