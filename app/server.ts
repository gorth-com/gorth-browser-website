import {
  createServerEntry,
  createStartHandler,
  defaultStreamHandler,
} from "@tanstack/react-start/server";
import { handleClientDisconnect } from "@/lib/http/disconnect";

const handler = createStartHandler(defaultStreamHandler);

// Catch before Start's fallback turns the request's abort reason into a 500.
// Keep the official entry wrapper for request context and genuine errors.
export default createServerEntry({
  fetch: (request, options) =>
    handleClientDisconnect(request, () => handler(request, options)),
});
