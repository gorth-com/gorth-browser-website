import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/account/bookmark/index";

export const Route = createFileRoute("/account/bookmark/")({
  component: Page,
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
});
