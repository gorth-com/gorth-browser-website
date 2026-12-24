import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
const fixture = vi.hoisted(() => ({
  social: vi.fn(),
  signOut: vi.fn(),
  reset: vi.fn(),
  data: null as { user: { id: string } } | null,
  isPending: false,
  error: null as Error | null,
}));
vi.mock("@/lib/auth/client", () => ({
  authClient: {
    signIn: { social: fixture.social },
    signOut: fixture.signOut,
    getSession: async () => ({ data: fixture.data, error: fixture.error }),
    useSession: () => fixture,
  },
  sessionRetry: { reset: fixture.reset },
}));
import { useAuth } from "@/hooks/use-auth";

function actions() {
  let result!: ReturnType<typeof useAuth>;
  function Consumer() {
    result = useAuth();
    return null;
  }
  renderToStaticMarkup(createElement(Consumer));
  return result;
}
beforeEach(() => {
  vi.clearAllMocks();
  fixture.data = null;
  fixture.isPending = false;
  fixture.error = null;
  fixture.social.mockResolvedValue({ error: null });
});
afterEach(() => {
  vi.unstubAllGlobals();
});

it("refreshes the account and signs out through the native session client", async () => {
  const replace = vi.fn();
  vi.stubGlobal("window", { location: { replace } });
  fixture.data = { user: { id: "account-id" } };
  fixture.signOut.mockResolvedValue({ error: null });

  const auth = actions();
  await expect(auth.refresh()).resolves.toEqual(fixture.data.user);
  await auth.logout("https://external.example");

  expect(fixture.signOut).toHaveBeenCalledOnce();
  expect(fixture.reset).toHaveBeenCalledOnce();
  expect(replace).toHaveBeenCalledWith("/account");
});
it("uses native session loading, account and errors", () => {
  fixture.isPending = true;
  expect(actions().loading).toBe(true);
  fixture.isPending = false;
  fixture.data = { user: { id: "account-id" } };
  expect(actions()).toMatchObject({
    authenticated: true,
    account: fixture.data.user,
  });
  fixture.error = new Error("Session unavailable");
  expect(actions().error).toBe(fixture.error);
});
it("uses the existing native genericOAuth operation and suppresses overlapping actions", async () => {
  const auth = actions();
  await auth.login("/");
  await auth.register("/");
  expect(fixture.social).toHaveBeenCalledExactlyOnceWith({
    provider: "gorth",
    callbackURL: "/",
    errorCallbackURL: "/auth/error",
  });
});
it("registration uses the same SSO flow with a home callback", async () => {
  await actions().register("/");
  expect(fixture.social).toHaveBeenCalledExactlyOnceWith({
    provider: "gorth",
    callbackURL: "/",
    errorCallbackURL: "/auth/error",
  });
});
it("releases the action lock after errors and does not expose provider diagnostics", async () => {
  const auth = actions();
  fixture.social.mockResolvedValueOnce({
    error: { message: "private details" },
  });
  await expect(auth.login("/")).rejects.toThrow(
    "Sign in is unavailable. Please try again.",
  );
  await auth.register("/");
  expect(fixture.social).toHaveBeenCalledTimes(2);
});
