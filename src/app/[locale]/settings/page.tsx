import Link from "next/link";
import { getDict } from "@/i18n";
import { LogoImg, SettingsClient } from "@/components/settings-client";

export default async function SettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = getDict(locale);
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold tracking-tight">{t.settings.title}</h1>

      <section className="card p-4">
        <h2 className="text-sm font-semibold">{t.settings.language}</h2>
        <p className="mt-1 text-xs text-muted">{t.settings.languageDesc}</p>
        <div className="mt-3 flex gap-2">
          <Link href="/settings" className={`chip ${locale === "id" ? "border-accent bg-accent/15 text-accent" : ""}`}>
            Bahasa Indonesia
          </Link>
          <Link href="/en/settings" className={`chip ${locale === "en" ? "border-accent bg-accent/15 text-accent" : ""}`}>
            English
          </Link>
        </div>
      </section>

      <SettingsClient />

      <section className="card p-4">
        <h2 className="text-sm font-semibold">{t.settings.about}</h2>
        <div className="mt-3">
          <LogoImg />
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{t.settings.aboutText}</p>
      </section>
    </div>
  );
}
