"use client";

import type { ReactNode } from "react";
import { NavMaster } from "@/components/dashboard/nav-main";
import { NavSecondary } from "@/components/dashboard/nav-secondary";
import { NavUser } from "@/components/dashboard/nav-user";
import { LayoutDashboard } from "@gorth-com/primitive/cores/lucide";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarInset,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
} from "@gorth-com/primitive/custom/sidebar";
import { useLayout } from "@gorth-com/primitive/providers/layout";
import { useNavigation } from "@/hooks/use-navigation";
import { useAppearance } from "@/providers/application";
import { navSignal } from "@/utils/constant";
import { secondary, tertiary } from "@/utils/settings-navigation";

export function RoleDashboardShell({
  children,
  role,
}: {
  children: ReactNode;
  role: "user" | "vice";
}) {
  const { collapsible, variant } = useLayout();
  const { sidebarOpen: defaultOpen } = useAppearance();
  const { user, auth } = useNavigation();
  const nav = { main: tertiary, secondary: navSignal };

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <Sidebar collapsible={collapsible} variant={variant}>
        <SidebarContent>
          <NavMaster items={[{ title: "Dashboard", url: `/${role}`, icon: LayoutDashboard }]} />
          <SidebarSeparator className="mx-0" />
          <NavSecondary items={secondary} />
        </SidebarContent>
        <SidebarFooter>
          <NavUser user={user} auth={auth} nav={nav} type="sidebar" side="right" size="lg" />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-w-0">
        <header className="flex h-14 items-center gap-3 border-b px-6">
          <SidebarTrigger aria-label="Toggle sidebar" />
          <div className="ml-auto">
            <NavUser user={user} auth={auth} nav={nav} type="navbar" side="bottom" align="end" size="icon" />
          </div>
        </header>
        <main className="container mx-auto flex w-full min-w-0 flex-1 flex-col p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
