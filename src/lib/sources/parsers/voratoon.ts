import { absUrl, dedupeEpisodes, fetchWithMirrors, parseNumber, uniqueBy } from "../http";
import type { LiveEpisode, LivePage, LiveSearchItem, LiveTitleDetail, SourceAdapter } from "../types";

const ID = "voratoon" as const;

function extractRsc(html: string): string {
  const chunks: string[] = [];
  const re = /self\.__next_f\.push\(\[1,\s*"((?:[^"\\]|\\.)*)"\]\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    try {
      chunks.push(JSON.parse(`"${m[1]}"`) as string);
    } catch {
      chunks.push(m[1]);
    }
  }
  return chunks.join("\n");
}

function matchAll(re: RegExp, text: string): RegExpExecArray[] {
  const out: RegExpExecArray[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) out.push(m);
  return out;
}

export function createVoratoonAdapter(mirrors: string[]): SourceAdapter {
  function itemsFromRsc(html: string, base: string): LiveSearchItem[] {
    const text = extractRsc(html);
    const titles = matchAll(/"title"\s*:\s*"([^"]+)"/g, text);
    const slugs = matchAll(/"slug"\s*:\s*"([^"]+)"/g, text);
    const covers = matchAll(/"cover"\s*:\s*"([^"]+)"/g, text);
    const out: LiveSearchItem[] = [];
    const n = Math.min(titles.length, slugs.length);
    for (let i = 0; i < n; i++) {
      const slug = slugs[i][1];
      if (!slug || slug.length < 2) continue;
      out.push({
        source: ID,
        id: `/series/${slug}`,
        url: absUrl(base, `/series/${slug}`),
        title: titles[i][1],
        cover: covers[i] ? absUrl(base, covers[i][1]) : undefined
      });
    }
    return uniqueBy(out, (x) => x.url);
  }

  return {
    id: ID,
    name: "Voratoon",
    kind: "comic",
    baseUrls: mirrors,

    async search(query) {
      const { html, base } = await fetchWithMirrors(mirrors, `/search?q=${encodeURIComponent(query)}`);
      return itemsFromRsc(html, base);
    },

    async latest(page) {
      const { html, base } = await fetchWithMirrors(mirrors, page > 1 ? `/page/${page}` : "/");
      return itemsFromRsc(html, base);
    },

    async getDetail(idOrUrl) {
      const { html, base, url } = await fetchWithMirrors(mirrors, idOrUrl);
      const text = extractRsc(html);
      const title = (text.match(/"title"\s*:\s*"([^"]+)"/) ?? [])[1] ?? "";
      const synopsis = (text.match(/"synopsis"\s*:\s*"([^"]+)"/) ?? [])[1] ?? "";
      const cover = (text.match(/"cover"\s*:\s*"([^"]+)"/) ?? [])[1];
      const chapterNums = matchAll(/"chapter_number"\s*:\s*(\d+)/g, text);
      const chapterSlugs = matchAll(/"slug"\s*:\s*"([^"]+)"/g, text);
      const episodes: LiveEpisode[] = [];
      for (let i = 0; i < chapterNums.length; i++) {
        const num = Number(chapterNums[i][1]);
        const slug = chapterSlugs[i]?.[1];
        if (!slug) continue;
        episodes.push({ number: num, title: `Chapter ${num}`, url: absUrl(base, `/chapter/${slug}`) });
      }
      return {
        source: ID,
        id: url,
        url,
        title,
        synopsis,
        cover: cover ? absUrl(base, cover) : undefined,
        episodes: dedupeEpisodes(episodes)
      } satisfies LiveTitleDetail;
    },

    async resolvePages(chapterUrl) {
      const { html, base } = await fetchWithMirrors(mirrors, chapterUrl);
      const text = extractRsc(html);
      const urls = matchAll(/"(?:image_url|url)"\s*:\s*"(https?:\/\/[^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/gi, text);
      const pages: LivePage[] = [];
      for (const u of urls) {
        const clean = u[1].replace(/\\\//g, "/");
        if (!pages.some((p) => p.url === clean)) pages.push({ index: pages.length + 1, url: absUrl(base, clean) });
      }
      return pages;
    }
  };
}
