import { useAppearance } from "@/providers/application";
import type { ReactNode } from "react";
import { Link } from "@gorth-com/primitive/cores/tanstack/router";
import { useLocation } from "@gorth-com/primitive/cores/tanstack/router";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { Header } from "@/layouts/header";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@gorth-com/primitive/custom/sidebar";
import { useNavigation } from "@/hooks/use-navigation";
import {
  dashboardNavigation,
  settingsNavigation,
  headerNavigation,
  navSignal,
  product,
} from "@/utils/constant";
import { Footer } from "@/layouts/website-footer";
import { AppBrand } from "@/components/app-brand";
import { Globe, LayoutDashboard, Server } from "@gorth-com/primitive/cores/lucide";
import { secondary, serviceSettingsNavigation, tertiary } from "@/utils/settings-navigation";
import { usePlatformServices } from "@/queries/platform-service";
import { platformServiceAdminPath } from "@/utils/platform-service";

export function DashboardShell({
  children,
  section = "account",
}: {
  children: ReactNode;
  section?: "account" | "settings" | "admin";
}) {
  const appearance = useAppearance();
  const pathname = useLocation({ select: (location) => location.pathname });
  const { user, auth } = useNavigation();
  const services = usePlatformServices(section === "admin");
  const navMain = (
    section === "admin"
      ? [
          { title: "Dashboard", url: "/admin", icon: LayoutDashboard },
          { title: "External origins", url: "/admin/external-origin", icon: Globe },
          { title: "Service", url: "/admin/service", icon: Server, items: [
              { title: "All services", url: "/admin/service" },
              ...(services.data ?? []).filter(({ enabled }) => enabled)
                .map(({ name, endpoint }) => ({ title: name, url: platformServiceAdminPath(endpoint) })),
            ] },
        ]
      : section === "settings" ? [...settingsNavigation, ...serviceSettingsNavigation] : dashboardNavigation
  ).map((item) => ({
    ...item,
    isActive:
      pathname === item.url ||
      (item.url !== "/account" && item.url !== "/settings" && pathname.startsWith(item.url + "/")),
  }));
  const title =
    navMain.find((item) => item.isActive)?.title ??
    (section === "settings" ? "Settings" : undefined) ??
    secondary.find((item) => item.url === pathname)?.title ??
    (pathname.startsWith("/group/")
      ? "Tab group"
      : pathname.startsWith("/workspace/")
        ? "Workspace"
        : "Dashboard");
  return (
    <SidebarProvider defaultOpen={appearance.sidebarOpen}>
      <AppSidebar
        data={{
          user,
          brand: { name: product.name, logo: "/icon.svg" },
          navMain,
          navSecondary: secondary,
          navDropdown: tertiary,
          navSignal,
          projects: [],
        }}
        auth={auth}
      />
      <SidebarInset className="min-w-0">
        <Header
          mode="dashboard"
          user={user}
          auth={auth}
          nav={headerNavigation}
          left={
            <div className="flex min-w-0 items-center gap-3">
              <Link to="/" aria-label="Home" className="md:hidden">
                <AppBrand />
              </Link>
              <SidebarTrigger />
              <span className="truncate text-sm font-medium">{title}</span>
            </div>
          }
        />
        <main id="main-content" className="flex min-w-0 flex-1 flex-col">
          <div className="container mx-auto flex w-full min-w-0 flex-1 flex-col gap-6 p-6">
            {children}
          </div>
        </main>
        <Footer />
      </SidebarInset>
    </SidebarProvider>
  );
}
