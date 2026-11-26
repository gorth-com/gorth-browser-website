import { createFileRoute } from "@tanstack/react-router";
import { actBackchannelLogout } from "@/controllers/auth";

export const Route = createFileRoute("/auth/backchannel-logout/")({
  server: {
    handlers: ({ createHandlers }) =>
      createHandlers({
        POST: actBackchannelLogout,
      }),
  },
});
