import { createFileRoute } from "@tanstack/react-router";
import { requireAuth } from "@/middlewares/auth";
import {
  actListSnapshots,
  actSaveSnapshot,
  actDeleteSnapshot,
} from "@/controllers/sync";

export const Route = createFileRoute("/sync/")({
  server: {
    handlers: ({ createHandlers }) =>
      createHandlers({
        GET: { middleware: [requireAuth()], handler: actListSnapshots },
        HEAD: { middleware: [requireAuth()], handler: actListSnapshots },
        POST: { middleware: [requireAuth(true)], handler: actSaveSnapshot },
        DELETE: { middleware: [requireAuth(true)], handler: actDeleteSnapshot },
      }),
  },
});
