"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type HlsType from "hls.js";
import { List, Maximize, MessageSquare, Minimize, Pause, PictureInPicture2, Play, Settings, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { useI18n } from "@/components/locale-provider";
import { fmt } from "@/i18n";
import { formatTime } from "@/lib/format";
import { getProgress, saveProgress } from "@/lib/local";

const TEST_STREAM = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

interface Level {
  index: number;
  height: number;
}

export function Player({
  slug,
  ep,
  title,
  episodeTitle,
  poster,
  nextHref,
  onOpenEpisodes,
  onToggleChat
}: {
  slug: string;
  ep: number;
  title: string;
  episodeTitle: string;
  poster: string;
  nextHref: string | null;
  onOpenEpisodes: () => void;
  onToggleChat: () => void;
}) {
  const { dict } = useI18n();
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<HlsType | null>(null);
  const hideTimer = useRef<number | null>(null);
  const lastSave = useRef(0);

  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [levels, setLevels] = useState<Level[]>([]);
  const [levelIdx, setLevelIdx] = useState(-1);
  const [controls, setControls] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [resumeAt, setResumeAt] = useState<number | null>(null);
  const [ended, setEnded] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let destroyed = false;
    let hls: HlsType | null = null;
    setReady(false);
    setError(false);
    setEnded(false);
    setCountdown(null);
    setResumeAt(null);
    setLevels([]);
    setLevelIdx(-1);
    setCurrent(0);

    (async () => {
      try {
        const mod = await import("hls.js");
        const Hls = mod.default;
        if (destroyed) return;
        if (Hls.isSupported()) {
          hls = new Hls({ enableWorker: true, capLevelToPlayerSize: true });
          hlsRef.current = hls;
          hls.loadSource(TEST_STREAM);
          hls.attachMedia(video);
          hls.on(Hls.Events.MANIFEST_PARSED, (_e, data) => {
            if (destroyed) return;
            setLevels(data.levels.map((l, i) => ({ index: i, height: l.height })));
            setReady(true);
          });
          hls.on(Hls.Events.ERROR, (_e, data) => {
            if (data.fatal) setError(true);
          });
        } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = TEST_STREAM;
          setReady(true);
        } else {
          setError(true);
        }
      } catch {
        setError(true);
      }
    })();

    return () => {
      destroyed = true;
      hls?.destroy();
      hlsRef.current = null;
    };
  }, [slug, ep]);

  useEffect(() => {
    function onFs() {
      setFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      if (nextHref) router.push(nextHref);
      return;
    }
    const id = window.setTimeout(() => setCountdown((c) => (c === null ? null : c - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [countdown, nextHref, router]);

  useEffect(() => {
    return () => {
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, []);

  const showControls = useCallback(() => {
    setControls(true);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) setControls(false);
    }, 2500);
  }, []);

  function togglePlay() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) void v.play().catch(() => undefined);
    else v.pause();
  }

  function seekBy(delta: number) {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min(v.duration || 0, v.currentTime + delta));
  }

  function toggleFullscreen() {
    const el = wrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen().catch(() => undefined);
  }

  function togglePip() {
    const v = videoRef.current;
    if (!v || !document.pictureInPictureEnabled) return;
    if (document.pictureInPictureElement === v) void document.exitPictureInPicture().catch(() => undefined);
    else void v.requestPictureInPicture().catch(() => undefined);
  }

  function onLoadedMetadata() {
    const v = videoRef.current;
    if (!v) return;
    setDuration(v.duration || 0);
    const saved = getProgress(slug);
    if (saved && saved.chapter === ep && !saved.completed && saved.position > 5 && saved.position < (v.duration || 0) - 10) {
      v.currentTime = saved.position;
      setResumeAt(saved.position);
      window.setTimeout(() => setResumeAt(null), 8000);
    }
  }

  function onTimeUpdate() {
    const v = videoRef.current;
    if (!v) return;
    setCurrent(v.currentTime);
    const now = Date.now();
    if (now - lastSave.current > 5000) {
      lastSave.current = now;
      saveProgress({ slug, chapter: ep, position: Math.floor(v.currentTime), updatedAt: now });
    }
  }

  function onEnded() {
    setPlaying(false);
    setEnded(true);
    saveProgress({ slug, chapter: ep, position: 0, completed: true, updatedAt: Date.now() });
    if (nextHref) setCountdown(10);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const v = videoRef.current;
    if (!v) return;
    if (e.key === " " || e.key === "k") {
      e.preventDefault();
      togglePlay();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      seekBy(-10);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      seekBy(10);
    } else if (e.key === "j") {
      seekBy(-10);
    } else if (e.key === "l") {
      seekBy(10);
    } else if (e.key === "f") {
      toggleFullscreen();
    } else if (e.key === "m") {
      v.muted = !v.muted;
      setMuted(v.muted);
    } else if (e.key === "p") {
      togglePip();
    } else if (/^[0-9]$/.test(e.key) && v.duration) {
      v.currentTime = (v.duration * Number(e.key)) / 10;
    }
  }

  return (
    <div
      ref={wrapRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseMove={showControls}
      onClick={showControls}
      className="group relative aspect-video w-full overflow-hidden rounded-card border border-border bg-black focus:outline-none"
      aria-label={`${title} — ${episodeTitle}`}
    >
      <video ref={videoRef} className="h-full w-full bg-black" playsInline poster={poster} onClick={togglePlay} onLoadedMetadata={onLoadedMetadata} onTimeUpdate={onTimeUpdate} onPlay={() => setPlaying(true)} onPause={() => { setPlaying(false); setControls(true); }} onEnded={onEnded} />

      {!ready && !error && (
        <div className="absolute inset-0 grid place-items-center bg-black/40">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
        </div>
      )}

      {error && (
        <div className="absolute inset-0 grid place-items-center bg-black/85 p-6 text-center">
          <div>
            <p className="font-semibold">{dict.player.streamError}</p>
            <p className="mt-1 text-sm text-muted">{dict.player.streamErrorHint}</p>
            <button onClick={() => window.location.reload()} className="btn-primary mt-4">
              {dict.common.retry}
            </button>
          </div>
        </div>
      )}

      {ready && !playing && !ended && !error && (
        <button onClick={togglePlay} className="absolute inset-0 grid place-items-center" aria-label={dict.player.play}>
          <span className="grid h-16 w-16 place-items-center rounded-full bg-accent/90 text-white transition-transform hover:scale-105">
            <Play size={28} className="ml-1 fill-white" />
          </span>
        </button>
      )}

      {resumeAt !== null && (
        <div className="absolute left-3 top-16 z-20 flex items-center gap-3 rounded-card border border-border bg-elevated/95 px-3 py-2 text-sm backdrop-blur">
          <span>{fmt(dict.player.resumeFrom, { time: formatTime(resumeAt) })}</span>
          <button
            onClick={() => {
              const v = videoRef.current;
              if (v) v.currentTime = 0;
              setResumeAt(null);
            }}
            className="text-xs font-semibold text-accent-hover"
          >
            {dict.player.restart}
          </button>
        </div>
      )}

      {ended && (
        <div className="absolute inset-0 z-20 grid place-items-center bg-black/75 p-6 text-center">
          <div>
            {countdown !== null && nextHref ? (
              <>
                <p className="text-sm text-muted">{fmt(dict.player.autoplayIn, { n: countdown })}</p>
                <div className="mt-3 flex justify-center gap-2">
                  <button onClick={() => router.push(nextHref)} className="btn-primary">
                    {dict.player.next}
                  </button>
                  <button onClick={() => setCountdown(null)} className="btn-secondary">
                    {dict.player.cancel}
                  </button>
                </div>
              </>
            ) : (
              <button onClick={() => { const v = videoRef.current; if (v) { v.currentTime = 0; void v.play().catch(() => undefined); setEnded(false); } }} className="btn-primary">
                {dict.player.restart}
              </button>
            )}
          </div>
        </div>
      )}

      <div className={`absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 bg-gradient-to-b from-black/80 to-transparent p-3 transition-opacity ${controls ? "opacity-100" : "opacity-0"}`}>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{title}</p>
          <p className="truncate text-xs text-muted">{episodeTitle}</p>
        </div>
        <div className="flex shrink-0 gap-1">
          <button onClick={(e) => { e.stopPropagation(); onOpenEpisodes(); }} className="rounded-lg bg-black/50 p-2 text-white hover:bg-black/70" aria-label={dict.player.episodes}>
            <List size={18} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onToggleChat(); }} className="rounded-lg bg-black/50 p-2 text-white hover:bg-black/70" aria-label={dict.player.chat}>
            <MessageSquare size={18} />
          </button>
        </div>
      </div>

      {settingsOpen && (
        <div className="absolute bottom-20 right-3 z-20 w-64 rounded-card border border-border bg-elevated/95 p-3 text-sm backdrop-blur" onClick={(e) => e.stopPropagation()}>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">{dict.player.quality}</p>
          <div className="mt-1 flex flex-wrap gap-1">
            <button
              onClick={() => { if (hlsRef.current) hlsRef.current.currentLevel = -1; setLevelIdx(-1); }}
              aria-pressed={levelIdx === -1}
              className={`chip ${levelIdx === -1 ? "border-accent bg-accent/15 text-accent" : ""}`}
            >
              {dict.player.qualityAuto}
            </button>
            {levels.map((l) => (
              <button
                key={l.index}
                onClick={() => { if (hlsRef.current) hlsRef.current.currentLevel = l.index; setLevelIdx(l.index); }}
                aria-pressed={levelIdx === l.index}
                className={`chip ${levelIdx === l.index ? "border-accent bg-accent/15 text-accent" : ""}`}
              >
                {l.height}p
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted">{dict.player.speed}</p>
          <div className="mt-1 flex flex-wrap gap-1">
            {SPEEDS.map((s) => (
              <button
                key={s}
                onClick={() => { const v = videoRef.current; if (v) v.playbackRate = s; setSpeed(s); }}
                aria-pressed={speed === s}
                className={`chip ${speed === s ? "border-accent bg-accent/15 text-accent" : ""}`}
              >
                {s}×
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted">{dict.player.subtitles}</p>
          <p className="mt-1 text-xs text-muted">{dict.player.subtitlesUnavailable}</p>
        </div>
      )}

      <div className={`absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/90 to-transparent px-3 pb-3 pt-8 transition-opacity ${controls ? "opacity-100" : "opacity-0"}`}>
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={current}
          onChange={(e) => { const v = videoRef.current; if (v) v.currentTime = Number(e.target.value); }}
          aria-label="Seek"
          className="w-full"
          style={{ accentColor: "var(--color-accent)" }}
        />
        <div className="mt-2 flex items-center gap-2">
          <button onClick={togglePlay} aria-label={playing ? dict.player.pause : dict.player.play} className="text-white">
            {playing ? <Pause size={20} /> : <Play size={20} />}
          </button>
          <button onClick={() => seekBy(-10)} aria-label={dict.player.skipBack} className="hidden text-white sm:block">
            <SkipBack size={18} />
          </button>
          <button onClick={() => seekBy(10)} aria-label={dict.player.skipForward} className="hidden text-white sm:block">
            <SkipForward size={18} />
          </button>
          <button onClick={() => { const v = videoRef.current; if (!v) return; v.muted = !v.muted; setMuted(v.muted); }} aria-label={muted ? dict.player.unmute : dict.player.mute} className="text-white">
            {muted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => { const v = videoRef.current; if (!v) return; const val = Number(e.target.value); v.volume = val; v.muted = val === 0; setVolume(val); setMuted(val === 0); }}
            aria-label="Volume"
            className="hidden w-20 sm:block"
            style={{ accentColor: "var(--color-accent)" }}
          />
          <span className="text-xs tabular-nums text-white/90">
            {formatTime(current)} / {formatTime(duration)}
          </span>
          <span className="ml-auto" />
          <button onClick={() => setSettingsOpen((v) => !v)} aria-label={dict.player.settings} className="text-white">
            <Settings size={18} />
          </button>
          <button onClick={togglePip} aria-label={dict.player.pip} className="hidden text-white sm:block">
            <PictureInPicture2 size={18} />
          </button>
          <button onClick={toggleFullscreen} aria-label={fullscreen ? dict.player.exitFullscreen : dict.player.fullscreen} className="text-white">
            {fullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
}
