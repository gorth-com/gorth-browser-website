import { createFileRoute } from "@tanstack/react-router";
import { appUrl } from "@/utils/environment";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: ({ createHandlers }) =>
      createHandlers({
        GET: ({ request }) => {
          const origin = appUrl || new URL(request.url).origin;
          return new Response(
            "User-agent: *\nAllow: /\nDisallow: /account\nDisallow: /auth/\nDisallow: /sync\nDisallow: /profile\nDisallow: /skin\nDisallow: /minecraft/me\nDisallow: /minecraft/session\nSitemap: " +
              new URL("/sitemap.xml", origin).href +
              "\n",
          );
        },
        HEAD: ({ request }) => {
          const origin = appUrl || new URL(request.url).origin;
          return new Response(
            "User-agent: *\nAllow: /\nDisallow: /account\nDisallow: /auth/\nDisallow: /sync\nDisallow: /profile\nDisallow: /skin\nDisallow: /minecraft/me\nDisallow: /minecraft/session\nSitemap: " +
              new URL("/sitemap.xml", origin).href +
              "\n",
          );
        },
      }),
  },
});
