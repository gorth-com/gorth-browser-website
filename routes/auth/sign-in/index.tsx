import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/auth/sign-in/index";

export const Route = createFileRoute("/auth/sign-in/")({
  component: Page,
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
});
