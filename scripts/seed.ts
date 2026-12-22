import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { catalog } from "../src/data/catalog";
import { titles } from "../src/db/schema";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is required");
    process.exit(1);
  }
  const client = postgres(url, { max: 1 });
  const db = drizzle(client);
  for (const t of catalog) {
    await db
      .insert(titles)
      .values({
        slug: t.slug,
        type: t.type,
        status: t.status,
        title: t.title,
        altTitles: t.altTitles,
        synopsis: t.synopsis,
        year: t.year,
        genres: t.genres,
        ratingAvg: t.ratingAvg.toFixed(2),
        ratingCount: t.ratingCount,
        popularity: t.popularity,
        featured: Boolean(t.featured)
      })
      .onConflictDoNothing();
  }
  console.log(`seeded ${catalog.length} titles`);
  await client.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
