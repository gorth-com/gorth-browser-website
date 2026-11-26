import { z } from "@gorth-com/structure/cores/zod";
import { AuthError } from "@gorth-com/structure/modules/auth/server";
import { RequestError } from "./request";

export function apiError(error: unknown, request: Request) {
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
