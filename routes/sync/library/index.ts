import { createFileRoute } from "@tanstack/react-router";
import { requireAuth } from "@/middlewares/auth";
import { actGetLibrary } from "@/controllers/library";

export const Route = createFileRoute("/sync/library/")({
  server: {
    handlers: ({ createHandlers }) =>
      createHandlers({
        GET: { middleware: [requireAuth()], handler: actGetLibrary },
        HEAD: { middleware: [requireAuth()], handler: actGetLibrary },
      }),
  },
});
