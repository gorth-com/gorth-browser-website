import { createFileRoute } from "@tanstack/react-router";
import { requireAuth } from "@/middlewares/auth";
import { getLibrary } from "@/controllers/library";

export const Route = createFileRoute("/sync/library/")({
  server: {
    handlers: ({ createHandlers }) =>
      createHandlers({
        GET: { middleware: [requireAuth()], handler: getLibrary },
        HEAD: { middleware: [requireAuth()], handler: getLibrary },
      }),
  },
});
