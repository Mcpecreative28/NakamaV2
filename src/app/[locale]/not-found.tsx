import Link from "next/link";
import { getDict, lp } from "@/i18n";

export default function NotFound() {
  const t = getDict("id");
  return (
    <div className="grid min-h-[50vh] place-items-center text-center">
      <div>
        <h1 className="text-2xl font-bold">{t.notFound.title}</h1>
        <p className="mt-2 text-sm text-muted">{t.notFound.hint}</p>
        <Link href={lp("id", "/")} className="btn-primary mt-5">
          {t.notFound.cta}
        </Link>
      </div>
    </div>
  );
}
