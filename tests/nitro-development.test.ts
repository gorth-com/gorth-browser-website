import { once } from "node:events";
import { createServer as createSocket } from "node:net";
import { createServer } from "vite";
import { expect, it } from "vitest";

it("runs TanStack SSR UI and server routes together in the real Vite development server", async () => {
  const socket = createSocket();
  socket.listen(0, "127.0.0.1");
  await once(socket, "listening");
  const address = socket.address();
  if (!address || typeof address === "string")
    throw new Error("Missing test port");
  await new Promise<void>((resolve, reject) =>
    socket.close((error) => (error ? reject(error) : resolve())),
  );
  const server = await createServer({
    configFile: new URL("../vite.config.ts", import.meta.url).pathname,
    configLoader: "runner",
    envDir: false,
    cacheDir: ".vite/tests/dev-cache",
    // Keep generated test cache outside installed dependencies.
    nitro: { buildDir: ".vite/test-builds/nitro-dev-cache" },
    mode: "test",
    server: {
      host: "127.0.0.1",
      port: address.port,
      strictPort: true,
      open: false,
    },
  });
  try {
    await server.listen();
    const origin = "http://127.0.0.1:" + address.port;
    const themed = await fetch(origin + "/", {
      headers: { Cookie: "color_theme=dark;layout_width=wide;dir=rtl" },
    });
    const themedHtml = await themed.text();
    expect(themedHtml).toContain('class="dark"');
    expect(themedHtml).toContain('dir="rtl"');
    expect(themedHtml).toContain('wide="wide"');
    const api = await fetch(origin + "/health");
    expect(await api.json()).toEqual({ status: "ok" });
    const invalidMethod = await fetch(origin + "/health", { method: "POST" });
    expect(invalidMethod.status).toBe(405);
    expect(invalidMethod.headers.get("allow")).toBe("GET, HEAD, OPTIONS");
    const adminPage = await fetch(origin + "/admin/external-origin", {
      redirect: "manual",
      headers: { Accept: "text/html" },
    });
    expect(adminPage.status).toBe(307);
    expect(adminPage.headers.get("location")).toContain("/auth/sign-in");
    const adminApi = await fetch(origin + "/internal/admin/external-origin");
    expect(adminApi.status).toBe(401);
    expect(adminApi.headers.get("cache-control")).toBe("no-store");
    for (const path of [
      "/",
      "/account",
      "/auth/desktop",
      "/auth/desktop/complete",
    ]) {
      const response = await fetch(origin + path);
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toContain("text/html");
      const html = await response.text();
      expect(html).toContain("virtual:tanstack-start-dev-client-entry");
      expect(html).not.toContain("/app/main.tsx");
      expect(html).toContain("<html");
    }
    const module = await fetch(
      origin + "/@id/virtual:tanstack-start-dev-client-entry",
    );
    expect(module.status).toBe(200);
    expect(module.headers.get("content-type")).toContain("javascript");
  } finally {
    await server.close();
  }
}, 60000);
