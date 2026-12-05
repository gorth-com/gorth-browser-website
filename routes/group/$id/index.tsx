import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/group/[id]/index";

export const Route = createFileRoute("/group/$id/")({
  validateSearch: (search: Record<string, unknown>) => ({
    snapshot: typeof search.snapshot === "string" ? search.snapshot : undefined,
  }),
  component: Page,
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
});
