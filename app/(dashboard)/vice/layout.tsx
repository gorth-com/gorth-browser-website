import type { ReactNode } from "react";
import { RoleDashboardShell } from "@/layouts/role-dashboard-shell";

export default function Layout({ children }: { children: ReactNode }) {
  return <RoleDashboardShell role="vice">{children}</RoleDashboardShell>;
}
