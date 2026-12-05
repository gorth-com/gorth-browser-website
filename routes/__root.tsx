import { createServerFn } from "@tanstack/react-start";
import { readAppearance, themeBootstrap } from "@/utils/appearance";
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import { Suspense, type PropsWithChildren } from "react";
import { ApplicationProvider } from "@/providers/application";
import RootLayout from "@/layouts/root";
import NotFoundPage from "@/pages/not-found/index";
import InternalServerErrorPage from "@/pages/internal-server-error/index";
import { SuspenseProgress } from "@/components/suspense-progress";
import styles from "@/styles/globals.css?url";

const getAppearance = createServerFn({ method: "GET" }).handler(async () => {
  const { getCookie } = await import("@tanstack/react-start/server");
  return readAppearance(getCookie);
});
export const Route = createRootRoute({
  loader: async () => ({ appearance: await getAppearance() }),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Gorth Browser" },
      {
        name: "description",
        content:
          "Organize your tabs, make room for focus, and browse in a workspace that feels like yours.",
      },
    ],
    links: [
      { rel: "stylesheet", href: styles },
      { rel: "icon", href: "/icon.svg", type: "image/svg+xml" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,100..900;1,100..900&display=swap",
      },
    ],
  }),
  shellComponent: Document,
  component: () => (
    <ApplicationProvider appearance={Route.useLoaderData().appearance}>
      <RootLayout>
        <Suspense fallback={null}>
          <SuspenseProgress />
        </Suspense>
        <Outlet />
      </RootLayout>
    </ApplicationProvider>
  ),
  notFoundComponent: NotFoundPage,
  errorComponent: InternalServerErrorPage,
});

function Document({ children }: PropsWithChildren) {
  const { appearance } = Route.useLoaderData();
  return (
    <html
      lang="en"
      color-ground={appearance.ground}
      color-paint={appearance.paint}
      color-chart={appearance.chart}
      dir={appearance.direction}
      data-theme={appearance.theme}
      className={appearance.theme === "system" ? undefined : appearance.theme}
      {...{ wide: appearance.width === "wide" ? "wide" : "contained" }}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
        <HeadContent />
      </head>
      <body className="flex min-h-svh flex-col font-sans antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}
