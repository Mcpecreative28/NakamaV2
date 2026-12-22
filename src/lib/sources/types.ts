export type MediaKind = "video" | "comic";
export type Lang = "id" | "en" | "ja" | "zh";

export type SourceId =
  | "otakudesu"
  | "samehadaku"
  | "anichin"
  | "komikcast"
  | "komiku"
  | "shinigami"
  | "voratoon";

export interface LiveSearchItem {
  source: SourceId;
  sourceLabel?: string;
  id: string;
  url: string;
  title: string;
  cover?: string;
  type?: string;
  year?: number;
  score?: number;
}

export interface LiveEpisode {
  number: number;
  title: string;
  url: string;
  date?: string;
}

export interface LiveTitleDetail {
  source: SourceId;
  sourceLabel?: string;
  id: string;
  url: string;
  title: string;
  synopsis?: string;
  cover?: string;
  status?: string;
  score?: number;
  genres?: string[];
  year?: number;
  episodes: LiveEpisode[];
  meta?: Record<string, string>;
}

export interface LiveStream {
  url: string;
  quality: string;
  provider?: string;
  headers?: Record<string, string>;
}

export interface LivePage {
  index: number;
  url: string;
}

export interface SourceAdapter {
  readonly id: SourceId;
  readonly name: string;
  readonly kind: MediaKind;
  readonly baseUrls: string[];
  search(query: string): Promise<LiveSearchItem[]>;
  latest(page: number): Promise<LiveSearchItem[]>;
  getDetail(idOrUrl: string): Promise<LiveTitleDetail>;
  resolveStream?(episodeUrl: string): Promise<LiveStream[]>;
  resolvePages?(chapterUrl: string): Promise<LivePage[]>;
}

export interface SourceServer {
  id: SourceId;
  name: string;
  label: string;
  kind: MediaKind;
  baseUrls: string[];
}
