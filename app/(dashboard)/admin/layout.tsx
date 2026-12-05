import type { ReactNode } from "react";
import { DashboardShell } from "@/layouts/dashboard-shell";

export function AdminLayout({ children }: { children: ReactNode }) {
  return <DashboardShell section="admin">{children}</DashboardShell>;
}
