import { createFileRoute } from "@tanstack/react-router";
import { ExternalOriginForm } from "@/components/form/external-origin";

export const Route = createFileRoute("/admin/external-origin/create/")({
  component: ExternalOriginForm,
});
