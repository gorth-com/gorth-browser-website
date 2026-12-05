import { createFileRoute } from "@tanstack/react-router";
import { AdminService } from "@/components/admin-service";
import { readServiceRegistryOrigin } from "@/lib/service-administration";

export const Route = createFileRoute("/admin/service/resource")({
  loader: () => readServiceRegistryOrigin(),
  component: Page,
});

function Page() {
  const ssoUrl = Route.useLoaderData();
  return <AdminService title="Resource" service="resource" ssoUrl={ssoUrl} />;
}
