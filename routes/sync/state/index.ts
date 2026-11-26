import { createFileRoute } from "@tanstack/react-router";
import { requireAuth } from "@/middlewares/auth";
import { actExchangeState } from "@/controllers/sync-state";

export const Route = createFileRoute("/sync/state/")({
  server: { handlers: ({ createHandlers }) => createHandlers({
    POST: { middleware: [requireAuth(true)], handler: actExchangeState },
  }) },
});
