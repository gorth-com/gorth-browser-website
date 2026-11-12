import { createFileRoute } from "@tanstack/react-router";
import { backchannelLogout } from "@/controllers/auth";

export const Route = createFileRoute("/auth/backchannel-logout/")({
  server: {
    handlers: ({ createHandlers }) =>
      createHandlers({
        POST: backchannelLogout,
      }),
  },
});
