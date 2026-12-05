import "@tanstack/react-start/server-only";
import { rawGetSnapshot, rawListSnapshots } from "@/models/browser-snapshot";
import { syncDataSchema } from "@/schemas/sync";
import type { LibraryQuery, LibraryResponse } from "@/schemas/library";
import { projectLibrary } from "@/utils/library";
import { RequestError } from "@gorth-com/principle/modules/http/hono";
import { formatSnapshotSummary } from "@/utils/formatter";
import { rawReadSyncState, rawSyncStateData } from "@/models/browser-sync";

export async function rawGetLibrary(
  userId: string,
  query: LibraryQuery,
): Promise<LibraryResponse> {
  const snapshots = (await rawListSnapshots(userId)).map(formatSnapshotSummary);
  if (!query.snapshot) {
    const state = await rawReadSyncState(userId);
    if (state) {
      const projection = projectLibrary(rawSyncStateData(state.records), query);
      if (!projection) throw new RequestError(404, "Synced collection not found.");
      const search = query.search.toLocaleLowerCase();
      const items = projection.items.filter((item) => (item.title + " " + item.url).toLocaleLowerCase().includes(search));
      return { items: items.slice(query.page * query.limit, (query.page + 1) * query.limit), total: items.length, snapshot: null, snapshots, title: projection.title, source: "live", revision: state.revision };
    }
  }
  const id = query.snapshot ?? snapshots[0]?.id;
  if (!id)
    return {
      items: [],
      total: 0,
      snapshot: null,
      snapshots,
      title: "Synced library",
      source: "empty",
    };
  // getSnapshot always scopes the ID to the authenticated owner, including explicit IDs.
  const snapshot = await rawGetSnapshot(userId, id);
  const projection = projectLibrary(syncDataSchema.parse(snapshot.data), query);
  if (!projection)
    throw new RequestError(404, "Collection not found in this snapshot.");
  const search = query.search.toLocaleLowerCase();
  const filtered = projection.items.filter((item) =>
    (item.title + " " + item.url).toLocaleLowerCase().includes(search),
  );
  return {
    items: filtered.slice(
      query.page * query.limit,
      (query.page + 1) * query.limit,
    ),
    total: filtered.length,
    snapshot: formatSnapshotSummary(snapshot),
    snapshots,
    title: projection.title,
    source: "backup",
  };
}
