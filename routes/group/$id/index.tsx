import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/group/[id]/index";

export const Route = createFileRoute("/group/$id/")({
  component: Page,
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
});
