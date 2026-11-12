import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/account/group/index";

export const Route = createFileRoute("/account/group/")({
  component: Page,
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
});
