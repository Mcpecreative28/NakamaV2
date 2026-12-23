import { getDict } from "@/i18n";
import { LiveBrowse } from "@/components/live-browse";

export default async function LivePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = getDict(locale);
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">{t.title.source} Live</h1>
        <p className="mt-1 text-sm text-muted">Data langsung dari server: Otakudesu, Samehadaku, Anichin, Komikcast, Komiku, Shinigami, Voratoon.</p>
      </header>
      <LiveBrowse />
    </div>
  );
}
