import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/auth/error/index";

export const Route = createFileRoute("/auth/error/")({
  component: Page,
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
});
