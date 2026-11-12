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
import { SuspenseProgress } from "@/components/suspense-progress";
import styles from "@/styles/globals.css?url";

export const Route = createRootRoute({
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
    <ApplicationProvider>
      <RootLayout>
        <Suspense fallback={null}>
          <SuspenseProgress />
        </Suspense>
        <Outlet />
      </RootLayout>
    </ApplicationProvider>
  ),
  notFoundComponent: NotFoundPage,
});

function Document({ children }: PropsWithChildren) {
  return (
    <html
      lang="en"
      color-ground="neutral"
      color-paint="primary"
      color-chart="neutral"
      {...{ wide: "contained" }}
      suppressHydrationWarning
    >
      <head>
        <HeadContent />
      </head>
      <body className="flex min-h-svh flex-col font-sans antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}
