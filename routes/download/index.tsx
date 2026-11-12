import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/download/index";

export const Route = createFileRoute("/download/")({
  component: Page,
  head: () => ({ meta: [{ name: "robots", content: "index,follow" }] }),
});
