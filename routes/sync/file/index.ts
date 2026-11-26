import { createFileRoute } from "@tanstack/react-router";
import { requireAuth } from "@/middlewares/auth";
import { actGetSnapshot } from "@/controllers/sync";

export const Route = createFileRoute("/sync/file/")({
  server: {
    handlers: ({ createHandlers }) =>
      createHandlers({
        GET: { middleware: [requireAuth()], handler: actGetSnapshot },
        HEAD: { middleware: [requireAuth()], handler: actGetSnapshot },
      }),
  },
});
