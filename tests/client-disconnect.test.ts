import { describe, expect, it, vi } from "vitest";
import { createServerEntry } from "@tanstack/start-server-core/request-response";
import { handleClientDisconnect } from "@gorth-com/principle/modules/http/hono";

describe("incoming request cancellation", () => {
  it("catches cancellation before the real Start entry logs a fallback 500", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const controller = new AbortController();
      const entry = createServerEntry({
        fetch: (request) => handleClientDisconnect(request, async () => {
          controller.abort(Object.assign(new Error("aborted"), { code: "ECONNRESET" }));
          request.signal.throwIfAborted();
          return new Response("unreachable");
        }),
      });
      const response = await entry.fetch(
        new Request("http://localhost/account", { signal: controller.signal }),
      );
      expect(response.status).toBe(499);
      expect(log).not.toHaveBeenCalled();
    } finally {
      log.mockRestore();
    }
  });
  it.each([
    Object.assign(new Error("aborted"), { code: "ECONNRESET" }),
    new DOMException("The connection was closed.", "AbortError"),
  ])("settles the request's own abort quietly: %s", async (reason) => {
    const controller = new AbortController();
    const request = new Request("http://localhost/account", { signal: controller.signal });
    const response = await handleClientDisconnect(request, async () => {
      controller.abort(reason);
      request.signal.throwIfAborted();
      throw new Error("unreachable");
    });
    expect(response.status).toBe(499);
    expect(response.body).toBeNull();
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("does not hide an upstream reset on a live request", async () => {
    const error = Object.assign(new Error("upstream reset"), { code: "ECONNRESET" });
    await expect(handleClientDisconnect(new Request("http://localhost"), () => {
      throw error;
    })).rejects.toBe(error);
  });

  it("does not hide unrelated errors even after client cancellation", async () => {
    const controller = new AbortController();
    controller.abort(new Error("client disconnected"));
    const error = new Error("database failure");
    await expect(handleClientDisconnect(
      new Request("http://localhost", { signal: controller.signal }),
      () => { throw error; },
    )).rejects.toBe(error);
  });

  it("preserves redirects, cookies and streaming responses", async () => {
    const response = new Response("stream", {
      status: 302,
      headers: { Location: "/auth/desktop", "Set-Cookie": "session=test; HttpOnly" },
    });
    expect(await handleClientDisconnect(new Request("http://localhost"), () => response)).toBe(response);
  });
});
