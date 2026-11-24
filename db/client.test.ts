import { describe, it, expect, afterEach, vi } from "vitest";
import { rmSync } from "node:fs";
import { rsvps } from "./schema";

// getDb() memoizes the resolved db in module-level state, so each case loads a
// fresh copy of the module. Env vars are stubbed per case and restored in
// afterEach via vi.unstubAllEnvs().
async function loadClient() {
  vi.resetModules();
  return import("./client");
}

afterEach(() => {
  vi.unstubAllEnvs();
  // The non-production fallback case writes a file-backed PGlite dir at the
  // default location; keep the tree clean.
  rmSync("./.pglite-dev", { recursive: true, force: true });
});

describe("db/client getDb() environment handling", () => {
  it("rejects in production when DATABASE_URL is unset", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DATABASE_URL", "");
    const { getDb, __setDbForTests } = await loadClient();
    try {
      await expect(getDb()).rejects.toThrow(/DATABASE_URL is required in production/);
    } finally {
      __setDbForTests(null);
    }
  });

  it("resolves to a usable PGlite db for a pglite: URL in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DATABASE_URL", "pglite:memory://");
    const { getDb, __setDbForTests } = await loadClient();
    try {
      const db = await getDb();
      const rows = await db.select().from(rsvps);
      expect(Array.isArray(rows)).toBe(true);
    } finally {
      __setDbForTests(null);
    }
  });

  it("resolves to PGlite when DATABASE_URL is unset outside production", async () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("DATABASE_URL", "");
    const { getDb, __setDbForTests } = await loadClient();
    try {
      const db = await getDb();
      expect(db).toBeTruthy();
      const rows = await db.select().from(rsvps);
      expect(Array.isArray(rows)).toBe(true);
    } finally {
      __setDbForTests(null);
    }
  });
});
