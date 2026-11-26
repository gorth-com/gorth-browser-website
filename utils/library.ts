import type { SyncData } from "@/schemas/sync";
import type { LibraryQuery, LibraryRow } from "@/schemas/library";

export function projectLibrary(
  data: SyncData,
  query: Pick<LibraryQuery, "kind" | "id">,
): { title: string; items: LibraryRow[] } | null {
  if (query.kind === "preferences") {
    return {
      title: "Synced appearance",
      items: Object.entries(data.preferences ?? {}).map(([key, value]) => ({
        id: key, title: key, url: "", description: String(value),
      })),
    };
  }
  const tabDetails = (tab: SyncData["tabs"][number]) => ({
    ID: tab.id,
    Pinned: String(tab.isPinned), Muted: String(tab.isMuted),
    Sleeping: String(tab.isSleeping), "Internal page": tab.internalPage ?? "—",
    Active: String(data.activeTabId === tab.id), Split: String(data.splitTabId === tab.id),
  });
  if (query.id && (query.kind === "group" || query.kind === "workspace")) {
    const collection = (
      query.kind === "group" ? data.groups : data.workspaces
    ).find((item) => item.id === query.id);
    if (!collection) return null;
    const tabIds = new Set(collection.tabIds);
    if (query.kind === "workspace") {
      const space = data.workspaces.find((item) => item.id === query.id)!;
      for (const group of data.groups.filter((item) =>
        space.groupIds.includes(item.id),
      ))
        for (const id of group.tabIds) tabIds.add(id);
    }
    return {
      title: collection.name,
      items: data.tabs
        .filter((tab) => tabIds.has(tab.id))
        .map((tab) => ({
          id: tab.id,
          title: tab.title,
          url: tab.url,
          faviconUrl: tab.faviconUrl,
          details: tabDetails(tab),
        })),
    };
  }
  if (query.kind === "group" || query.kind === "workspace") {
    const collections = query.kind === "group" ? data.groups : data.workspaces;
    return {
      title: query.kind === "group" ? "Tab group" : "Workspace",
      items: collections.map((item): LibraryRow => {
        const count = projectLibrary(data, { kind: query.kind, id: item.id })!
          .items.length;
        return {
          id: item.id,
          title: item.name,
          url: "/" + query.kind + "/" + encodeURIComponent(item.id),
          count,
          description: count + " tabs",
          details: query.kind === "group"
            ? { ID: item.id, Mode: data.groups.find((group) => group.id === item.id)!.mode, "Tab IDs": item.tabIds.join(", ") }
            : { ID: item.id, "Tab IDs": item.tabIds.join(", "), "Group IDs": data.workspaces.find((space) => space.id === item.id)!.groupIds.join(", "), "Active tab": data.workspaces.find((space) => space.id === item.id)!.activeTabId ?? "—", Active: String(data.activeWorkspaceId === item.id) },
        };
      }),
    };
  }
  return {
    title: query.kind === "bookmark" ? "Bookmark" : "Synced tab",
    items: (query.kind === "bookmark" ? data.bookmarks : data.tabs).map(
      (item) => ({
        id: item.id,
        title: item.title,
        url: item.url,
        faviconUrl: item.faviconUrl,
        details: query.kind === "tab"
          ? tabDetails(item as SyncData["tabs"][number])
          : { ID: item.id },
      }),
    ),
  };
}
export function webHref(value: string) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
}
