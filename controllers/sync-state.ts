import "@tanstack/react-start/server-only";
import type { ServerRequest } from "@/types/http";
import { readJson } from "@/lib/http/request";
import { syncExchangeSchema } from "@/schemas/sync-state";
import { rawExchangeSyncState } from "@/models/browser-sync";

export async function actExchangeState(event: ServerRequest) {
  const { records } = syncExchangeSchema.parse(await readJson(event.request, 2 * 1024 * 1024));
  const state = await rawExchangeSyncState(event.context!.user!.id, records);
  return Response.json(state, { headers: { "Cache-Control": "private, no-store" } });
}
