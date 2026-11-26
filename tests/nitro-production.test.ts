import { spawn, execFile } from "node:child_process";
import { once } from "node:events";
import { promisify } from "node:util";
import { createServer } from "node:net";
import { readFile, cp, rm } from "node:fs/promises";
import path from "node:path";
import { beforeAll, afterAll, expect, it } from "vitest";

const run = promisify(execFile);
const root = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const launcher = root.includes("launcher-website");
const output = path.join(root, ".vite/test-builds/node");
const vercel = path.join(root, ".vite/test-builds/vercel");
const environment = {
  ...process.env,
  NODE_ENV: "production",
  VITE_PUBLIC_APP_URL: "http://localhost",
  VITE_PUBLIC_AUTH_URL: "http://localhost",
  OAUTH_CLIENT_ID: "nitro-test",
  OAUTH_CLIENT_SECRET: "nitro-test-client-secret",
  SESSION_SECRET: "nitro-test-session-secret-at-least-32-characters",
  DATABASE_URL: "",
  OAUTH_COOKIE_PREFIX: "nitro-test",
  PORT: "0",
  NITRO_PORT: "0",
  HOST: "127.0.0.1",
  NITRO_HOST: "127.0.0.1",
};
let child: ReturnType<typeof spawn> | undefined;
let origin = "";

async function build(preset: string, directory: string) {
  await run(
    process.execPath,
    [
      "--input-type=module",
      "--eval",
      `
    import { createBuilder } from "vite";
    const builder = await createBuilder({ configLoader: "runner", cacheDir: ".vite/tests/build-cache", envDir: false, mode: "production", nitro: { buildDir: ".vite/test-builds/nitro-cache" } });
    await builder.buildApp();
  `,
    ],
    {
      cwd: root,
      env: {
        ...environment,
        NITRO_PRESET: preset,
        VERCEL: preset === "vercel" ? "1" : "",
      },
      maxBuffer: 16 * 1024 * 1024,
      timeout: 120000,
    },
  );
  const built = path.join(
    root,
    preset === "vercel" ? ".vercel/output" : ".output",
  );
  await rm(directory, { recursive: true, force: true });
  await cp(built, directory, { recursive: true });
}

beforeAll(async () => {
  await build("node-server", output);
  const socket = createServer();
  socket.listen(0, "127.0.0.1");
  await once(socket, "listening");
  const address = socket.address();
  if (!address || typeof address === "string")
    throw new Error("Missing test port");
  origin = "http://127.0.0.1:" + address.port;
  await new Promise<void>((resolve, reject) =>
    socket.close((error) => (error ? reject(error) : resolve())),
  );
  const nativeEnvironment = {
    ...environment,
    PORT: String(address.port),
    NITRO_PORT: String(address.port),
  };
  child = spawn(process.execPath, [path.join(output, "server/index.mjs")], {
    cwd: root,
    env: nativeEnvironment,
    stdio: ["ignore", "pipe", "pipe"],
  });
  let logs = "";
  child.stdout!.on("data", (value) => {
    logs += String(value);
  });
  child.stderr!.on("data", (value) => {
    logs += String(value);
  });
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      clearInterval(poll);
      reject(new Error("Nitro did not listen: " + logs.slice(-1500)));
    }, 15000);
    const poll = setInterval(async () => {
      try {
        const response = await fetch(origin + "/health");
        if (response.status === 200) {
          clearInterval(poll);
          clearTimeout(timer);
          resolve();
        }
      } catch {
        /* Wait for the isolated Nitro listener. */
      }
      if (child?.exitCode !== null) {
        clearInterval(poll);
        clearTimeout(timer);
        reject(new Error("Nitro exited: " + logs.slice(-1500)));
      }
    }, 50);
  });
}, 180000);

afterAll(async () => {
  if (child && child.exitCode === null) {
    const exited = once(child, "exit");
    child.kill("SIGTERM");
    await exited;
  }
});

