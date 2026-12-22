"use client";

import { useEffect, useState } from "react";
import { NakamaMark } from "@/components/brand";
import { useI18n } from "@/components/locale-provider";

export function SettingsClient() {
  const { dict } = useI18n();
  const [autoplay, setAutoplay] = useState(true);
  const [readerMode, setReaderMode] = useState("webtoon");

  useEffect(() => {
    try {
      const a = window.localStorage.getItem("nakama:autoplay");
      if (a === "0") setAutoplay(false);
      const m = window.localStorage.getItem("nakama:readerMode");
      if (m) setReaderMode(m);
    } catch {}
  }, []);

  function saveAutoplay(v: boolean) {
    setAutoplay(v);
    try {
      window.localStorage.setItem("nakama:autoplay", v ? "1" : "0");
    } catch {}
  }

  function saveMode(v: string) {
    setReaderMode(v);
    try {
      window.localStorage.setItem("nakama:readerMode", v);
    } catch {}
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="card p-4">
        <h2 className="text-sm font-semibold">{dict.settings.player}</h2>
        <label className="mt-3 flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={autoplay} onChange={(e) => saveAutoplay(e.target.checked)} className="accent-[var(--color-accent)]" />
          {dict.settings.autoplay}
        </label>
        <p className="mt-3 text-[11px] text-muted">{dict.settings.saved}</p>
      </div>
      <div className="card p-4">
        <h2 className="text-sm font-semibold">{dict.settings.reader}</h2>
        <label className="mt-3 flex flex-col gap-1 text-xs text-muted">
          {dict.settings.defaultMode}
          <select value={readerMode} onChange={(e) => saveMode(e.target.value)} className="field mt-1">
            <option value="webtoon">{dict.reader.webtoon}</option>
            <option value="single">{dict.reader.single}</option>
            <option value="double">{dict.reader.double}</option>
            <option value="doubleRtl">{dict.reader.doubleRtl}</option>
          </select>
        </label>
        <p className="mt-3 text-[11px] text-muted">{dict.settings.saved}</p>
      </div>
    </div>
  );
}

export function LogoImg() {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="flex h-28 items-center gap-3 rounded-card border border-border bg-surface px-4">
        <NakamaMark size={64} />
        <span className="text-2xl font-black italic tracking-tight">Nakama</span>
      </div>
    );
  }
  return <img src="/logo.png" alt="Nakama" className="h-28 w-auto rounded-card bg-white p-3" onError={() => setFailed(true)} />;
}
