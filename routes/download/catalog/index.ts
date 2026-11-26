import { createFileRoute } from "@tanstack/react-router";
import { rawGetDownloads } from "@/services/download";
import { releaseVersion } from "@/utils/environment";

export const Route = createFileRoute("/download/catalog/")({
  server: {
    handlers: ({ createHandlers }) =>
      createHandlers({
        GET: () =>
          Response.json({
            version: releaseVersion || null,
            items: rawGetDownloads(),
          }),
        HEAD: () =>
          Response.json({
            version: releaseVersion || null,
            items: rawGetDownloads(),
          }),
      }),
  },
});
