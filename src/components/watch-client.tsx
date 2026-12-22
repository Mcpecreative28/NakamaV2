"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, List, MessageSquare, X } from "lucide-react";
import type { ItemRef, Title } from "@/data/catalog";
import { Player } from "@/components/player";
import { Chat } from "@/components/chat";
import { useI18n } from "@/components/locale-provider";
import { lp } from "@/i18n";
import { formatDate } from "@/lib/format";
import { saveProgress } from "@/lib/local";

export function WatchClient({
  title,
  episode,
  episodes,
  nextHref
}: {
  title: Title;
  episode: ItemRef;
  episodes: ItemRef[];
  nextHref: string | null;
}) {
  const { locale, dict } = useI18n();
  const [drawer, setDrawer] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [watched, setWatched] = useState(false);

  function markWatched() {
    saveProgress({ slug: title.slug, chapter: episode.number, position: 0, completed: true, updatedAt: Date.now() });
    setWatched(true);
  }

  return (
    <div className="space-y-4">
      <Player
        slug={title.slug}
        ep={episode.number}
        title={title.title}
        episodeTitle={episode.title}
        poster={`/api/backdrop/${title.slug}`}
        nextHref={nextHref}
        onOpenEpisodes={() => setDrawer(true)}
        onToggleChat={() => setChatOpen(true)}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <Link href={lp(locale, `/title/${title.slug}`)} className="text-sm text-muted hover:text-primary">
            {title.title}
          </Link>
          <h1 className="text-xl font-bold">{episode.title}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={markWatched} className="btn-secondary">
            <Check size={16} className={watched ? "text-success" : ""} />
            {watched ? dict.player.watched : dict.player.markWatched}
          </button>
          <button onClick={() => setDrawer(true)} className="btn-secondary">
            <List size={16} />
            {dict.player.episodes}
          </button>
          <button onClick={() => setChatOpen(true)} className="btn-secondary">
            <MessageSquare size={16} />
            {dict.player.chat}
          </button>
        </div>
      </div>

      {drawer && <EpisodeDrawer slug={title.slug} episodes={episodes} current={episode.number} onClose={() => setDrawer(false)} />}

      {chatOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60" onClick={() => setChatOpen(false)}>
          <aside className="flex h-full w-full max-w-md flex-col border-l border-border bg-surface" onClick={(e) => e.stopPropagation()}>
            <header className="flex h-14 items-center justify-between border-b border-border px-4 font-semibold">
              {dict.player.chat}
              <button onClick={() => setChatOpen(false)} aria-label={dict.common.close}>
                <X size={18} />
              </button>
            </header>
            <div className="min-h-0 flex-1">
              <Chat room={`ep-${title.slug}-${episode.number}`} />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function EpisodeDrawer({ slug, episodes, current, onClose }: { slug: string; episodes: ItemRef[]; current: number; onClose: () => void }) {
  const { locale, dict } = useI18n();
  const [visible, setVisible] = useState(60);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60" onClick={onClose}>
      <aside className="flex h-full w-full max-w-sm flex-col border-l border-border bg-surface" onClick={(e) => e.stopPropagation()}>
        <header className="flex h-14 items-center justify-between border-b border-border px-4 font-semibold">
          {dict.player.episodes}
          <button onClick={onClose} aria-label={dict.common.close}>
            <X size={18} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto p-2">
          {episodes.slice(0, visible).map((e) => (
            <Link
              key={e.number}
              href={lp(locale, `/watch/${slug}/${e.number}`)}
              onClick={onClose}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${
                e.number === current ? "bg-accent/15 text-accent" : "text-primary hover:bg-elevated"
              }`}
            >
              <span>{e.title}</span>
              <span className="text-xs text-muted">{formatDate(e.releasedAt, locale)}</span>
            </Link>
          ))}
          {visible < episodes.length && (
            <button onClick={() => setVisible((v) => v + 60)} className="btn-secondary mt-2 w-full">
              {dict.common.loadMore}
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
