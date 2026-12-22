"use client";

import { useState } from "react";
import type { TitleType } from "@/data/catalog";
import { catalog } from "@/data/catalog";
import { useI18n } from "@/components/locale-provider";
import { TitleCard } from "@/components/title-card";

const TYPES: TitleType[] = ["anime", "donghua", "manga", "manhwa", "manhua"];

export function PopularRow() {
  const { dict } = useI18n();
  const [type, setType] = useState<"all" | TitleType>("all");
  const list = [...catalog]
    .filter((t) => type === "all" || t.type === type)
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 12);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button onClick={() => setType("all")} aria-pressed={type === "all"} className="chip">
          {dict.common.all}
        </button>
        {TYPES.map((t) => (
          <button key={t} onClick={() => setType(t)} aria-pressed={type === t} className="chip">
            {dict.type[t]}
          </button>
        ))}
      </div>
      <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
        {list.map((t) => (
          <div key={t.slug} className="w-[148px] shrink-0 snap-start md:w-[176px]">
            <TitleCard title={t} />
          </div>
        ))}
      </div>
    </div>
  );
}
