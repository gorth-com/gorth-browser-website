import "@tanstack/react-start/server-only";
import type { ServerRequest } from "@/types/http";
import { readJson } from "@/lib/http/request";
import { snapshotInputSchema, snapshotIdSchema } from "@/schemas/sync";
import {
  listSnapshots as listSnapshotsServices,
  saveSnapshot as saveSnapshotServices,
  deleteSnapshot as deleteSnapshotServices,
  getSnapshot as getSnapshotServices,
} from "@/services/sync-store";

export async function listSnapshots(event: ServerRequest) {
  const items = await listSnapshotsServices(event.context!.user!.id);
  return Response.json(
    { items },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
export async function saveSnapshot(event: ServerRequest) {
  const input = snapshotInputSchema.parse(
    await readJson(event.request, 2 * 1024 * 1024),
  );
  const snapshot = await saveSnapshotServices(event.context!.user!.id, input);
  return Response.json(
    { snapshot },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
export async function deleteSnapshot(event: ServerRequest) {
  const id = snapshotIdSchema.parse(
    new URL(event.request.url).searchParams.get("id"),
  );
  await deleteSnapshotServices(event.context!.user!.id, id);
  return new Response(null, { status: 204 });
}
export async function getSnapshot(event: ServerRequest) {
  const id = snapshotIdSchema.parse(
    new URL(event.request.url).searchParams.get("id"),
  );
  const snapshot = await getSnapshotServices(event.context!.user!.id, id);
  return Response.json(
    { version: snapshot.version, data: snapshot.data },
    {
      status: 200,
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Disposition":
          'attachment; filename="gorth-browser-' + id + '.json"',
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
