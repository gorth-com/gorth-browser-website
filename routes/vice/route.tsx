import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import Layout from "@/app/(dashboard)/vice/layout";
import { readDashboardRole } from "@/lib/role-dashboard";
import { canAccessRoleDashboard } from "@/utils/admin-access";

export const Route = createFileRoute("/vice")({
  beforeLoad: async () => {
    const role = await readDashboardRole();
    if (!role) throw redirect({ to: "/auth/sign-in" });
    if (!canAccessRoleDashboard(role, "vice")) throw redirect({ to: "/dashboard" });
  },
  component: () => <Layout><Outlet /></Layout>,
});
