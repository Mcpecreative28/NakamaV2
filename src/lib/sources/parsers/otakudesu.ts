import * as cheerio from "cheerio";
import { absUrl, dedupeEpisodes, extractM3u8, fetchWithMirrors, parseNumber, uniqueBy } from "../http";
import type { LiveEpisode, LiveSearchItem, LiveStream, LiveTitleDetail, SourceAdapter } from "../types";

const ID = "otakudesu" as const;

export function createOtakudesuAdapter(mirrors: string[]): SourceAdapter {
  function cards(html: string, base: string): LiveSearchItem[] {
    const $ = cheerio.load(html);
    const out: LiveSearchItem[] = [];

    $(".chivsrc li").each((_, el) => {
      const a = $(el).find("h2 a").first();
      const href = a.attr("href");
      const title = a.text().trim();
      if (!href || !title) return;
      const img = $(el).find("img").attr("src");
      out.push({ source: ID, id: href, url: absUrl(base, href), title, cover: img ? absUrl(base, img) : undefined });
    });

    $(".venz .detpost, .rseries .rapi, .venz ul li").each((_, el) => {
      const a = $(el).find("h2 a, .lch a, a").first();
      const href = a.attr("href");
      const title = a.text().trim() || $(el).find(".lch").text().trim();
      if (!href || !title) return;
      const img = $(el).find("img").attr("src");
      out.push({ source: ID, id: href, url: absUrl(base, href), title, cover: img ? absUrl(base, img) : undefined });
    });

    return uniqueBy(out, (x) => x.url);
  }

  return {
    id: ID,
    name: "Otakudesu",
    kind: "video",
    baseUrls: mirrors,

    async search(query) {
      const { html, base } = await fetchWithMirrors(mirrors, `/?s=${encodeURIComponent(query)}&post_type=anime`);
      return cards(html, base);
    },

    async latest(page) {
      const { html, base } = await fetchWithMirrors(mirrors, page > 1 ? `/ongoing-anime/page/${page}/` : "/ongoing-anime/");
      return cards(html, base);
    },

    async getDetail(idOrUrl) {
      const { html, base, url } = await fetchWithMirrors(mirrors, idOrUrl);
      const $ = cheerio.load(html);
      const title = $(".jdlrx h1").first().text().trim() || $("h1.entry-title").first().text().trim();
      const synopsis = $(".sinopc").first().text().replace(/^Sinopsis\s*:\s*/i, "").trim();
      const meta: Record<string, string> = {};
      $(".infozingle p").each((_, el) => {
        const line = $(el).text();
        const idx = line.indexOf(":");
        if (idx < 0) return;
        const k = line.slice(0, idx).trim().toLowerCase();
        const v = line.slice(idx + 1).trim();
        if (k && v) meta[k] = v;
      });
      const episodes: LiveEpisode[] = [];
      $(".episodelist ul li").each((_, el) => {
        const a = $(el).find("a").first();
        const href = a.attr("href");
        const epTitle = a.text().trim();
        if (!href || !epTitle) return;
        episodes.push({
          number: parseNumber(epTitle),
          title: epTitle,
          url: absUrl(base, href),
          date: $(el).find(".zeebr").text().trim() || undefined
        });
      });
      const cover = $(".fotoanime img").attr("src") ?? $(".thumb img").attr("src");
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
        year: meta["tanggal rilis"] ? Number((meta["tanggal rilis"].match(/\d{4}/) ?? [])[0]) : undefined,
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
