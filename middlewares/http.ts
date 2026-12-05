import { createMiddleware } from "@tanstack/react-start";
import type { ErrorHandler, MiddlewareHandler, NotFoundHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import type { Binding } from "@/utils/interface";
import { z } from "@gorth-com/structure/cores/zod";
import { AuthError } from "@gorth-com/structure/modules/auth/server";
import { httpResponseHeaders, RequestError } from "@gorth-com/principle/modules/http/hono";

function apiError(error: unknown, request: Request) {
  if (request.signal.aborted && error === request.signal.reason) {
    return new Response(null, {
      status: 499,
      headers: { "Cache-Control": "no-store" },
    });
  }
  const cause = error instanceof Error ? (error.cause ?? error) : error;
  const path = new URL(request.url).pathname;
  const headers = { "Cache-Control": "no-store" };
  if (cause instanceof AuthError && cause.code === "invalid_configuration")
    return Response.json(
      { error: "auth_unavailable" },
      { status: 503, headers },
    );
  const status =
    cause instanceof RequestError
      ? cause.status
      : cause instanceof z.ZodError
        ? 400
        : ["/sync", "/skin", "/profile", "/minecraft"].some((prefix) =>
              path.startsWith(prefix),
            )
          ? 503
          : 500;
  if (path.startsWith("/minecraft"))
    return Response.json(
      {
        error:
          cause instanceof RequestError && status === 403
            ? "ForbiddenOperationException"
            : cause instanceof z.ZodError
              ? "IllegalArgumentException"
              : "ServiceUnavailable",
        errorMessage:
          cause instanceof RequestError
            ? cause.message
            : cause instanceof z.ZodError
              ? "Invalid Minecraft request."
              : "Minecraft service is unavailable. Check migrations and server configuration.",
      },
      { status, headers },
    );
  const fallback = path.startsWith("/sync")
    ? status === 400
      ? "Invalid backup format or references."
      : "Backup storage is unavailable."
    : path.startsWith("/skin")
      ? status === 400
        ? "Invalid skin request."
        : "Skin storage is unavailable."
      : path.startsWith("/profile")
        ? status === 400
          ? "Invalid profile input."
          : "Profile storage is unavailable. Check the dashboard migration."
        : "Internal Server Error";
  return Response.json(
    { error: cause instanceof RequestError ? cause.message : fallback },
    { status, headers },
  );
}

function getHttpPolicyHeaders(request: Request, headers: Headers) {
  const path = new URL(request.url).pathname;
  const inNamespace = (prefix: string) =>
    path === prefix || path.startsWith(prefix + "/");
  return httpResponseHeaders(headers, {
    auth: inNamespace("/auth"),
    privatePage: ["/account", "/settings", "/group", "/workspace", "/admin", "/internal/admin"].some(
      inNamespace,
    ),
    privateApi: ["/sync"].some(inNamespace),
  });
}

function applyHttpPolicy(request: Request, response: Response) {
  const headers = new Headers(response.headers);
  for (const [name, value] of getHttpPolicyHeaders(request, headers)) {
    headers.set(name, value);
  }
  return new Response(request.method === "HEAD" ? null : response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export const http: MiddlewareHandler<Binding> = async (context, next) => {
  await next();
  for (const [name, value] of getHttpPolicyHeaders(
    context.req.raw,
    context.res.headers,
  )) {
    context.header(name, value);
  }
};

export const httpError: ErrorHandler<Binding> = (error, context) =>
  error instanceof HTTPException
    ? error.getResponse()
    : apiError(error, context.req.raw);

export const httpNotFound: NotFoundHandler<Binding> = (context) =>
  context.json({ error: "Not Found" }, 404, { "Cache-Control": "no-store" });

export const httpMiddleware = createMiddleware({ type: "request" }).server(
  async ({ request, next }) => {
    try {
      if (new URL(request.url).pathname.startsWith("/assets/"))
        return applyHttpPolicy(request, new Response(null, { status: 404 }));
      const result = await next();
      return { ...result, response: applyHttpPolicy(request, result.response) };
    } catch (error) {
      return applyHttpPolicy(request, apiError(error, request));
    }
  },
);
