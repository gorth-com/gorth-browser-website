import { createFileRoute } from "@tanstack/react-router";
import { PlatformServicesTable } from "@/features/admin/platform-service";

function Page() {
  const { endpoint } = Route.useSearch();
  return (
    <section className="flex min-w-0 flex-col gap-6">
      <h1 className="text-2xl font-semibold">Service administration</h1>
      <PlatformServicesTable endpoint={endpoint} />
    </section>
  );
}

export const Route = createFileRoute("/admin/service/")({
  validateSearch: (search: Record<string, unknown>) => ({
    endpoint: typeof search.endpoint === "string" ? search.endpoint : undefined,
  }),
  component: Page,
});
