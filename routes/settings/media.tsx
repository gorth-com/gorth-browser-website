import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/settings/media";

export const Route = createFileRoute("/settings/media")({
  component: Page,
  head: () => ({ meta: [{ title: "Media settings" }] }),
});
