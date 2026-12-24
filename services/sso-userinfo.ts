import "@tanstack/react-start/server-only";
import { getAuthConfig } from "@/lib/auth/config";
import { createSsoUserInfoReader } from "@gorth-com/structure/modules/auth/server/userinfo-reader";
import { requester } from "@gorth-com/structure/utils/requester";

export const rawGetSsoUserInfo = createSsoUserInfoReader(async (accessToken) => {
  const { data } = await requester<Record<string, unknown>>({
    url: new URL("/auth/oauth2/userinfo", getAuthConfig().ssoOrigin),
    method: "GET",
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
    redirect: "error",
    timeout: 10_000,
  });
  return data;
});
