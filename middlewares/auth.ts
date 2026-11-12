import "@tanstack/react-start/server-only";
import { createMiddleware } from "@tanstack/react-start";
import { requireUser } from "@/lib/http/request";

export function requireAuth(mutation = false) {
  return createMiddleware({ type: "request" }).server(
    async ({ request, next }) => {
      const user = await requireUser(request, mutation);
      return next({ context: { user } });
    },
  );
}
