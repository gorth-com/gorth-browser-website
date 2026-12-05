import "@tanstack/react-start/server-only";
import type { Event } from "@/modules/utils/interface";
import { readJson } from "@gorth-com/principle/modules/http/hono";
import { syncExchangeSchema } from "@/schemas/sync-state";
import { rawExchangeSyncState } from "@/models/browser-sync";

export async function actExchangeState(context: Event) {
  const { records } = syncExchangeSchema.parse(await readJson(context.req.raw, 2 * 1024 * 1024));
  const state = await rawExchangeSyncState(context.get("user").id, records);
  return Response.json(state, { headers: { "Cache-Control": "private, no-store" } });
}
