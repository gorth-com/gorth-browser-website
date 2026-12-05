import "@tanstack/react-start/server-only";
import { getAuthConfig } from "@/lib/auth/config";
import { createSsoUserInfoReader } from "@gorth-com/structure/modules/auth/server/userinfo-reader";
import { caller } from "@/utils/caller";

export const rawGetSsoUserInfo = createSsoUserInfoReader(async (accessToken) => {
  const { data } = await caller<Record<string, unknown>>({
    url: new URL("/auth/oauth2/userinfo", getAuthConfig().ssoOrigin),
    method: "GET",
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
    redirect: "error",
    timeout: 10_000,
  });
  return data;
});
