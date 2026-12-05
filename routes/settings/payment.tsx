import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/settings/payment";

export const Route = createFileRoute("/settings/payment")({
  component: Page,
  head: () => ({ meta: [{ title: "Payment settings" }] }),
});
