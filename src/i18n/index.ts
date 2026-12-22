import { id, en, type Dict } from "./messages";

export type Locale = "id" | "en";
export const locales: Locale[] = ["id", "en"];

export function getDict(locale: string): Dict {
  return locale === "en" ? en : id;
}

export function lp(locale: string, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale !== "en") return clean;
  return clean === "/" ? "/en" : `/en${clean}`;
}

export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ""));
}
