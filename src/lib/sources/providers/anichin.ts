import * as cheerio from "cheerio";
import { safeFetch } from "../safe-fetch";
import { sanitizeHtml } from "../sanitize";
import type { ChapterRef, SearchHit, SourceAdapter, StreamSource, TitleDetail } from "../types";

function hostOf(u: string): string {
  try {
    return new URL(u).hostname;
  } catch {
    return "";
  }
}

export function parseSearchHtml(html: string, baseUrl: string): SearchHit[] {
  const $ = cheerio.load(html);
  const hits: SearchHit[] = [];
  $(".listupd .bs .bsx").each((_, el) => {
    const a = $(el).find("a").first();
    const href = a.attr("href");
    const title = $(el).find(".tt").text().trim() || a.attr("title")?.trim() || "";
    const cover = $(el).find("img").attr("src") ?? undefined;
    if (!href || !title) return;
    hits.push({
      id: href.replace(baseUrl, "").replace(/^\/+/, ""),
      title,
      cover,
      url: new URL(href, baseUrl).toString()
    });
  });
  return hits;
}

export function parseChaptersHtml(html: string, baseUrl: string): ChapterRef[] {
  const $ = cheerio.load(html);
  const out: ChapterRef[] = [];
  $("#chapterlist li").each((_, el) => {
    const a = $(el).find("a").first();
    const href = a.attr("href");
    const title = a.text().trim();
    if (!href) return;
    const m = title.match(/chapter\s*([\d.]+)/i);
    out.push({ id: href, number: Number(m?.[1] ?? 0), title, url: new URL(href, baseUrl).toString() });
  });
  return out;
}

export function createAnichinAdapter(mirrors: string[]): SourceAdapter {
  const embedHosts = (process.env.EMBED_HOSTS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  async function fetchHtml(path: string): Promise<{ html: string; base: string }> {
    let last: unknown;
    for (const mirror of mirrors) {
      try {
        const res = await safeFetch(new URL(path, mirror).toString(), {
          allowlist: [hostOf(mirror)],
          timeoutMs: 10000
        });
        if (res.status >= 400) throw new Error(`status ${res.status}`);
        return { html: res.body.toString("utf8"), base: mirror };
      } catch (err) {
        last = err;
      }
    }
    throw last instanceof Error ? last : new Error("all mirrors failed");
  }

  return {
    id: "anichin",
    kind: "video",
    languages: ["id", "en"],
    baseUrl: mirrors[0] ?? "",

    async search(q, page) {
      const { html, base } = await fetchHtml(`/?s=${encodeURIComponent(q)}&page=${page}`);
      return parseSearchHtml(html, base);
    },

    async getTitle(externalId) {
      const { html, base } = await fetchHtml(`/${externalId.replace(/^\/+/, "")}`);
      const $ = cheerio.load(html);
      const title = $("h1.entry-title").text().trim() || $("h1").first().text().trim();
      const synopsis = sanitizeHtml($(".entry-content[itemprop='description']").html() ?? $(".entry-content").first().html() ?? "");
      const cover = $(".thumb img").attr("src");
      return { id: externalId, title, synopsis, cover, chapters: parseChaptersHtml(html, base) } satisfies TitleDetail;
    },

    async getChapters(externalId) {
      const { html, base } = await fetchHtml(`/${externalId.replace(/^\/+/, "")}`);
      return parseChaptersHtml(html, base);
    },

    async resolveStream(ref) {
      if (!ref.url || !embedHosts.length) return [];
      const res = await safeFetch(ref.url, { allowlist: embedHosts, timeoutMs: 10000 });
      const text = res.body.toString("utf8");
      const m = text.match(/https?:\/\/[^"'\s]+?\.m3u8[^"'\s]*/);
      if (!m) return [];
      return [{ url: m[0], quality: "auto" }] satisfies StreamSource[];
    }
  };
}
