import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/workspace/[id]/index";

export const Route = createFileRoute("/workspace/$id/")({
  component: Page,
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
});
