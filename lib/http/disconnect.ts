// ECONNRESET alone can also mean an upstream failure. Only the incoming
// request's own abort reason is an expected client disconnect.
export async function handleClientDisconnect(
  request: Request,
  next: () => Response | Promise<Response>,
): Promise<Response> {
  try {
    return await next();
  } catch (error) {
    if (request.signal.aborted && error === request.signal.reason)
      return new Response(null, {
        status: 499,
        headers: { "Cache-Control": "no-store" },
      });
    throw error;
  }
}
