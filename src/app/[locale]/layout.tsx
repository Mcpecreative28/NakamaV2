import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "../globals.css";
import { getDict } from "@/i18n";
import { LocaleProvider } from "@/components/locale-provider";
import { AppShell } from "@/components/app-shell";

export const metadata: Metadata = {
  title: { default: "Nakama", template: "%s · Nakama" },
  description: "Nonton, baca, ngobrol. Satu tempat."
};

export function generateStaticParams() {
  return [{ locale: "id" }, { locale: "en" }];
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "id" && locale !== "en") notFound();
  const dict = getDict(locale);
  return (
    <html lang={locale} className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="bg-base font-sans text-primary antialiased">
        <LocaleProvider locale={locale} dict={dict}>
          <AppShell>{children}</AppShell>
        </LocaleProvider>
      </body>
    </html>
  );
}
