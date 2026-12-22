import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getDict, lp } from "@/i18n";
import { Chat } from "@/components/chat";

const ROOM_KEYS = {
  general: { name: "general", desc: "generalDesc" },
  anime: { name: "anime", desc: "animeDesc" },
  donghua: { name: "donghua", desc: "donghuaDesc" },
  komik: { name: "komik", desc: "komikDesc" },
  "spoiler-free": { name: "spoilerFree", desc: "spoilerFreeDesc" }
} as const;

export default async function RoomPage({ params }: { params: Promise<{ locale: string; room: string }> }) {
  const { locale, room } = await params;
  const keys = ROOM_KEYS[room as keyof typeof ROOM_KEYS];
  if (!keys) notFound();
  const t = getDict(locale);
  return (
    <div className="space-y-4">
      <header className="flex items-start gap-3">
        <Link href={lp(locale, "/community")} className="mt-1 rounded-lg p-2 text-muted hover:bg-elevated hover:text-primary" aria-label={t.common.back}>
          <ChevronLeft size={18} />
        </Link>
        <div>
          <h1 className="text-xl font-bold tracking-tight">#{t.community[keys.name]}</h1>
          <p className="text-sm text-muted">{t.community[keys.desc]}</p>
        </div>
      </header>
      <div className="h-[calc(100dvh-230px)] min-h-[420px] overflow-hidden rounded-card border border-border bg-surface">
        <Chat room={room} />
      </div>
    </div>
  );
}
