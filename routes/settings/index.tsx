import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/settings/index";

export const Route = createFileRoute("/settings/")({
  component: Page,
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
});
