import { expect, it } from "vitest";
import { mergeSyncRecords, syncExchangeSchema, type SyncRecord } from "@/schemas/sync-state";
const record = (changedAt: number, value: Record<string, unknown> | null = { id: "bookmark", title: "A", url: "https://example.com" }): SyncRecord => ({ kind: "bookmarks", id: "bookmark", changedAt, operationId: "10000000-0000-4000-a000-000000000001", value });
it("does not resurrect a deleted item when an offline device sends an older edit", () => {
  expect(mergeSyncRecords([record(20, null)], [record(10)])[0].value).toBeNull();
});
it("converges regardless of arrival order and is idempotent", () => {
  const a = record(10), b = record(20);
  expect(mergeSyncRecords([a], [b])).toEqual(mergeSyncRecords([b], [a]));
  expect(mergeSyncRecords([b], [b])).toEqual([b]);
});
it("rejects credential-bearing URLs and mismatched IDs", () => {
  expect(syncExchangeSchema.safeParse({ records: [record(1, { id: "wrong", url: "https://example.com", title: "A" })] }).success).toBe(false);
  expect(syncExchangeSchema.safeParse({ records: [record(1, { id: "bookmark", url: "https://secret:password@example.com", title: "A" })] }).success).toBe(false);
});
