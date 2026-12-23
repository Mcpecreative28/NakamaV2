"use client";

import { useEffect, useRef, useState } from "react";
import type HlsType from "hls.js";
import { Play } from "lucide-react";
import { useI18n } from "@/components/locale-provider";

interface Stream {
  url: string;
  quality: string;
  provider?: string;
}

export function LivePlayer({ source, episodeId, poster }: { source: string; episodeId: string; poster?: string }) {
  const { dict } = useI18n();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [streams, setStreams] = useState<Stream[]>([]);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(false);
    fetch(`/api/stream?source=${source}&id=${encodeURIComponent(episodeId)}`)
      .then((r) => r.json())
      .then((d: unknown) => {
        if (!alive) return;
        const list = (d as { streams?: Stream[] }).streams ?? [];
        setStreams(list);
        setActive(0);
        if (list.length === 0) setError(true);
      })
      .catch(() => alive && setError(true))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [source, episodeId]);

  useEffect(() => {
    const video = videoRef.current;
    const stream = streams[active];
    if (!video || !stream) return;
    let hls: HlsType | null = null;
    let dead = false;
    (async () => {
      const mod = await import("hls.js");
      const Hls = mod.default;
      if (dead) return;
      if (Hls.isSupported()) {
        hls = new Hls({ enableWorker: true });
        hls.loadSource(stream.url);
        hls.attachMedia(video);
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = stream.url;
      }
      void video.play().catch(() => undefined);
    })();
    return () => {
      dead = true;
      hls?.destroy();
    };
  }, [streams, active]);

  return (
    <div className="space-y-3">
      <div className="relative aspect-video overflow-hidden rounded-card border border-border bg-black">
        {loading && <div className="absolute inset-0 grid place-items-center text-sm text-muted">Mencari stream...</div>}
        {error && !loading && (
          <div className="absolute inset-0 grid place-items-center p-6 text-center">
            <div>
              <p className="font-semibold">{dict.player.streamError}</p>
              <p className="mt-1 text-sm text-muted">Coba server lain.</p>
            </div>
          </div>
        )}
        <video ref={videoRef} controls playsInline poster={poster} className="h-full w-full" />
        {!loading && !error && streams.length === 0 && (
          <div className="absolute inset-0 grid place-items-center">
            <Play size={40} className="text-muted" />
          </div>
        )}
      </div>
      {streams.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {streams.map((s, i) => (
            <button key={s.url} onClick={() => setActive(i)} aria-pressed={active === i} className={`chip ${active === i ? "border-accent bg-accent/15 text-accent" : ""}`}>
              {s.provider ?? s.quality}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
