// Preserve the previous endpoint method contract, including OPTIONS/Allow.
export const endpointMethods: Record<string, string[]> = {
  "/auth/backchannel-logout": ["POST"],
  "/health": ["GET"],
  "/download/catalog": ["GET"],
  "/robots.txt": ["GET"],
  "/sitemap.xml": ["GET"],
  "/sync": ["GET", "POST", "DELETE"],
  "/sync/file": ["GET"],
  "/sync/library": ["GET"],
};

export function methodPolicy(request: Request) {
  const path = new URL(request.url).pathname.replace(/\/$/, "") || "/";
  const methods = endpointMethods[path];
  if (!methods) return;
  const allowed = [
    ...methods,
    ...(methods.includes("GET") ? ["HEAD"] : []),
    "OPTIONS",
  ].sort();
  if (request.method === "OPTIONS")
    return new Response(null, {
      status: 204,
      headers: { Allow: allowed.join(", ") },
    });
  if (!allowed.includes(request.method))
    return new Response(null, {
      status: 405,
      headers: { Allow: allowed.join(", ") },
    });
}
