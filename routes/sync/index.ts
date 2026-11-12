import { createFileRoute } from "@tanstack/react-router";
import { requireAuth } from "@/middlewares/auth";
import {
  listSnapshots,
  saveSnapshot,
  deleteSnapshot,
} from "@/controllers/sync";

export const Route = createFileRoute("/sync/")({
  server: {
    handlers: ({ createHandlers }) =>
      createHandlers({
        GET: { middleware: [requireAuth()], handler: listSnapshots },
        HEAD: { middleware: [requireAuth()], handler: listSnapshots },
        POST: { middleware: [requireAuth(true)], handler: saveSnapshot },
        DELETE: { middleware: [requireAuth(true)], handler: deleteSnapshot },
      }),
  },
});
