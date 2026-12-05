import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    tanstackStart({
      srcDirectory: ".",
      start: { entry: "app/start.ts" },
      server: { entry: "app/server.ts" },
      router: {
        entry: "app/router.tsx",
        routesDirectory: "routes",
        generatedRouteTree: "app/routeTree.gen.ts",
      },
    }),
    nitro({
      services: { ssr: { entry: "./app/server.ts" } },
      // Hono and Better Auth clone native Response objects and their headers.
      features: { fastResponse: false },
      plugins: ["./plugins/telemetry.ts"],
      traceDeps: ["react", "react-dom"],
    }),
    react(),
    tailwindcss(),
  ],
  envPrefix: ["VITE_PUBLIC_", "OAUTH_COOKIE_PREFIX"],
  ssr: {
    external: ["better-auth", "@better-auth/electron"],
    noExternal: ["tailwindcss", "tw-animate-css", "@gorth-com/primitive"],
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
    dedupe: ["react", "react-dom", "@tanstack/react-router"],
    tsconfigPaths: true,
  },
});
