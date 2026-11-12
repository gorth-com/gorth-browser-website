import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/account/workspace/index";

export const Route = createFileRoute("/account/workspace/")({
  component: Page,
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
});
