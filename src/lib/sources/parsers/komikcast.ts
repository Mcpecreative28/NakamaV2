import * as cheerio from "cheerio";
import { absUrl, dedupeEpisodes, fetchWithMirrors, parseNumber, uniqueBy } from "../http";
import type { LiveEpisode, LivePage, LiveSearchItem, LiveTitleDetail, SourceAdapter } from "../types";

const ID = "komikcast" as const;

export function createKomikcastAdapter(mirrors: string[]): SourceAdapter {
  function cards(html: string, base: string): LiveSearchItem[] {
    const $ = cheerio.load(html);
    const out: LiveSearchItem[] = [];
    $(".list-update_item, .bixbox .list-update_item, .komikcast-item").each((_, el) => {
      const a = $(el).find(".list-update_item-info h3 a, h3 a, a").first();
      const href = a.attr("href");
      const title = a.text().trim();
      if (!href || !title) return;
      const img = $(el).find(".list-update_item-image img, img").first().attr("src");
      out.push({ source: ID, id: href, url: absUrl(base, href), title, cover: img ? absUrl(base, img) : undefined });
    });
    return uniqueBy(out, (x) => x.url);
  }

  return {
    id: ID,
    name: "Komikcast",
    kind: "comic",
    baseUrls: mirrors,

    async search(query) {
      const { html, base } = await fetchWithMirrors(mirrors, `/?s=${encodeURIComponent(query)}`);
      return cards(html, base);
    },

    async latest(page) {
      const { html, base } = await fetchWithMirrors(mirrors, page > 1 ? `/manga/page/${page}/` : "/manga/");
      return cards(html, base);
    },

    async getDetail(idOrUrl) {
      const { html, base, url } = await fetchWithMirrors(mirrors, idOrUrl);
      const $ = cheerio.load(html);
      const title = $("h1.entry-title").first().text().trim() || $(".komik-info h1").first().text().trim();
      const synopsis = $(".entry-content[itemprop='description'], .entry-content, .sinopsis").first().text().trim();
      const meta: Record<string, string> = {};
      $(".manga-info p, .infozingle p, .komik-info p").each((_, el) => {
        const line = $(el).text();
        const idx = line.indexOf(":");
        if (idx < 0) return;
        const k = line.slice(0, idx).trim().toLowerCase();
        const v = line.slice(idx + 1).trim();
        if (k && v) meta[k] = v;
      });
      const episodes: LiveEpisode[] = [];
      $(".chapter-list .chapter-item a, #chapterlist a, .eplister ul li a, .eps a").each((_, el) => {
        const href = $(el).attr("href");
        const epTitle = $(el).text().trim();
        if (!href || !epTitle) return;
        episodes.push({ number: parseNumber(epTitle), title: epTitle, url: absUrl(base, href) });
      });
      const cover = $(".thumb img, .komik-info img").first().attr("src");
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
      $("#readerarea img, .main-reading-area img, .chapter-image img").each((_, el) => {
        const src = $(el).attr("src") ?? $(el).attr("data-src");
        if (src) pages.push({ index: pages.length + 1, url: absUrl(base, src) });
      });
      return pages;
    }
  };
}
