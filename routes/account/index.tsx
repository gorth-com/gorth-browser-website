import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/account/index";

export const Route = createFileRoute("/account/")({
  component: Page,
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
});
