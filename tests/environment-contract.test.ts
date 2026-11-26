import { readFile } from "node:fs/promises";
import { afterEach, expect, it, vi } from "vitest";
import { resolveConfig } from "vite";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

it("reads every key declared in the maintained env example", async () => {
  const example = await readFile(
    new URL("../.env.example", import.meta.url),
    "utf8",
  );
  const keys = [...example.matchAll(/^([A-Z][A-Z0-9_]+)=/gm)].map(
    (match) => match[1],
  );
  expect(keys.length).toBeGreaterThan(15);
  const fixtures = keys.map((key, index) => ({
    key,
    value: "environment-contract-fixture-" + index,
  }));
  for (const { key, value } of fixtures) vi.stubEnv(key, value);
  vi.resetModules();
  const environment = await import("@/utils/environment");
  for (const { key, value } of fixtures) {
    if (key === "RATE_LIMIT_ENABLED")
      expect(environment.rateLimitEnabled).toBe(false);
    else if (key === "VERCEL" || key.startsWith("OTEL_"))
      expect(environment.vercelTelemetryEnabled).toBe(false);
    else expect(Object.values(environment)).toContain(value);
  }
});

it("enables telemetry only in Vercel without an external collector", async () => {
  vi.stubEnv("VERCEL", "1");
  for (const key of ["OTEL_EXPORTER_OTLP_ENDPOINT", "OTEL_EXPORTER_OTLP_TRACES_ENDPOINT",
    "OTEL_EXPORTER_OTLP_HEADERS", "OTEL_EXPORTER_OTLP_TRACES_HEADERS"]) vi.stubEnv(key, "");
  vi.resetModules();
  expect((await import("@/utils/environment")).vercelTelemetryEnabled).toBe(true);
  vi.stubEnv("OTEL_EXPORTER_OTLP_ENDPOINT", "https://external.invalid");
  vi.resetModules();
  expect((await import("@/utils/environment")).vercelTelemetryEnabled).toBe(false);
});

it("restricts Vite automatic exposure and keeps server secrets out of define", async () => {
  vi.stubEnv("SESSION_SECRET", "private-session-fixture-not-for-browser");
  vi.stubEnv("OAUTH_CLIENT_SECRET", "private-oauth-fixture-not-for-browser");
  vi.stubEnv("OAUTH_CLIENT_ID", "server-oauth-client-fixture");
  vi.stubEnv(
    "MINECRAFT_SIGNING_PRIVATE_KEY_BASE64",
    "private-key-fixture-not-for-browser",
  );
  vi.stubEnv("DATABASE_URL", "postgresql://private-fixture.invalid/database");
  vi.resetModules();
  const { default: config } = await import("../vite.config");
  expect(config.envPrefix).toEqual(["VITE_PUBLIC_", "OAUTH_COOKIE_PREFIX"]);
  const resolved = await resolveConfig(
    { ...config, configFile: false, envDir: false },
    "serve",
    "test",
  );
  const publicConfiguration = JSON.stringify({
    define: resolved.define,
    env: resolved.env,
  });
  expect(publicConfiguration).not.toContain("private-session-fixture");
  expect(publicConfiguration).not.toContain("private-oauth-fixture");
  expect(publicConfiguration).not.toContain("server-oauth-client-fixture");
  expect(publicConfiguration).not.toContain("private-key-fixture");
  expect(publicConfiguration).not.toContain("private-fixture.invalid");
});
