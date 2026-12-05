import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/settings/discovery";

export const Route = createFileRoute("/settings/discovery")({
  component: Page,
  head: () => ({ meta: [{ title: "Discovery settings" }] }),
});
