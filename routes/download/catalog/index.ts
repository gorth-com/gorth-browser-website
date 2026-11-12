import { createFileRoute } from "@tanstack/react-router";
import { getDownloads } from "@/services/download";
import { releaseVersion } from "@/utils/environment";

export const Route = createFileRoute("/download/catalog/")({
  server: {
    handlers: ({ createHandlers }) =>
      createHandlers({
        GET: () =>
          Response.json({
            version: releaseVersion || null,
            items: getDownloads(),
          }),
        HEAD: () =>
          Response.json({
            version: releaseVersion || null,
            items: getDownloads(),
          }),
      }),
  },
});
