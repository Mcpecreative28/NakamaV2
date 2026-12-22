"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Bookmark, Compass, Home, Languages, MessagesSquare, Search, UserRound } from "lucide-react";
import { useI18n } from "@/components/locale-provider";
import { lp } from "@/i18n";
import { NakamaMark, NakamaWordmark } from "@/components/brand";

const NAV = [
  { key: "home", href: "/", icon: Home },
  { key: "browse", href: "/browse", icon: Compass },
  { key: "library", href: "/library", icon: Bookmark },
  { key: "community", href: "/community", icon: MessagesSquare },
  { key: "settings", href: "/settings", icon: UserRound }
] as const;

function cleanPath(p: string): string {
  const stripped = p.replace(/^\/(id|en)(?=\/|$)/, "");
  return stripped || "/";
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { locale, dict } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const clean = cleanPath(pathname ?? "/");

  function isActive(href: string) {
    if (href === "/") return clean === "/";
    return clean === href || clean.startsWith(`${href}/`);
  }

  function toggleLocale() {
    const target = locale === "id" ? `/en${clean === "/" ? "" : clean}` : clean;
    router.push(`${target}${window.location.search}`);
  }

  function submitSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = query.trim();
    router.push(`${lp(locale, "/browse")}${q ? `?q=${encodeURIComponent(q)}` : ""}`);
  }

  return (
    <div className="min-h-dvh">
      <aside className="group fixed inset-y-0 left-0 z-40 hidden w-[72px] flex-col border-r border-border bg-surface/90 backdrop-blur transition-[width] duration-200 hover:w-[240px] md:flex">
        <Link href={lp(locale, "/")} className="flex h-16 items-center gap-3 overflow-hidden px-4" aria-label="Nakama">
          <NakamaMark size={34} className="shrink-0" />
          <span className="whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100">
            <NakamaWordmark />
          </span>
        </Link>
        <nav className="flex flex-1 flex-col gap-1 px-3 py-2" aria-label="Navigasi utama">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.key}
                href={lp(locale, item.href)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-4 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                  active ? "bg-accent/15 text-accent" : "text-muted hover:bg-elevated hover:text-primary"
                }`}
              >
                <Icon size={20} className="shrink-0" />
                <span className="whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100">{dict.nav[item.key]}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="md:pl-[72px]">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-base/85 px-4 backdrop-blur md:px-6">
          <form onSubmit={submitSearch} className="relative hidden max-w-md flex-1 md:block" role="search">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={dict.nav.search}
              className="field h-9 pl-9"
              aria-label={dict.nav.search}
            />
          </form>
          <button
            onClick={toggleLocale}
            className="ml-auto flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-xs text-muted transition-colors hover:text-primary"
            aria-label="Ganti bahasa"
          >
            <Languages size={14} />
            {locale === "id" ? "EN" : "ID"}
          </button>
        </header>

        <main className="mx-auto min-h-[calc(100dvh-56px)] w-full max-w-[1440px] px-4 pb-28 pt-6 md:px-6 md:pb-12">
          {children}
          <footer className="mt-16 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted md:flex-row md:items-center md:justify-between">
            <span>Nakama · {dict.footer.tagline}</span>
            <Link href={lp(locale, "/legal/takedown")} className="hover:text-primary">
              {dict.legal.title}
            </Link>
          </footer>
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-surface/95 backdrop-blur md:hidden" aria-label="Navigasi bawah">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.key}
              href={lp(locale, item.href)}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-1 py-2 text-[10px] ${active ? "text-accent" : "text-muted"}`}
            >
              <Icon size={18} />
              {dict.nav[item.key]}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
