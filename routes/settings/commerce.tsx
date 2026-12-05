import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/settings/commerce";

export const Route = createFileRoute("/settings/commerce")({
  component: Page,
  head: () => ({ meta: [{ title: "Commerce settings" }] }),
});
