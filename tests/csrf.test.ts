import { expect, it, vi } from "vitest";
import { startInstance } from "@/app/start";

async function run(headers: HeadersInit, handlerType = "serverFn", path = "/_serverFn/fixture") {
  const options = await startInstance.getOptions();
  const middleware = options.requestMiddleware![0];
  const next = vi.fn(() => new Response("allowed"));
  const response = await middleware.options.server!({
    request: new Request("https://app.example.test" + path, { headers }),
    handlerType,
    next,
  } as never);
  return { response: response as unknown as Response, next };
}

it.each<Record<string, string>>([
  { Origin: "https://app.example.test" },
  { "Sec-Fetch-Site": "same-origin" },
  { Referer: "https://app.example.test/settings" },
])("permits same-origin RPC requests: %j", async (headers) => {
  const { response, next } = await run(headers);
  expect(response.status).toBe(200);
  expect(next).toHaveBeenCalledOnce();
});

it.each<Record<string, string>>([
  { Origin: "https://evil.example" },
  { "Sec-Fetch-Site": "cross-site" },
  { Referer: "https://app.example.test.evil.example/" },
  {},
])("rejects cross-site or unverified RPC requests: %j", async (headers) => {
  const { response, next } = await run(headers);
  expect(response.status).toBe(403);
  expect(next).not.toHaveBeenCalled();
});

it("leaves OAuth callbacks to the existing auth security policy", async () => {
  const { response, next } = await run({ "Sec-Fetch-Site": "cross-site" }, "router", "/auth/callback/gorth");
  expect(response.status).toBe(200);
  expect(next).toHaveBeenCalledOnce();
});
