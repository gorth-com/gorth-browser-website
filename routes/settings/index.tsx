import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/settings/index";
import { SettingsServices } from "@/components/settings-services";

export const Route = createFileRoute("/settings/")({
  component: () => (
    <>
      <Page />
      <SettingsServices />
    </>
  ),
  head: () => ({ meta: [{ name: "robots", content: "noindex,nofollow" }] }),
});