it("serves processed HTML for React/auth pages and real API responses on the same server", async () => {
  const health = await fetch(origin + "/health");
  expect(await health.json()).toEqual({ status: "ok" });
  for (const url of [
    "/",
    "/download",
    "/account",
    "/auth/desktop",
    "/auth/desktop/complete",
    "/auth/sign-in",
    "/auth/error",
  ]) {
    const response = await fetch(origin + url);
    expect(response.status, url).toBe(200);
    expect(response.headers.get("content-type"), url).toContain("text/html");
    const html = await response.text();
    expect(html).not.toContain("/app/main.tsx");
    const script = html.match(/src="(\/assets\/[^"]+\.js)"/)?.[1];
    expect(script, url).toBeTruthy();
    expect((await fetch(origin + script)).status).toBe(200);
  }
  expect((await fetch(origin + "/assets/missing.js")).status).toBe(404);
  const sitemap = await fetch(origin + "/sitemap.xml");
  expect(sitemap.headers.get("content-type")).toContain("application/xml");
  expect(await sitemap.text()).toContain("<urlset");
  const robots = await fetch(origin + "/robots.txt");
  expect(await robots.text()).toContain("Disallow: /auth/");
  const catalog = await fetch(origin + "/download/catalog");
  expect(catalog.headers.get("content-type")).toContain("application/json");
  expect(await catalog.json()).toHaveProperty("items");
  const privatePage = await fetch(origin + "/account");
  expect(privatePage.headers.get("cache-control")).toBe("no-store");
  expect(privatePage.headers.get("x-robots-tag")).toContain("noindex");
  const complete = await fetch(origin + "/auth/desktop/complete");
  expect(complete.headers.get("referrer-policy")).toBe("no-referrer");
  const auth = await fetch(origin + "/auth/get-session");
  expect(auth.status).toBe(503);
  expect(await auth.json()).toEqual({ error: "auth_unavailable" });
  expect(auth.headers.get("cache-control")).toBe("no-store");
  const backchannel = await fetch(origin + "/auth/backchannel-logout", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{}",
  });
  expect(backchannel.status).toBe(400);
  expect(await backchannel.json()).toEqual({ error: "invalid_request" });
  const missing = await fetch(
    origin + (launcher ? "/profile/missing" : "/sync/missing"),
  );
  expect(missing.status).toBe(404);
  expect(missing.headers.get("content-type")).toContain("application/json");
});

it("retains method handling instead of rendering the SPA for an API mutation", async () => {
  const head = await fetch(origin + "/health", { method: "HEAD" });
  expect(head.status).toBe(200);
  expect(await head.text()).toBe("");
  const response = await fetch(origin + "/health", { method: "POST" });
  expect(response.status).toBe(405);
  expect(response.headers.get("allow")).toContain("GET");
});

it("builds a Nitro Vercel Web entry preserving raw request bodies and keep-alive", async () => {
  await build("vercel", vercel);
  const configuration = JSON.parse(
    await readFile(
      path.join(vercel, "functions/__server.func/.vc-config.json"),
      "utf8",
    ),
  );
  const manifest = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
  expect(configuration.runtime).toBe("nodejs" + manifest.engines.node);
  expect(configuration.shouldAddHelpers).toBe(false);
  const routes = JSON.parse(
    await readFile(path.join(vercel, "config.json"), "utf8"),
  );
  expect(routes.version).toBe(3);
  expect(routes.routes.length).toBeGreaterThan(0);
  const entry = path.join(vercel, "functions/__server.func/index.mjs");
  const adapter = spawn(
    process.execPath,
    [
      "--input-type=module",
      "--eval",
      `
    import { createServer } from "node:http";
    import { toNodeHandler } from "nitro/h3";
    const { default: handler } = await import(${JSON.stringify(entry)});
    if (typeof handler.fetch !== "function") throw new Error("Expected native Nitro Web entry");
    createServer(toNodeHandler(handler)).listen(0, "127.0.0.1", function () {
      console.log("adapter-ready http://127.0.0.1:" + this.address().port);
    });
  `,
    ],
    { cwd: root, env: environment, stdio: ["ignore", "pipe", "pipe"] },
  );
  let adapterLogs = "";
  adapter.stderr!.on("data", (value) => {
    adapterLogs += String(value);
  });
  try {
    const adapterOrigin = await new Promise<string>((resolve, reject) => {
      let logs = "";
      const timer = setTimeout(
        () =>
          reject(
            new Error("Vercel adapter did not listen: " + logs.slice(-1000)),
          ),
        10000,
      );
      adapter.stdout!.on("data", (value) => {
        logs += String(value);
        const url = logs.match(
          /adapter-ready (http:\/\/127\.0\.0\.1:\d+)/,
        )?.[1];
        if (url) {
          clearTimeout(timer);
          resolve(url);
        }
      });
      adapter.stderr!.on("data", (value) => {
        logs += String(value);
      });
      adapter.once("error", (error) => {
        clearTimeout(timer);
        reject(error);
      });
    });
    expect(await (await fetch(adapterOrigin + "/health")).json()).toEqual({
      status: "ok",
    });
    const complete = await fetch(adapterOrigin + "/auth/desktop/complete");
    expect(complete.status).toBe(200);
    expect(await complete.text()).not.toContain("/app/main.tsx");
    const post = await fetch(adapterOrigin + "/auth/backchannel-logout", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: "logout_token=" + "x".repeat(32769),
    });
    expect(post.status).toBe(413);
    expect(await post.json()).toEqual({ error: "invalid_request" });
  } catch (error) {
    throw new Error("Vercel HTTP fixture failed: " + adapterLogs.slice(-3000), {
      cause: error,
    });
  } finally {
    if (adapter.exitCode === null) {
      const exited = once(adapter, "exit");
      adapter.kill("SIGTERM");
      await exited;
    }
  }
}, 180000);
