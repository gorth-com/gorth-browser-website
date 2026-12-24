import { authClient, sessionRetry } from "@/lib/auth/client";
import { resolveAccountReturnPath as resolveInternalPath } from "@gorth-com/structure/utils/formatter";

export async function me() {
  const result = await authClient.getSession();
  if (result.error) throw new Error("Account service is unavailable");
  return result.data?.user ?? null;
}
export function useAuthAccount() {
  const { data, isPending, error } = authClient.useSession();
  return {
    data: data ? { user: data.user } : undefined,
    isPending,
    isError: Boolean(error),
    error,
  };
}

export async function login(returnTo: unknown = "/account") {
  const result = await authClient.signIn.social({
    provider: "gorth",
    callbackURL: resolveInternalPath(returnTo),
    errorCallbackURL: "/auth/error",
  });
  if (result.error) throw new Error("Unable to reach Gorth SSO");
}

export async function register(returnTo: unknown = "/account") {
  return login(returnTo);
}

export async function logout(returnTo = "/") {
  const result = await authClient.signOut();
  if (result.error) throw new Error("Sign out failed");
  sessionRetry.reset();
  window.location.replace(resolveInternalPath(returnTo));
}
