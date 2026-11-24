import { drizzle as drizzlePg, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { type PgliteDatabase } from "drizzle-orm/pglite";
import postgres from "postgres";
import * as schema from "./schema";

export type AppDb =
  | PostgresJsDatabase<typeof schema>
  | PgliteDatabase<typeof schema>;

let override: AppDb | null = null;
let prod: AppDb | null = null;
let prodReady: Promise<AppDb> | null = null;

export function __setDbForTests(db: AppDb | null): void {
  override = db;
}

function isPostgresUrl(url: string): boolean {
  return url.startsWith("postgres://") || url.startsWith("postgresql://");
}

/** Default on-disk directory for a file-backed PGlite instance. */
const PGLITE_DEV_DIR = "./.pglite-dev";

/** Resolve the on-disk directory for a file-backed PGlite instance. */
function pgliteDir(url: string | undefined): string {
  if (!url) return PGLITE_DEV_DIR;
  const withoutScheme = url.replace(/^(pglite|file):/, "");
  const withoutSlashes = withoutScheme.replace(/^\/\//, "");
  return withoutSlashes || PGLITE_DEV_DIR;
}

async function buildProd(): Promise<AppDb> {
  const url = process.env.DATABASE_URL;

  // Production path — real Postgres. Unchanged.
  if (url && isPostgresUrl(url)) {
    const client = postgres(url, { prepare: false });
    return drizzlePg(client, { schema });
  }

  // Fail fast in production when there is no usable database URL. An explicit
  // `pglite:` / `file:` scheme is still honoured, but a missing/empty value
  // must not silently fall back to an ephemeral serverless PGlite file.
  if (
    process.env.NODE_ENV === "production" &&
    (!url || url.trim() === "") &&
    !url?.startsWith("pglite:") &&
    !url?.startsWith("file:")
  ) {
    throw new Error("DATABASE_URL is required in production");
  }

  // Fallback path — file-backed PGlite so state persists across requests in
  // one server process. Used when DATABASE_URL is unset or uses the
  // `pglite:` / `file:` scheme (local dev, e2e).
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle: drizzlePglite } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const client = new PGlite(pgliteDir(url));
  const db = drizzlePglite(client, { schema });
  await migrate(db, { migrationsFolder: "./drizzle" });
  return db;
}

export async function getDb(): Promise<AppDb> {
  if (override) return override;
  if (prod) return prod;
  if (!prodReady) {
    prodReady = buildProd().then((db) => {
      prod = db;
      return db;
    });
  }
  return prodReady;
}
