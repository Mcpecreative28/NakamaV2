export type SourceKind = "video" | "comic";
export type Lang = "id" | "en" | "ja" | "zh";

export interface SearchHit {
  id: string;
  title: string;
  cover?: string;
  url: string;
}

export interface ChapterRef {
  id: string;
  number: number;
  title: string;
  url?: string;
}

export interface StreamSource {
  url: string;
  quality: string;
  headers?: Record<string, string>;
}

export interface TitleDetail {
  id: string;
  title: string;
  synopsis?: string;
  cover?: string;
  chapters: ChapterRef[];
}

export interface SourceAdapter {
  readonly id: string;
  readonly kind: SourceKind;
  readonly languages: Lang[];
  readonly baseUrl: string;
  search(q: string, page: number): Promise<SearchHit[]>;
  getTitle(externalId: string): Promise<TitleDetail>;
  getChapters(externalId: string): Promise<ChapterRef[]>;
  resolveStream?(ref: ChapterRef): Promise<StreamSource[]>;
  resolvePages?(ref: ChapterRef): Promise<string[]>;
}
