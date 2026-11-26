import { createMiddleware } from "@tanstack/react-start";
import { methodPolicy } from "@/lib/http/methods";
import { apiError } from "@/lib/http/error";

export function applyHttpPolicy(request: Request, response: Response) {
  const path = new URL(request.url).pathname;
  const privatePage = ["/account", "/settings", "/group", "/workspace"].some(
    (prefix) => path === prefix || path.startsWith(prefix + "/"),
  );
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set(
    "Referrer-Policy",
    path.startsWith("/auth") ? "no-referrer" : "same-origin",
  );
  if (
    path.startsWith("/auth") ||
    privatePage ||
    ["/sync", "/skin", "/profile", "/minecraft"].some(
      (prefix) => path === prefix || path.startsWith(prefix + "/"),
    )
  ) {
    if (
      path.startsWith("/auth") ||
      privatePage ||
      !headers.has("Cache-Control")
    )
      headers.set("Cache-Control", "no-store");
  }
  if (privatePage) headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(request.method === "HEAD" ? null : response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export const httpMiddleware = createMiddleware({ type: "request" }).server(
  async ({ request, next }) => {
    try {
      const early = methodPolicy(request);
      if (early) return applyHttpPolicy(request, early);
      if (new URL(request.url).pathname.startsWith("/assets/"))
        return applyHttpPolicy(request, new Response(null, { status: 404 }));
      const result = await next();
      return { ...result, response: applyHttpPolicy(request, result.response) };
    } catch (error) {
      return applyHttpPolicy(request, apiError(error, request));
    }
  },
);
