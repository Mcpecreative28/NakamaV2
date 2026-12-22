import { createAnichinAdapter } from "./providers/anichin";
import type { SourceAdapter } from "./types";

export function getAdapters(): SourceAdapter[] {
  const list: SourceAdapter[] = [];
  const mirrors = (process.env.ANICHIN_MIRRORS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (mirrors.length) list.push(createAnichinAdapter(mirrors));
  return list;
}
