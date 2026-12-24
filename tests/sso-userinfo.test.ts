import { beforeEach, expect, it, vi } from "vitest";
vi.mock("@tanstack/react-start/server-only", () => ({}));
const fixture = vi.hoisted(() => ({ caller: vi.fn() }));
vi.mock("@gorth-com/structure/utils/requester", () => ({ requester: fixture.caller }));
vi.mock("@/lib/auth/config", () => ({
  getAuthConfig: () => ({ ssoOrigin: "https://sso.example.test" }),
}));

beforeEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  fixture.caller.mockResolvedValue({
    data: { sub: "sso-subject", status: "active" },
  });
});

it("coalesces concurrent SSO checks without caching completed results", async () => {
  let complete!: (value: { data: Record<string, unknown> }) => void;
  fixture.caller.mockReturnValueOnce(
    new Promise((resolve) => {
      complete = resolve;
    }),
  );
  const { rawGetSsoUserInfo } = await import("@/services/sso-userinfo");
  const first = rawGetSsoUserInfo("private-access-token");
  const second = rawGetSsoUserInfo("private-access-token");
  await vi.waitFor(() => expect(fixture.caller).toHaveBeenCalledTimes(1));
  complete({ data: { sub: "sso-subject", status: "active" } });
  const [one, two] = await Promise.all([first, second]);
  expect(one).toBe(two);
  expect(Object.isFrozen(one)).toBe(true);
  await rawGetSsoUserInfo("private-access-token");
  expect(fixture.caller).toHaveBeenCalledTimes(2);
  const input = fixture.caller.mock.calls[0][0];
  expect(input.url.href).toBe("https://sso.example.test/auth/oauth2/userinfo");
  expect(input).toMatchObject({
    method: "GET",
    cache: "no-store",
    redirect: "error",
    timeout: 10_000,
    headers: { Authorization: "Bearer private-access-token" },
  });
});

it("never merges identities from different credentials", async () => {
  const { rawGetSsoUserInfo } = await import("@/services/sso-userinfo");
  await Promise.all([
    rawGetSsoUserInfo("access-token-one"),
    rawGetSsoUserInfo("access-token-two"),
  ]);
  expect(fixture.caller).toHaveBeenCalledTimes(2);
});

it("fails closed on SSO errors instead of using a previous successful identity", async () => {
  const { rawGetSsoUserInfo } = await import("@/services/sso-userinfo");
  await rawGetSsoUserInfo("private-access-token");
  fixture.caller.mockRejectedValueOnce(new Error("SSO unavailable"));
  await expect(rawGetSsoUserInfo("private-access-token")).rejects.toMatchObject({
    code: "unavailable",
  });
  await rawGetSsoUserInfo("private-access-token");
  expect(fixture.caller).toHaveBeenCalledTimes(3);
});
