import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import Layout from "@/app/(dashboard)/user/layout";
import { readDashboardRole } from "@/lib/role-dashboard";
import { canAccessRoleDashboard } from "@/utils/admin-access";

export const Route = createFileRoute("/user")({
  beforeLoad: async () => {
    const role = await readDashboardRole();
    if (!role) throw redirect({ to: "/auth/sign-in" });
    if (!canAccessRoleDashboard(role, "user")) throw redirect({ to: "/dashboard" });
  },
  component: () => <Layout><Outlet /></Layout>,
});
