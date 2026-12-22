export interface ProgressEntry {
  slug: string;
  chapter: number;
  position: number;
  page?: number;
  completed?: boolean;
  updatedAt: number;
}

export interface Guest {
  id: string;
  name: string;
}

const PROGRESS_KEY = "nakama:progress";
const BOOKMARK_KEY = "nakama:bookmarks";
const GUEST_KEY = "nakama:guest";

export function getProgressMap(): Record<string, ProgressEntry> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? (parsed as Record<string, ProgressEntry>) : {};
  } catch {
    return {};
  }
}

export function getProgress(slug: string): ProgressEntry | undefined {
  return getProgressMap()[slug];
}

export function saveProgress(entry: ProgressEntry): void {
  if (typeof window === "undefined") return;
  const map = getProgressMap();
  const prev = map[entry.slug];
  if (prev && prev.updatedAt > entry.updatedAt) return;
  map[entry.slug] = entry;
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  } catch {}
}

export function removeProgress(slug: string): void {
  if (typeof window === "undefined") return;
  const map = getProgressMap();
  delete map[slug];
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  } catch {}
}

export function clearProgress(): void {
  if (typeof window !== "undefined") window.localStorage.removeItem(PROGRESS_KEY);
}

export function getBookmarks(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BOOKMARK_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export function toggleBookmark(slug: string): boolean {
  const list = getBookmarks();
  const next = list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug];
  try {
    window.localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
  } catch {}
  return next.includes(slug);
}

export function getGuest(): Guest {
  if (typeof window === "undefined") return { id: "server", name: "Tamu" };
  try {
    const raw = window.localStorage.getItem(GUEST_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        const g = parsed as Partial<Guest>;
        if (typeof g.id === "string" && typeof g.name === "string") return { id: g.id, name: g.name };
      }
    }
  } catch {}
  const g: Guest = { id: crypto.randomUUID(), name: `Tamu ${Math.random().toString(16).slice(2, 6)}` };
  try {
    window.localStorage.setItem(GUEST_KEY, JSON.stringify(g));
  } catch {}
  return g;
}
