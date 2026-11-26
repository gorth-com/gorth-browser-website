import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/auth/sign-up/index";

export const Route = createFileRoute("/auth/sign-up/")({
  component: Page,
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
});
