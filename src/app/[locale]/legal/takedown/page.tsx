import { getDict } from "@/i18n";

export default async function TakedownPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = getDict(locale);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">{t.legal.title}</h1>
      <p className="text-sm leading-relaxed text-muted">{t.legal.body}</p>
      <a href="mailto:takedown@nakama.id" className="btn-primary">
        {t.legal.email}
      </a>
      <p className="text-xs text-muted">takedown@nakama.id</p>
    </div>
  );
}
