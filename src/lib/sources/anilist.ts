export interface AniListMeta {
  id: number;
  title: string;
  cover?: string;
  score?: number;
  year?: number;
  genres: string[];
}

const QUERY = `query ($search: String) {
  Page(perPage: 1) {
    media(search: $search, type: ANIME) {
      id
      title { romaji english }
      coverImage { large }
      averageScore
      seasonYear
      genres
    }
  }
}`;

export async function anilistLookup(title: string): Promise<AniListMeta | null> {
  try {
    const res = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query: QUERY, variables: { search: title } }),
      signal: AbortSignal.timeout(6000)
    });
    if (!res.ok) return null;
    const json: unknown = await res.json();
    const data = json as { data?: { Page?: { media?: unknown[] } } };
    const media = data.data?.Page?.media?.[0] as
      | { id: number; title?: { romaji?: string; english?: string }; coverImage?: { large?: string }; averageScore?: number; seasonYear?: number; genres?: string[] }
      | undefined;
    if (!media) return null;
    return {
      id: media.id,
      title: media.title?.english ?? media.title?.romaji ?? title,
      cover: media.coverImage?.large,
      score: media.averageScore ? Math.round(media.averageScore / 10) : undefined,
      year: media.seasonYear,
      genres: media.genres ?? []
    };
  } catch {
    return null;
  }
}
