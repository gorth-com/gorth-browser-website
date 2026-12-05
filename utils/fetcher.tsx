"use client";

import { createFetcher } from "@gorth-com/primitive/utils/fetcher";
import { sessionRetry } from "@/lib/auth/client";

export { FetcherError, normalizeFetcherError } from "@gorth-com/primitive/utils/fetcher";

export const {
  fetcher,
  createMutation,
  createQuery,
  useFetcherMutation,
  useFetcherQuery,
} = createFetcher({
  defaults: { credentials: "include" },
  isAuthRequest: ({ url }) => url === "/auth" || url.startsWith("/auth/"),
  withAuthRetry: (request, _getStatus, enabled) =>
    sessionRetry.withAuthRetry(request, { enabled }),
});



