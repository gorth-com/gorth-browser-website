import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/auth/desktop/complete/index";

export const Route = createFileRoute("/auth/desktop/complete/")({
  component: Page,
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
});
