import { createServer } from "node:http";
import { once } from "node:events";
import { describe, expect, it } from "vitest";
import { H3, toNodeHandler } from "nitro/h3";

describe("Nitro/H3 Node adapter", () => {
  it("preserves callback URL, redirects, multiple cookies and request bodies", async () => {
    const app = new H3();
    app.get("/auth/callback/gorth", (context) => {
      context.res.headers.append(
        "Set-Cookie",
        "gorth.session_token=fixture; HttpOnly; Path=/; SameSite=Lax",
      );
      context.res.headers.append(
        "Set-Cookie",
        "gorth.oauth_state=; Max-Age=0; HttpOnly; Path=/; SameSite=Lax",
      );
      return new Response(null, {
        status: 302,
        headers: {
          Location: "/account?from=" + context.url.searchParams.get("state"),
        },
      });
    });
    app.post("/echo", async (context) =>
      Response.json(await context.req.json()),
    );
    const server = createServer(toNodeHandler(app));
    server.listen(0, "127.0.0.1");
    try {
      await once(server, "listening");
      const address = server.address();
      if (!address || typeof address === "string")
        throw new Error("Missing test server address");
      const origin = "http://127.0.0.1:" + address.port;
      const response = await fetch(
        origin + "/auth/callback/gorth?state=fixture",
        { redirect: "manual" },
      );
      expect(response.status).toBe(302);
      expect(response.headers.get("location")).toBe("/account?from=fixture");
      expect(response.headers.getSetCookie()).toHaveLength(2);
      expect(response.headers.getSetCookie().join(";")).toContain("HttpOnly");
      const echo = await fetch(origin + "/echo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fixture: true }),
      });
      expect(await echo.json()).toEqual({ fixture: true });
    } finally {
      server.closeAllConnections();
      await new Promise<void>((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      );
    }
  });
});
