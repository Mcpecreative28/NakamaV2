import * as cheerio from "cheerio";
import { absUrl, dedupeEpisodes, fetchWithMirrors, parseNumber, uniqueBy } from "../http";
import type { LiveEpisode, LivePage, LiveSearchItem, LiveTitleDetail, SourceAdapter } from "../types";

const ID = "shinigami" as const;

interface ShinigamiJson {
  manga_id?: string | number;
  title?: string;
  thumbnail?: string;
  slug?: string;
}

function cardsFromJson(raw: string, base: string): LiveSearchItem[] | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    const arr = Array.isArray(parsed)
      ? parsed
      : Array.isArray((parsed as { data?: unknown }).data)
        ? (parsed as { data: unknown[] }).data
        : null;
    if (!arr) return null;
    return arr
      .map((x) => x as ShinigamiJson)
      .filter((x) => x.title)
      .map((x) => {
        const key = String(x.slug ?? x.manga_id ?? "");
        const href = x.slug ? `/comic/${x.slug}/` : `/comic/${key}/`;
        return {
          source: ID,
          id: href,
          url: absUrl(base, href),
          title: String(x.title),
          cover: x.thumbnail ? absUrl(base, x.thumbnail) : undefined
        } satisfies LiveSearchItem;
      });
  } catch {
    return null;
  }
}

export function createShinigamiAdapter(mirrors: string[]): SourceAdapter {
  function cardsHtml(html: string, base: string): LiveSearchItem[] {
    const $ = cheerio.load(html);
    const out: LiveSearchItem[] = [];
    $(".comic-item, .list-comic .item, .bs .bsx, .bixbox .item").each((_, el) => {
      const a = $(el).find("a").first();
      const href = a.attr("href");
      const title = $(el).find(".title, h3, .tt").first().text().trim() || a.attr("title")?.trim() || "";
      if (!href || !title) return;
      const img = $(el).find("img").attr("src");
      out.push({ source: ID, id: href, url: absUrl(base, href), title, cover: img ? absUrl(base, img) : undefined });
    });
    return uniqueBy(out, (x) => x.url);
  }

  return {
    id: ID,
    name: "Shinigami",
    kind: "comic",
    baseUrls: mirrors,

    async search(query) {
      try {
        const { html, base } = await fetchWithMirrors(mirrors, `/api/manga?search=${encodeURIComponent(query)}`);
        const fromJson = cardsFromJson(html, base);
        if (fromJson && fromJson.length) return fromJson;
      } catch {}
      const { html, base } = await fetchWithMirrors(mirrors, `/?s=${encodeURIComponent(query)}`);
      return cardsHtml(html, base);
    },

    async latest(page) {
      const { html, base } = await fetchWithMirrors(mirrors, page > 1 ? `/manga/page/${page}/` : "/manga/");
      return cardsHtml(html, base);
    },

    async getDetail(idOrUrl) {
      const { html, base, url } = await fetchWithMirrors(mirrors, idOrUrl);
      const $ = cheerio.load(html);
      const title = $("h1.entry-title").first().text().trim() || $(".comic-title, .title h1").first().text().trim();
      const synopsis = $(".synopsis, .entry-content, .desc").first().text().trim();
      const meta: Record<string, string> = {};
      $(".info p, .infozingle p, .manga-info p").each((_, el) => {
        const line = $(el).text();
        const idx = line.indexOf(":");
        if (idx < 0) return;
        const k = line.slice(0, idx).trim().toLowerCase();
        const v = line.slice(idx + 1).trim();
        if (k && v) meta[k] = v;
      });
      const episodes: LiveEpisode[] = [];
      $(".chapter-list a, #chapter-list a, .eplister a, .chapters a").each((_, el) => {
        const href = $(el).attr("href");
        const epTitle = $(el).text().trim();
        if (!href || !epTitle) return;
        episodes.push({ number: parseNumber(epTitle), title: epTitle, url: absUrl(base, href) });
      });
      const cover = $(".cover img, .thumb img, .comic-cover img").first().attr("src");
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
        year: meta["rilis"] ? Number((meta["rilis"].match(/\d{4}/) ?? [])[0]) : undefined,
        episodes: dedupeEpisodes(episodes),
        meta
      } satisfies LiveTitleDetail;
    },

    async resolvePages(chapterUrl) {
      const { html, base } = await fetchWithMirrors(mirrors, chapterUrl);
      const $ = cheerio.load(html);
      const pages: LivePage[] = [];
      $("#readerarea img, .chapter-image img, .reading-content img, .entry-content img").each((_, el) => {
        const src = $(el).attr("src") ?? $(el).attr("data-src");
        if (src) pages.push({ index: pages.length + 1, url: absUrl(base, src) });
      });
      return pages;
    }
  };
}
