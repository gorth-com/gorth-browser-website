import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/settings/insight";

export const Route = createFileRoute("/settings/insight")({
  component: Page,
  head: () => ({ meta: [{ title: "Insight settings" }] }),
});
