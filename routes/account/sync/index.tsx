import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/account/sync/index";

export const Route = createFileRoute("/account/sync/")({
  component: Page,
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
});
