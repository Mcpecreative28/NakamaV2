import * as cheerio from "cheerio";
import { absUrl, dedupeEpisodes, extractM3u8, fetchWithMirrors, parseNumber, uniqueBy } from "../http";
import type { LiveEpisode, LiveSearchItem, LiveStream, LiveTitleDetail, SourceAdapter } from "../types";

const ID = "anichin" as const;

export function parseAnichinCards(html: string, base: string): LiveSearchItem[] {
  const $ = cheerio.load(html);
  const out: LiveSearchItem[] = [];
  $(".listupd .bs .bsx, .listupd .bsx, .bixbox .bs .bsx").each((_, el) => {
    const a = $(el).find("a").first();
    const href = a.attr("href");
    const title = $(el).find(".tt").text().trim() || a.attr("title")?.trim() || "";
    if (!href || !title) return;
    const img = $(el).find("img").attr("src");
    out.push({ source: ID, id: href, url: absUrl(base, href), title, cover: img ? absUrl(base, img) : undefined });
  });
  return uniqueBy(out, (x) => x.url);
}

export function parseAnichinDetail(html: string, base: string, url: string): LiveTitleDetail {
  const $ = cheerio.load(html);
  const title = $("h1.entry-title").first().text().trim() || $("h1").first().text().trim();
  const synopsis = $(".entry-content[itemprop='description'], .entry-content").first().text().trim();
  const meta: Record<string, string> = {};
  $(".spe p, .infozingle p").each((_, el) => {
    const line = $(el).text();
    const idx = line.indexOf(":");
    if (idx < 0) return;
    const k = line.slice(0, idx).trim().toLowerCase();
    const v = line.slice(idx + 1).trim();
    if (k && v) meta[k] = v;
  });
  const episodes: LiveEpisode[] = [];
  $("#chapterlist li a, .episodelist li a, .eplister li a").each((_, el) => {
    const href = $(el).attr("href");
    const epTitle = $(el).text().trim();
    if (!href || !epTitle) return;
    episodes.push({ number: parseNumber(epTitle), title: epTitle, url: absUrl(base, href) });
  });
  const cover = $(".thumb img, .fotoanime img").first().attr("src");
  return {
    source: ID,
    id: url,
    url,
    title,
    synopsis,
    cover: cover ? absUrl(base, cover) : undefined,
    status: meta["status"],
    score: meta["rating"] ? Number(meta["rating"]) : undefined,
    genres: meta["genre"]?.split(",").map((s) => s.trim()).filter(Boolean),
    year: meta["dirilis"] ? Number((meta["dirilis"].match(/\d{4}/) ?? [])[0]) : undefined,
    episodes: dedupeEpisodes(episodes),
    meta
  };
}

export function createAnichinAdapter(mirrors: string[]): SourceAdapter {
  return {
    id: ID,
    name: "Anichin",
    kind: "video",
    baseUrls: mirrors,

    async search(query) {
      const { html, base } = await fetchWithMirrors(mirrors, `/?s=${encodeURIComponent(query)}`);
      return parseAnichinCards(html, base);
    },

    async latest(page) {
      const { html, base } = await fetchWithMirrors(mirrors, page > 1 ? `/page/${page}/` : "/");
      return parseAnichinCards(html, base);
    },

    async getDetail(idOrUrl) {
      const { html, base, url } = await fetchWithMirrors(mirrors, idOrUrl);
      return parseAnichinDetail(html, base, url);
    },

    async resolveStream(episodeUrl) {
      const { html, base } = await fetchWithMirrors(mirrors, episodeUrl);
      const $ = cheerio.load(html);
      const iframes = new Set<string>();
      $("iframe").each((_, el) => {
        const src = $(el).attr("src") ?? $(el).attr("data-src");
        if (src) iframes.add(absUrl(base, src));
      });
      const streams: LiveStream[] = [];
      for (const iframe of iframes) {
        try {
          const m3u8 = await extractM3u8(iframe);
          if (m3u8) streams.push({ url: m3u8, quality: "auto", provider: new URL(iframe).hostname, headers: { Referer: iframe } });
        } catch {}
      }
      return streams;
    }
  };
}
