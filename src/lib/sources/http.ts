import { safeFetch } from "./safe-fetch";

export const BROWSER_HEADERS: Record<string, string> = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "Accept-Language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7"
};

export async function fetchHtml(url: string, opts: { allowlist: string[]; timeoutMs?: number; headers?: Record<string, string> }): Promise<string> {
  const res = await safeFetch(url, {
    allowlist: opts.allowlist,
    timeoutMs: opts.timeoutMs ?? 9000,
    headers: { ...BROWSER_HEADERS, ...opts.headers },
    maxRedirects: 3,
    bodyCapBytes: 8 * 1024 * 1024
  });
  if (res.status >= 400) throw new Error(`HTTP ${res.status} untuk ${url}`);
  return res.body.toString("utf8");
}

function hostsOf(mirrors: string[]): string[] {
  return mirrors.map((m) => new URL(m).hostname.toLowerCase());
}

export async function fetchWithMirrors(
  mirrors: string[],
  pathOrUrl: string,
  opts?: { timeoutMs?: number; headers?: Record<string, string> }
): Promise<{ html: string; base: string; url: string }> {
  const hosts = hostsOf(mirrors);
  if (/^https?:\/\//i.test(pathOrUrl)) {
    const host = new URL(pathOrUrl).hostname.toLowerCase();
    if (!hosts.includes(host)) throw new Error("host target tidak diizinkan");
    const html = await fetchHtml(pathOrUrl, { allowlist: hosts, timeoutMs: opts?.timeoutMs, headers: opts?.headers });
    const base = mirrors.find((m) => new URL(m).hostname.toLowerCase() === host) ?? mirrors[0];
    return { html, base, url: pathOrUrl };
  }
  let lastErr: unknown;
  for (const base of mirrors) {
    try {
      const url = new URL(pathOrUrl, base).toString();
      const html = await fetchHtml(url, { allowlist: hosts, timeoutMs: opts?.timeoutMs, headers: opts?.headers });
      return { html, base, url };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("semua mirror gagal");
}

export async function extractM3u8(embedUrl: string): Promise<string | null> {
  const host = new URL(embedUrl).hostname.toLowerCase();
  const res = await safeFetch(embedUrl, {
    allowlist: [host],
    timeoutMs: 8000,
    headers: BROWSER_HEADERS,
    bodyCapBytes: 4 * 1024 * 1024
  });
  if (res.status >= 400) return null;
  const text = res.body.toString("utf8");
  const m = text.match(/https?:\\?\/\\?\/[^"'\s<>]+?\.m3u8[^"'\s<>]*/i);
  if (m) return m[0].replace(/\\\//g, "/");
  const file = text.match(/"file"\s*:\s*"([^"]+)"/i);
  if (file) return file[1].replace(/\\\//g, "/");
  return null;
}

export function absUrl(base: string, href: string | undefined): string {
  if (!href) return "";
  try {
    return new URL(href, base).toString();
  } catch {
    return href;
  }
}

export function parseNumber(s: string): number {
  const m = s.match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : 0;
}

export function uniqueBy<T>(arr: T[], key: (x: T) => string): T[] {
  const seen = new Set<string>();
  return arr.filter((x) => {
    const k = key(x);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function dedupeEpisodes(list: LiveEpisode[]): LiveEpisode[] {
  return uniqueBy(list, (e) => e.url || `${e.number}`).sort((a, b) => a.number - b.number);
}
