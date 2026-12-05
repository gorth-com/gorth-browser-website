import { createFileRoute } from "@tanstack/react-router";
import { ExternalOriginList } from "@/features/admin/external-origin";

export const Route = createFileRoute("/admin/external-origin/")({
  component: ExternalOriginList,
});
