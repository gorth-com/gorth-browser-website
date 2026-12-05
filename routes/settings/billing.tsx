import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/settings/billing";

export const Route = createFileRoute("/settings/billing")({
  component: Page,
  head: () => ({ meta: [{ title: "Billing settings" }] }),
});
