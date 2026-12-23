import { cached } from "./cache";
import { getAdapter, getServers } from "./registry";
import type { LiveSearchItem, MediaKind } from "./types";

export async function aggregateSearch(query: string, kind?: MediaKind, perSource = 6): Promise<LiveSearchItem[]> {
  const q = query.trim();
  if (!q) return [];
  return cached(`search:${kind ?? "all"}:${q}`, 2 * 60_000, async () => {
    const servers = getServers().filter((s) => !kind || s.kind === kind);
    const results = await Promise.allSettled(
      servers.map(async (s) => {
        const a = getAdapter(s.id);
        if (!a) return [];
        const items = await a.search(q);
        return items.slice(0, perSource).map((it) => ({ ...it, sourceLabel: s.label }));
      })
    );
    const flat = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
    const needle = q.toLowerCase();
    return flat.sort((a, b) => {
      const ax = a.title.toLowerCase().includes(needle) ? 0 : 1;
      const bx = b.title.toLowerCase().includes(needle) ? 0 : 1;
      if (ax !== bx) return ax - bx;
      return (a.sourceLabel ?? "").localeCompare(b.sourceLabel ?? "");
    });
  });
}

export async function aggregateLatest(kind: MediaKind, page = 1): Promise<LiveSearchItem[]> {
  return cached(`latest:${kind}:${page}`, 3 * 60_000, async () => {
    const servers = getServers().filter((s) => s.kind === kind);
    const results = await Promise.allSettled(
      servers.map(async (s) => {
        const a = getAdapter(s.id);
        if (!a) return [];
        const items = await a.latest(page);
        return items.slice(0, 18).map((it) => ({ ...it, sourceLabel: s.label }));
      })
    );
    const flat = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
    const seen = new Set<string>();
    return flat.filter((it) => {
      const k = it.url;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  });
}
