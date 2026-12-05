import type { MiddlewareHandler } from "hono";
import { canManageApplication } from "@/utils/admin-access";
import type { Binding } from "@/utils/interface";

export function requireExternalOriginAdmin(): MiddlewareHandler<Binding> {
  return async (context, next) => {
    context.header("Cache-Control", "no-store");
    const user = context.get("user");
    if (!user) return context.json({ error: "unauthorized" }, 401);
    if (!canManageApplication(user.role)) {
      return context.json({ error: "forbidden" }, 403);
    }
    await next();
  };
}
