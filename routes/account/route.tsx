import { createFileRoute, Outlet } from "@tanstack/react-router";
import DashboardLayout from "@/layouts/dashboard";

export const Route = createFileRoute("/account")({
  component: () => (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  ),
});
