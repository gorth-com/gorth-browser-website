import { createFileRoute } from "@tanstack/react-router";
import AdminOverview from "@/features/dashboard/admin/overview";

export const Route = createFileRoute("/admin/")({
  component: AdminOverview,
});
