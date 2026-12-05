import { createFileRoute } from "@tanstack/react-router";
import { EditExternalOrigin } from "@/features/admin/external-origin";

export const Route = createFileRoute("/admin/external-origin/edit/$id/")({
  component: EditPage,
});

function EditPage() {
  return <EditExternalOrigin id={Route.useParams().id} />;
}
