import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import DashboardLoading from "@/components/element/dashboard-loading";
import { readDashboardRole } from "@/lib/role-dashboard";

export const Route = createFileRoute("/dashboard")({
  loader: () => readDashboardRole(),
  pendingMs: 0,
  pendingComponent: Loading,
  component: DashboardRedirect,
});

function Loading() {
  return <div className="flex min-h-svh"><DashboardLoading /></div>;
}

function DashboardRedirect() {
  const role = Route.useLoaderData();
  const navigate = useNavigate();
  const to = role === "admin" || role === "master" ? "/admin"
    : role === "vice" ? "/vice"
    : role === "user" ? "/user"
    : role ? "/settings" : "/auth/sign-in";

  useEffect(() => {
    void navigate({ to, replace: true });
  }, [navigate, to]);

  return <Loading />;
}
