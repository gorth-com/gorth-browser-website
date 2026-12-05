import "@tanstack/react-start/server-only";
import type { Event } from "@/modules/utils/interface";
import { readJson } from "@gorth-com/principle/modules/http/hono";
import { snapshotInputSchema, snapshotIdSchema } from "@/schemas/sync";
import {
  rawListSnapshots as listSnapshotsServices,
  rawSaveSnapshot as saveSnapshotServices,
  rawDeleteSnapshot as deleteSnapshotServices,
  rawGetSnapshot as getSnapshotServices,
} from "@/models/browser-snapshot";

export async function actListSnapshots(context: Event) {
  const items = await listSnapshotsServices(context.get("user").id);
  return Response.json(
    { items },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
export async function actSaveSnapshot(context: Event) {
  const input = snapshotInputSchema.parse(
    await readJson(context.req.raw, 2 * 1024 * 1024),
  );
  const snapshot = await saveSnapshotServices(context.get("user").id, input);
  return Response.json(
    { snapshot },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
export async function actDeleteSnapshot(context: Event) {
  const id = snapshotIdSchema.parse(
    new URL(context.req.raw.url).searchParams.get("id"),
  );
  await deleteSnapshotServices(context.get("user").id, id);
  return new Response(null, { status: 204 });
}
export async function actGetSnapshot(context: Event) {
  const id = snapshotIdSchema.parse(
    new URL(context.req.raw.url).searchParams.get("id"),
  );
  const snapshot = await getSnapshotServices(context.get("user").id, id);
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
