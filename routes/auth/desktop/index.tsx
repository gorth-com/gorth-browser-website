import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/auth/desktop/index";

export const Route = createFileRoute("/auth/desktop/")({
  component: Page,
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
});
