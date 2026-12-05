import {
  createServerEntry,
  createStartHandler,
  defaultStreamHandler,
} from "@tanstack/react-start/server";
import { Hono } from "hono";
import { isBackendPath } from "@/app/routing";
import { externalOriginRoutes } from "@/routes/-external-origin";
import { platformServiceRoutes } from "@/routes/-platform-service";
import { http, httpError, httpNotFound } from "@/middlewares/http";
import { handleClientDisconnect, httpMethods } from "@gorth-com/principle/modules/http/hono";
import { authRoutes } from "@/routes/-auth";
import { sharedRoutes } from "@/routes/-shared";
import { serviceHealthRoutes } from "@/routes/-service-health";
import { syncRoutes } from "@/routes/-sync";
import type { Binding } from "@/utils/interface";

export const api = new Hono<Binding>({ strict: false });
api.use(http);
api.onError(httpError);
api.notFound(httpNotFound);
api.use(httpMethods(api));
api.route("/", sharedRoutes);
api.route("/", serviceHealthRoutes);
api.route("/auth", authRoutes);
api.route("/internal/admin/external-origin", externalOriginRoutes);
api.route("/internal/admin/platform-service", platformServiceRoutes);
api.route("/sync", syncRoutes);

const handler = createStartHandler(defaultStreamHandler);

// Catch before Start's fallback turns the request's abort reason into a 500.
// Keep the official entry wrapper for request context and genuine errors.
export default createServerEntry({
  fetch: (request, options) =>
    handleClientDisconnect(request, () =>
      isBackendPath(new URL(request.url).pathname)
        ? api.fetch(request)
        : handler(request, options),
    ),
});
