import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/settings/notification";

export const Route = createFileRoute("/settings/notification")({
  component: Page,
  head: () => ({ meta: [{ title: "Notification settings" }] }),
});
