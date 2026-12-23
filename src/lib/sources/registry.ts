import { createAnichinAdapter } from "./parsers/anichin";
import { createKomikcastAdapter } from "./parsers/komikcast";
import { createKomikuAdapter } from "./parsers/komiku";
import { createOtakudesuAdapter } from "./parsers/otakudesu";
import { createSamehadakuAdapter } from "./parsers/samehadaku";
import { createShinigamiAdapter } from "./parsers/shinigami";
import { createVoratoonAdapter } from "./parsers/voratoon";
import type { MediaKind, SourceAdapter, SourceId, SourceServer } from "./types";

function envList(key: string, fallback: string[]): string[] {
  const raw = process.env[key];
  if (!raw) return fallback;
  const list = raw.split(",").map((s) => s.trim()).filter(Boolean);
  return list.length ? list : fallback;
}

function order(key: string, fallback: SourceId[]): SourceId[] {
  const raw = process.env[key];
  if (!raw) return fallback;
  const list = raw.split(",").map((s) => s.trim()).filter((s): s is SourceId => s.length > 0);
  return list.length ? list : fallback;
}

let adapters: SourceAdapter[] | null = null;

export function getAdapters(): SourceAdapter[] {
  if (adapters) return adapters;
  adapters = [
    createOtakudesuAdapter(envList("OTAKUDESU_MIRRORS", ["https://otakudesu.best", "https://otakudesu.cloud", "https://otakudesu.ltd", "https://otakudesu.cam"])),
    createSamehadakuAdapter(envList("SAMEHADAKU_MIRRORS", ["https://samehadaku.vip", "https://samehadaku.now", "https://samehadaku.li"])),
    createAnichinAdapter(envList("ANICHIN_MIRRORS", ["https://anichin.cafe", "https://anichin.tv", "https://anichin.co", "https://anichin.help", "https://anichin.asia"])),
    createKomikcastAdapter(envList("KOMIKCAST_MIRRORS", ["https://komikcast.cz", "https://komikcast.lol", "https://komikcast.me", "https://komikcast.com"])),
    createKomikuAdapter(envList("KOMIKU_MIRRORS", ["https://komiku.org"])),
    createShinigamiAdapter(envList("SHINIGAMI_MIRRORS", ["https://shinigami.id"])),
    createVoratoonAdapter(envList("VORATOON_MIRRORS", ["https://v1.voratoon.com"]))
  ];
  return adapters;
}

export function getAdapter(id: string): SourceAdapter | undefined {
  return getAdapters().find((a) => a.id === id);
}

export function getServers(): SourceServer[] {
  const videoOrder = order("SOURCE_ORDER_VIDEO", ["otakudesu", "samehadaku", "anichin"]);
  const comicOrder = order("SOURCE_ORDER_COMIC", ["komikcast", "komiku", "shinigami", "voratoon"]);
  const servers: SourceServer[] = [];
  const push = (kind: MediaKind, ids: SourceId[]) => {
    ids.forEach((id, i) => {
      const a = getAdapter(id);
      if (!a || a.kind !== kind) return;
      servers.push({ id, name: a.name, label: `Server ${i + 1}`, kind, baseUrls: a.baseUrls });
    });
  };
  push("video", videoOrder);
  push("comic", comicOrder);
  return servers;
}

export function getServerById(id: string): SourceServer | undefined {
  return getServers().find((s) => s.id === id);
}
