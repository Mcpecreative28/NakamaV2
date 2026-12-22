"use client";

import { createContext, useContext } from "react";
import type { Locale } from "@/i18n";
import type { Dict } from "@/i18n/messages";

const Ctx = createContext<{ locale: Locale; dict: Dict }>({ locale: "id", dict: {} as Dict });

export function LocaleProvider({ locale, dict, children }: { locale: Locale; dict: Dict; children: React.ReactNode }) {
  return <Ctx.Provider value={{ locale, dict }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  return useContext(Ctx);
}
