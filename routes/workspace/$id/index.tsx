import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/workspace/[id]/index";

export const Route = createFileRoute("/workspace/$id/")({
  validateSearch: (search: Record<string, unknown>) => ({
    snapshot: typeof search.snapshot === "string" ? search.snapshot : undefined,
  }),
  component: Page,
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
});
