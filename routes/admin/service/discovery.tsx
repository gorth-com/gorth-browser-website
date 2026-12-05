import { createFileRoute } from "@tanstack/react-router";
import { AdminService } from "@/components/admin-service";
import { readServiceRegistryOrigin } from "@/lib/service-administration";

export const Route = createFileRoute("/admin/service/discovery")({
  loader: () => readServiceRegistryOrigin(),
  component: Page,
});

function Page() {
  const ssoUrl = Route.useLoaderData();
  return <AdminService title="Discovery" service="discovery" ssoUrl={ssoUrl} />;
}
