import "@tanstack/react-start/server-only";
import { eq, sql } from "drizzle-orm";
import { getDatabase } from "@/database";
import { browserSyncTable } from "@/database/schema";
import { mergeSyncRecords, syncExchangeSchema, type SyncRecord } from "@/schemas/sync-state";
import { RequestError } from "@/lib/http/request";
import { syncDataSchema, type SyncData } from "@/schemas/sync";

export async function rawReadSyncState(userId: string) {
  const [state] = await getDatabase().select().from(browserSyncTable).where(eq(browserSyncTable.userId, userId));
  return state ? { revision: state.revision, records: syncExchangeSchema.parse({ records: state.records }).records } : null;
}
export function rawSyncStateData(records: SyncRecord[]): SyncData {
  const rows = (kind: SyncRecord["kind"]) => records.filter((record) => record.kind === kind && record.value !== null).map((record) => record.value);
  const data = syncDataSchema.parse({ tabs: rows("tabs"), bookmarks: rows("bookmarks"), groups: [], workspaces: [], preferences: rows("preferences")[0] });
  const ids = new Set(data.tabs.map((tab) => tab.id));
  data.groups = syncDataSchema.shape.groups.parse(rows("groups")).map((group) => ({ ...group, tabIds: group.tabIds.filter((id) => ids.has(id)) })).filter((group) => group.tabIds.length && (group.mode === "normal" || group.tabIds.length === 2));
  const groups = new Set(data.groups.map((group) => group.id));
  data.workspaces = syncDataSchema.shape.workspaces.parse(rows("workspaces")).map((space) => ({ ...space, tabIds: space.tabIds.filter((id) => ids.has(id)), groupIds: space.groupIds.filter((id) => groups.has(id)), activeTabId: space.activeTabId && space.tabIds.includes(space.activeTabId) && ids.has(space.activeTabId) ? space.activeTabId : null }));
  return syncDataSchema.parse(data);
}

export async function rawExchangeSyncState(userId: string, incoming: SyncRecord[]) {
  if (incoming.some((record) => record.changedAt > Date.now() + 60_000))
    throw new RequestError(400, "Device clock is ahead. Correct your clock before syncing.");
  return getDatabase().transaction(async (database) => {
    await database.insert(browserSyncTable).values({ userId }).onConflictDoNothing();
    await database.execute(sql`SELECT user_id FROM browser_sync WHERE user_id=${userId}::uuid FOR UPDATE`);
    const [state] = await database.select().from(browserSyncTable).where(eq(browserSyncTable.userId, userId));
    const current = syncExchangeSchema.parse({ records: state.records }).records;
    const records = mergeSyncRecords(current, incoming);
    rawSyncStateData(records); // Enforce the same per-kind bounds that desktop restore accepts.
    const document = JSON.stringify(records);
    if (records.length > 20000 || Buffer.byteLength(document) > 2 * 1024 * 1024)
      throw new RequestError(413, "Sync storage is full. Export a backup before removing old data.");
    const changed = JSON.stringify(current) !== document;
    const revision = state.revision + Number(changed);
    if (changed) await database.update(browserSyncTable).set({ records, revision, updatedAt: new Date() }).where(eq(browserSyncTable.userId, userId));
    return { revision, records };
  });
}
