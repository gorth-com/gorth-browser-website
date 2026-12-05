import { betterAuth } from "better-auth";
import { expect, it, vi } from "vitest";
import { handleClientDisconnect } from "@gorth-com/principle/modules/http/hono";

it("handles a disconnected auth POST before Better Call logs SERVER_ERROR", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  try {
    const auth = betterAuth({
      baseURL: "http://localhost",
      basePath: "/auth",
      secret: "isolated-auth-disconnect-fixture-32-bytes",
      onAPIError: { throw: true },
      rateLimit: { enabled: false },
      logger: { disabled: true },
    });
    const controller = new AbortController();
    const reason = Object.assign(new Error("aborted"), { code: "ECONNRESET" });
    const request = new Request("http://localhost/auth/sign-in/social", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost" },
      signal: controller.signal,
      body: new ReadableStream({
        pull(stream) { controller.abort(reason); stream.error(reason); },
      }),
      duplex: "half",
    } as RequestInit);
    const response = await handleClientDisconnect(request, () => auth.handler(request));
    expect(response.status).toBe(499);
    expect(log).not.toHaveBeenCalled();
    const invalid = await auth.handler(new Request("http://localhost/auth/sign-in/social", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost" },
      body: JSON.stringify({ provider: "not-configured" }),
    }));
    expect(invalid.status).toBeGreaterThanOrEqual(400);
    expect(invalid.status).toBeLessThan(500);
  } finally { log.mockRestore(); }
});
