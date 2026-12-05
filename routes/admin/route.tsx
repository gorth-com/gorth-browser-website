import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { AdminLayout } from "@/app/(dashboard)/admin/layout";
import { canManageApplication } from "@/utils/admin-access";

const readAdminAccess = createServerFn({ method: "GET" }).handler(async () => {
  const { getRequestHeaders, setResponseHeader } = await import("@tanstack/react-start/server");
  const { rawGetUser } = await import("@/models/user");
  setResponseHeader("Cache-Control", "private, no-store");
  const user = await rawGetUser(false, getRequestHeaders());
  return user ? (canManageApplication(user.role) ? "allowed" : "forbidden") : "unauthenticated";
});

export const Route = createFileRoute("/admin")({
  beforeLoad: async () => {
    const access = await readAdminAccess();
    if (access === "unauthenticated") throw redirect({ to: "/auth/sign-in" });
    if (access === "forbidden") throw redirect({ to: "/" });
  },
  component: () => <AdminLayout><Outlet /></AdminLayout>,
});
