import { z } from "@gorth-com/structure/cores/zod";
import { syncDataSchema } from "@/schemas/sync";

export const syncRecordSchema = z
  .object({
    kind: z.enum(["bookmarks", "tabs", "groups", "workspaces", "preferences"]),
    id: z.string().min(1).max(128),
    changedAt: z.number().int().nonnegative().max(8_640_000_000_000_000),
    operationId: z.uuid(),
    value: z.unknown().transform((value) => value ?? null),
  })
  .superRefine((record, ctx) => {
    if (record.value === null) return;
    try {
      if (record.kind === "preferences") {
        if (record.id !== "appearance") throw new Error();
        syncDataSchema.shape.preferences.parse(record.value);
      } else {
        const values = syncDataSchema.shape[record.kind].parse([record.value]);
        if (values[0].id !== record.id) throw new Error();
      }
    } catch {
      ctx.addIssue({ code: "custom", message: "Invalid sync record." });
    }
  })
  .transform((record) => ({
    ...record,
    value:
      record.value === null
        ? null
        : record.kind === "preferences"
          ? syncDataSchema.shape.preferences.parse(record.value)!
          : syncDataSchema.shape[record.kind].parse([record.value])[0],
  }));
export const syncExchangeSchema = z.object({
  records: z.array(syncRecordSchema).max(20000),
});
export interface SyncRecord {
  kind: "bookmarks" | "tabs" | "groups" | "workspaces" | "preferences";
  id: string;
  changedAt: number;
  operationId: string;
  value: unknown;
}

// The operation ID breaks equal-clock ties consistently, including retries.
export function mergeSyncRecords(
  current: SyncRecord[],
  incoming: SyncRecord[],
) {
  const records = new Map(
    current.map((record) => [`${record.kind}:${record.id}`, record]),
  );
  for (const record of incoming) {
    const key = `${record.kind}:${record.id}`;
    const previous = records.get(key);
    if (
      !previous ||
      record.changedAt > previous.changedAt ||
      (record.changedAt === previous.changedAt &&
        record.operationId > previous.operationId)
    )
      records.set(key, record);
  }
  return [...records.values()].sort((a, b) =>
    `${a.kind}:${a.id}`.localeCompare(`${b.kind}:${b.id}`),
  );
}
