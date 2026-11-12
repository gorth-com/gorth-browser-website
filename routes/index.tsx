import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/index";

export const Route = createFileRoute("/")({
  component: Page,
  head: () => ({ meta: [{ name: "robots", content: "index,follow" }] }),
});
