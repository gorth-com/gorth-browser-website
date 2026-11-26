import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AuthGuard } from "@/layouts/guard";
export const Route = createFileRoute("/settings")({
  component: () => <AuthGuard><Outlet /></AuthGuard>,
});
