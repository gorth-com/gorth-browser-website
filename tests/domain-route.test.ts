import { beforeEach, expect, it, vi } from "vitest";
const fixture = vi.hoisted(() => ({
  user: vi.fn(),
  list: vi.fn(),
  write: vi.fn(),
  remove: vi.fn(),
}));
vi.mock("@/lib/auth/server", () => ({ authServer: {} }));
vi.mock("@/models/user", () => ({ rawGetUser: fixture.user }));
vi.mock("@/lib/auth/config", () => ({
  getAuthConfig: () => ({ origin: "https://app.test" }),
  assertSameOrigin: (request: Request) => {
    if (request.headers.get("origin") !== "https://app.test")
      throw new Error("Wrong origin");
  },
}));
vi.mock("@/models/browser-snapshot", () => ({
  rawListSnapshots: fixture.list,
  rawSaveSnapshot: fixture.write,
  rawDeleteSnapshot: fixture.remove,
  rawGetSnapshot: fixture.list,
}));
import { createTestApi as createApi } from "./server-api";
const api = createApi();
const endpoint = "/sync";
const mutation = "POST";

beforeEach(() => {
  vi.resetAllMocks();
  fixture.user.mockResolvedValue({ id: "authenticated-owner" });
  fixture.list.mockResolvedValue([]);
});

it("retains domain reads and uses server-authenticated ownership", async () => {
  const response = await api.request("https://app.test" + endpoint);
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(fixture.list).toHaveBeenCalledWith("authenticated-owner");
});

it("rejects missing sessions and cross-origin cookie mutations before services", async () => {
  fixture.user.mockResolvedValueOnce(null);
  expect((await api.request("https://app.test" + endpoint)).status).toBe(401);
  for (const origin of ["https://attacker.test", ""]) {
    const response = await api.request("https://app.test" + endpoint, {
      method: mutation,
      headers: { Origin: origin, "Content-Type": "application/json" },
      body: "{}",
    });
    expect(response.status).toBe(403);
    expect(response.headers.get("cache-control")).toBe("no-store");
  }
  expect(fixture.write).not.toHaveBeenCalled();
});

it("preserves bounded body parsing, validation errors and safe service failures", async () => {
  const response = await api.request("https://app.test" + endpoint, {
    method: mutation,
    headers: { Origin: "https://app.test", "Content-Type": "text/plain" },
    body: "{}",
  });
  expect(response.status).toBe(415);
  const invalid = await api.request("https://app.test" + endpoint, {
    method: mutation,
    headers: { Origin: "https://app.test", "Content-Type": "application/json" },
    body: "{invalid",
  });
  expect(invalid.status).toBe(400);
  expect(fixture.write).not.toHaveBeenCalled();
  fixture.list.mockRejectedValueOnce(new Error("private-database-details"));
  const failure = await api.request("https://app.test" + endpoint);
  expect(failure.status).toBe(503);
  expect(await failure.text()).not.toContain("private-database-details");
});

it("keeps OPTIONS, HEAD, Allow and API 404 responses", async () => {
  const options = await api.request("https://app.test" + endpoint, {
    method: "OPTIONS",
  });
  expect(options.status).toBe(204);
  expect(options.headers.get("allow")).toContain(mutation);
  const head = await api.request("https://app.test" + endpoint, {
    method: "HEAD",
  });
  expect(head.status).toBe(200);
  expect(await head.text()).toBe("");
  const unsupported = await api.request("https://app.test" + endpoint, {
    method: "PUT",
  });
  expect(unsupported.status).toBe(405);
  const missing = await api.request("https://app.test" + endpoint + "/missing");
  expect(missing.status).toBe(404);
});
