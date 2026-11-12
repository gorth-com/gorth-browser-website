import { access, readFile } from "node:fs/promises";
import { afterEach, expect, it, vi } from "vitest";
import { resolveConfig } from "vite";
import config from "../vite.config";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

it("uses TanStack Start to own SSR and Nitro only for deployment", () => {
  expect(config.plugins?.length).toBeGreaterThan(0);
  expect(config).not.toHaveProperty("cacheDir");
  expect(config).not.toHaveProperty("environments.ssr");
});

it("loads only public compile-time metadata through Vite's environment loader", async () => {
  vi.stubEnv("NODE_ENV", "test");
  vi.stubEnv("SESSION_SECRET", "private-resolved-config-fixture");
  vi.stubEnv(
    "MINECRAFT_SIGNING_PRIVATE_KEY_BASE64",
    "private-resolved-key-fixture",
  );
  vi.stubEnv("OAUTH_COOKIE_PREFIX", "native-prefix-fixture");
  vi.stubEnv("VITE_PUBLIC_AUTH_URL", "https://sso.example.test");
  const resolved = await resolveConfig(
    {
      configFile: new URL("../vite.config.ts", import.meta.url).pathname,
      configLoader: "runner",
      envDir: false,
    },
    "build",
    "production",
    "production",
  );
  expect(resolved.envPrefix).toEqual(["VITE_PUBLIC_", "OAUTH_COOKIE_PREFIX"]);
  expect(resolved.env.VITE_PUBLIC_AUTH_URL).toBe("https://sso.example.test");
  expect(resolved.env).not.toHaveProperty("SESSION_SECRET");
  expect(resolved.env).not.toHaveProperty(
    "MINECRAFT_SIGNING_PRIVATE_KEY_BASE64",
  );
  expect(resolved.env.OAUTH_COOKIE_PREFIX).toBe("native-prefix-fixture");
  expect(
    JSON.stringify({ define: resolved.define, env: resolved.env }),
  ).not.toContain("private-resolved-");
});

it("calls Vite directly with a single native Start/Nitro configuration", async () => {
  const manifest = JSON.parse(
    await readFile(new URL("../package.json", import.meta.url), "utf8"),
  );
  expect(manifest.scripts.build).toMatch(/^vite build(?: |$)/);
  for (const file of [
    "configs/application.ts",
    "postcss.config.mjs",
    "app/renderer.ts",
    "rolldown.config.ts",
    "scripts/build.mjs",
    "scripts/vercel-output.mjs",
  ]) {
    await expect(
      access(new URL("../" + file, import.meta.url)),
    ).rejects.toMatchObject({ code: "ENOENT" });
  }
});
