import "@tanstack/react-start/server-only";
import { RequestError } from "@gorth-com/principle/modules/http/hono";
import type { MiddlewareHandler } from "hono";
import { assertSameOrigin, getAuthConfig } from "@/lib/auth/config";
import { rawGetUser } from "@/models/user";
import { requireSessionUser } from "@gorth-com/structure/modules/auth/server/session";
import type { Binding } from "@/utils/interface";

export function requireAuth(mutation = false): MiddlewareHandler<Binding> {
  return async (context, next) => {
    const user = await requireSessionUser(context.req.raw, mutation, {
      requestError: (status, message) => new RequestError(status, message),
      getOrigin: () => getAuthConfig().origin,
      assertSameOrigin,
      readUser: rawGetUser,
    });
    context.set("user", user);
    await next();
  };
}
