import * as cheerio from "cheerio";
import { absUrl, dedupeEpisodes, extractM3u8, fetchWithMirrors, parseNumber, uniqueBy } from "../http";
import type { LiveEpisode, LiveSearchItem, LiveStream, LiveTitleDetail, SourceAdapter } from "../types";

const ID = "samehadaku" as const;

export function createSamehadakuAdapter(mirrors: string[]): SourceAdapter {
  function cards(html: string, base: string): LiveSearchItem[] {
    const $ = cheerio.load(html);
    const out: LiveSearchItem[] = [];
    $(".animepost, .detpost, .bs .bsx, .bixbox .animepost, .listupd .bs .bsx").each((_, el) => {
      const a = $(el).find("a").first();
      const href = a.attr("href");
      const title = $(el).find(".tt, h2, h3, .title").first().text().trim() || a.attr("title")?.trim() || "";
      if (!href || !title) return;
      const img = $(el).find("img").attr("src");
      out.push({ source: ID, id: href, url: absUrl(base, href), title, cover: img ? absUrl(base, img) : undefined });
    });
    return uniqueBy(out, (x) => x.url);
  }

  return {
    id: ID,
    name: "Samehadaku",
    kind: "video",
    baseUrls: mirrors,

    async search(query) {
      const { html, base } = await fetchWithMirrors(mirrors, `/?s=${encodeURIComponent(query)}`);
      return cards(html, base);
    },

    async latest(page) {
      const { html, base } = await fetchWithMirrors(mirrors, page > 1 ? `/list-anime/${page}/` : "/");
      return cards(html, base);
    },

    async getDetail(idOrUrl) {
      const { html, base, url } = await fetchWithMirrors(mirrors, idOrUrl);
      const $ = cheerio.load(html);
      const title = $("h1.entry-title").first().text().trim() || $(".infoanime h1").first().text().trim();
      const synopsis = $(".entry-content[itemprop='description'], .sinopc, .desc").first().text().trim();
      const meta: Record<string, string> = {};
      $(".infozingle p, .infoanime .infox p").each((_, el) => {
        const line = $(el).text();
        const idx = line.indexOf(":");
        if (idx < 0) return;
        const k = line.slice(0, idx).trim().toLowerCase();
        const v = line.slice(idx + 1).trim();
        if (k && v) meta[k] = v;
      });
      const episodes: LiveEpisode[] = [];
      $(".lsteps ul li a, .eplister ul li a, .episodelist ul li a, .lstepsiode ul li a").each((_, el) => {
        const href = $(el).attr("href");
        const epTitle = $(el).text().trim() || $(el).find(".lch").text().trim();
        if (!href || !epTitle) return;
        episodes.push({ number: parseNumber(epTitle), title: epTitle, url: absUrl(base, href) });
      });
      const cover = $(".thumb img, .infoanime img").first().attr("src");
      return {
        source: ID,
        id: url,
        url,
        title,
        synopsis,
        cover: cover ? absUrl(base, cover) : undefined,
        status: meta["status"],
        score: meta["skor"] ? Number(meta["skor"]) : undefined,
        genres: meta["genre"]?.split(",").map((s) => s.trim()).filter(Boolean),
        year: meta["rilis"] ? Number((meta["rilis"].match(/\d{4}/) ?? [])[0]) : undefined,
        episodes: dedupeEpisodes(episodes),
        meta
      } satisfies LiveTitleDetail;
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
