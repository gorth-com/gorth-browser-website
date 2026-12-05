import "@tanstack/react-start/server-only";
import { getSessionCookie } from "better-auth/cookies";
import { oauthCookiePrefix } from "@/utils/environment";
import { eq } from "drizzle-orm";
import { createAuthPolicy } from "@gorth-com/structure/modules/auth/server";
import { authServer } from "@/lib/auth/server";
import { getDatabase } from "@/database";
import { userTable } from "@/database/auth";
import { rawGetGorthAccountByUserId } from "@/models/account";
import { hasRevocationBySubjectOrSidUnexpired } from "@/models/revocation";
import { rawGetSsoUserInfo } from "@/services/sso-userinfo";
import type { AuthUser } from "@/modules/utils/interface";

const authPolicy = createAuthPolicy();

export async function rawGetUserById(userId: string) {
  const [user] = await getDatabase()
    .select()
    .from(userTable)
    .where(eq(userTable.id, userId))
    .limit(1);
  return user;
}

// Authorization uses the native session and a DB-backed local policy check.
// No fetch to our own app, no custom session token or OAuth refresh engine.
export async function rawGetUser(
  fresh: boolean,
  requestHeaders: Headers,
): Promise<AuthUser | null> {
  const incoming = requestHeaders;
  if (!getSessionCookie(incoming, { cookiePrefix: oauthCookiePrefix }))
    return null;
  const session = await authServer.api.getSession({
    headers: incoming,
    query: { disableCookieCache: true },
  });
  if (!session || !session.session.ssoSessionId) return null;
  let user = await rawGetUserById(session.user.id);
  if (
    !user ||
    user.status !== "active" ||
    user.deletedAt ||
    (user.bannedAt && (!user.banExpires || user.banExpires > new Date()))
  )
    return null;
  if (
    await hasRevocationBySubjectOrSidUnexpired(
      user.externalUserId,
      session.session.ssoSessionId ?? null,
    )
  )
    return null;
  if (
    fresh ||
    user.syncedAt.getTime() <= Date.now() - authPolicy.identityMaxAgeMs
  ) {
    // Live checks for sensitive writes and missed logout events. Better Auth
    // owns access-token refresh; this is application authorization policy.
    const account = await rawGetGorthAccountByUserId(user.id);
    if (!account) return null;
    const tokens = await authServer.api.getAccessToken({
      headers: incoming,
      body: { accountId: account.id },
    });
    const profile = await rawGetSsoUserInfo(tokens.accessToken);
    if (
      profile.sub !== user.externalUserId ||
      (profile.status && profile.status !== "active")
    )
      return null;
    await getDatabase()
      .update(userTable)
      .set({ syncedAt: new Date() })
      .where(eq(userTable.id, user.id));
    // A provider request can race app logout or a backchannel revocation.
    // Re-read the authoritative native session before granting access.
    const current = await authServer.api.getSession({
      headers: incoming,
      query: { disableCookieCache: true },
    });
    if (
      !current ||
      current.session.id !== session.session.id ||
      current.user.id !== user.id ||
      current.session.ssoSessionId !== session.session.ssoSessionId ||
      (await hasRevocationBySubjectOrSidUnexpired(
        user.externalUserId,
        session.session.ssoSessionId,
      ))
    )
      return null;
    const currentUser = await rawGetUserById(user.id);
    if (
      !currentUser ||
      currentUser.status !== "active" ||
      currentUser.deletedAt ||
      (currentUser.bannedAt &&
        (!currentUser.banExpires || currentUser.banExpires > new Date()))
    )
      return null;
    user = currentUser;
  }
  return {
    role: user.role,
    id: user.id,
    name: user.name,
    email: user.email,
    username: user.username,
    image: user.image,
  };
}
