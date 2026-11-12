import { createFileRoute } from "@tanstack/react-router";
import { appUrl } from "@/utils/environment";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: ({ createHandlers }) =>
      createHandlers({
        GET: ({ request }) => {
          const origin = appUrl || new URL(request.url).origin;
          const escape = (value: string) =>
            value
              .replaceAll("&", "&amp;")
              .replaceAll("<", "&lt;")
              .replaceAll(">", "&gt;")
              .replaceAll('"', "&quot;");
          return new Response(
            '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
              ["/", "/download"]
                .map(
                  (url) =>
                    "<url><loc>" +
                    escape(new URL(url, origin).href) +
                    "</loc></url>",
                )
                .join("") +
              "</urlset>",
            { headers: { "Content-Type": "application/xml; charset=utf-8" } },
          );
        },
        HEAD: ({ request }) => {
          const origin = appUrl || new URL(request.url).origin;
          const escape = (value: string) =>
            value
              .replaceAll("&", "&amp;")
              .replaceAll("<", "&lt;")
              .replaceAll(">", "&gt;")
              .replaceAll('"', "&quot;");
          return new Response(
            '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
              ["/", "/download"]
                .map(
                  (url) =>
                    "<url><loc>" +
                    escape(new URL(url, origin).href) +
                    "</loc></url>",
                )
                .join("") +
              "</urlset>",
            { headers: { "Content-Type": "application/xml; charset=utf-8" } },
          );
        },
      }),
  },
});
