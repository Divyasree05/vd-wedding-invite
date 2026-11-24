// Runs before `next build` (see package.json). On Vercel, with a real
// Postgres DATABASE_URL, it applies any new ./drizzle migrations so the
// rsvps table always matches the code. Locally (no URL, or a pglite: URL)
// it does nothing — db/client.ts migrates the local PGlite file itself.
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

const url = process.env.DATABASE_URL ?? "";
if (!/^postgres(ql)?:\/\//.test(url)) {
  console.log("migrate: no Postgres DATABASE_URL — skipping (local PGlite migrates itself).");
  process.exit(0);
}

const client = postgres(url, { max: 1, prepare: false });
try {
  await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
  console.log("migrate: database is up to date.");
} finally {
  await client.end();
}
