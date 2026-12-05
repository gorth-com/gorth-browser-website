import { readFile } from "node:fs/promises";
import { expect, it } from "vitest";
import { authPagePaths, isBackendPath } from "@/app/routing";

it("keeps auth screens as SSR UI routes and callback routes as server handlers", async () => {
  for (const path of authPagePaths) {
    expect(isBackendPath(path)).toBe(false);
    const route = await readFile(
      new URL("../routes" + path + "/index.tsx", import.meta.url),
      "utf8",
    );
    expect(route).toContain("component: Page");
  }
  expect(isBackendPath("/auth/callback/gorth")).toBe(true);
  const handler = await readFile(
    new URL("../routes/-auth.ts", import.meta.url),
    "utf8",
  );
  expect(handler).toContain("authServer.handler(context.req.raw)");
  const config = await readFile(
    new URL("../vite.config.ts", import.meta.url),
    "utf8",
  );
  expect(config).toContain('server: { entry: "app/server.ts" }');
  expect(config).not.toContain('entry: "app/client.tsx"');
});
