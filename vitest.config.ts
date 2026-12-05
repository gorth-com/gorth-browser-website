import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  envDir: false,
  cacheDir: join(tmpdir(), "gorth-tests", "gorth-browser-website", "vite"),
  define: { "import.meta.env.OAUTH_COOKIE_PREFIX": JSON.stringify("gorth") },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    cache: false,
    fsModuleCachePath: join(tmpdir(), "gorth-tests", "gorth-browser-website", "fs"),
    include: ["tests/**/*.test.ts"],
    restoreMocks: true,
    fileParallelism: false,
    testTimeout: 15000,
  },
});
