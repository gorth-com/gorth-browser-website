import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/health/")({
  server: {
    handlers: ({ createHandlers }) =>
      createHandlers({
        GET: () => Response.json({ status: "ok" }),
        HEAD: () => Response.json({ status: "ok" }),
      }),
  },
});
