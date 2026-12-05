import "@tanstack/react-start/server-only";
import type { Event } from "@/modules/utils/interface";
import { rawVerifyLogoutToken, rawEndSsoSessions, AuthError } from "@/models/revocation";

export async function actBackchannelLogout(context: Event) {
  const request = context.req.raw;
  let verified = false;
  try {
    if (
      !request.headers
        .get("content-type")
        ?.startsWith("application/x-www-form-urlencoded")
    )
      return Response.json({ error: "invalid_request" }, { status: 400 });
    const reader = request.body?.getReader();
    if (!reader)
      return Response.json({ error: "invalid_request" }, { status: 400 });
    const chunks: Uint8Array[] = [];
    let size = 0;
    try {
      while (true) {
        const part = await reader.read();
        if (part.done) break;
        size += part.value.byteLength;
        if (size > 32768) {
          await reader.cancel();
          return Response.json({ error: "invalid_request" }, { status: 413 });
        }
        chunks.push(part.value);
      }
    } finally {
      reader.releaseLock();
    }
    const form = new URLSearchParams(Buffer.concat(chunks).toString("utf8"));
    const token = form.get("logout_token");
    if (
      !token ||
      form.getAll("logout_token").length !== 1 ||
      token.length > 16384
    )
      return Response.json({ error: "invalid_request" }, { status: 400 });
    const logout = await rawVerifyLogoutToken(token);
    verified = true;
    await rawEndSsoSessions(logout);
    return new Response(null, { status: 200 });
  } catch (error) {
    const unavailable =
      verified ||
      !(error instanceof AuthError) ||
      error.code === "unavailable" ||
      error.code === "invalid_configuration";
    return Response.json(
      { error: unavailable ? "session_unavailable" : "invalid_logout_token" },
      { status: unavailable ? 503 : 400 },
    );
  }
}
