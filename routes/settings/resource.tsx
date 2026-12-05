import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/settings/resource";

export const Route = createFileRoute("/settings/resource")({
  component: Page,
  head: () => ({ meta: [{ title: "Resource settings" }] }),
});
