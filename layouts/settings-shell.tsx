import type { ReactNode } from "react";
import { DashboardShell } from "@/layouts/dashboard-shell";
export function SettingsShell({ children }: { children: ReactNode }) {
  return <DashboardShell section="settings">{children}</DashboardShell>;
}
