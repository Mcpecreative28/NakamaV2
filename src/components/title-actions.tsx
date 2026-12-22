"use client";

import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck, Flag, Share2 } from "lucide-react";
import { useI18n } from "@/components/locale-provider";
import { getBookmarks, toggleBookmark } from "@/lib/local";

export function TitleActions({ slug, title }: { slug: string; title: string }) {
  const { dict, locale } = useI18n();
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSaved(getBookmarks().includes(slug));
  }, [slug]);

  async function share() {
    try {
      if (navigator.share) await navigator.share({ title, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {}
  }

  const reportHref = `mailto:lapor@nakama.id?subject=${encodeURIComponent(`Laporan: ${title}`)}`;

  return (
    <div className="flex items-center gap-2">
      <button onClick={() => setSaved(toggleBookmark(slug))} className="btn-secondary" aria-pressed={saved}>
        {saved ? <BookmarkCheck size={16} className="text-accent" /> : <Bookmark size={16} />}
        {saved ? dict.title.bookmarked : dict.title.bookmark}
      </button>
      <button onClick={share} className="btn-secondary" aria-label={dict.common.share}>
        <Share2 size={16} />
        <span className="hidden sm:inline">{copied ? dict.common.copied : dict.common.share}</span>
      </button>
      <a href={reportHref} className="btn-secondary" aria-label={locale === "en" ? "Report" : "Laporkan"}>
        <Flag size={16} />
      </a>
    </div>
  );
}
