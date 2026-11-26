import { afterAll, beforeAll, expect, it, vi } from "vitest";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { loadEnv } from "vite";
import { randomUUID } from "node:crypto";
import { resolveDatabaseUrl } from "@/utils/environment";
vi.mock("@tanstack/react-start/server-only", () => ({}));
const fixture = vi.hoisted(() => ({ database: undefined as ReturnType<typeof drizzle> | undefined }));
vi.mock("@/database", () => ({ getDatabase: () => fixture.database! }));
import { rawExchangeSyncState, rawReadSyncState } from "@/models/browser-sync";
const users = [randomUUID(), randomUUID()];
let client: ReturnType<typeof postgres>;
beforeAll(async () => {
  const url = resolveDatabaseUrl(loadEnv("development", ".", "DATABASE_URL"));
  if (!url) throw new Error("Configure Browser Website DATABASE_URL before this explicit cloud test.");
  client = postgres(url, { max: 3, prepare: false, connect_timeout: 15 });
  fixture.database = drizzle({ client });
  for (const id of users) await client`INSERT INTO "user" (id, external_user_id, email, name, status) VALUES (${id}, ${"sync-test:" + id}, ${id + "@example.invalid"}, 'Temporary sync test', 'inactive')`;
});
afterAll(async () => {
  if (client) { await client`DELETE FROM "user" WHERE id IN ${client(users)} AND name='Temporary sync test'`; await client.end(); }
});
it("serializes concurrent writes, retains tombstones and isolates account state on cloud", async () => {
  const item = { kind: "bookmarks" as const, id: "a", changedAt: Date.now() - 2000, operationId: randomUUID(), value: { id: "a", title: "Cloud fixture", url: "https://example.com" } };
  await rawExchangeSyncState(users[0], [item]);
  expect(await rawReadSyncState(users[1])).toBeNull();
  const deletion = { ...item, value: null, changedAt: item.changedAt + 1000, operationId: randomUUID() };
  await Promise.all([rawExchangeSyncState(users[0], [item]), rawExchangeSyncState(users[0], [deletion])]);
  const state = await rawExchangeSyncState(users[0], [item]);
  expect(state.records).toHaveLength(1);
  expect(state.records[0].value).toBeNull();
  expect((await rawExchangeSyncState(users[0], [deletion])).revision).toBe(state.revision);
  await expect(rawExchangeSyncState(users[0], [{ ...item, changedAt: Date.now() + 120000 }])).rejects.toMatchObject({ status: 400 });
});
