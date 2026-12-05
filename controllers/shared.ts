import { rawGetDownloads } from "@/services/download";
import { appUrl, releaseVersion } from "@/utils/environment";
import type { Event } from "@/modules/utils/interface";

export function actHealth(context: Event) {
  return context.json({ status: "ok" });
}

export function actDownloadCatalog(context: Event) {
  return context.json({
    version: releaseVersion || null,
    items: rawGetDownloads(),
  });
}

export function actRobots(context: Event) {
  const request = context.req.raw;
  const origin = appUrl || new URL(request.url).origin;
  return new Response(
    "User-agent: *\nAllow: /\nDisallow: /account\nDisallow: /auth/\nDisallow: /sync\nDisallow: /profile\nDisallow: /skin\nDisallow: /minecraft/me\nDisallow: /minecraft/session\nSitemap: " +
      new URL("/sitemap.xml", origin).href +
      "\n",
  );
}

export function actSitemap(context: Event) {
  const request = context.req.raw;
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
            "<url><loc>" + escape(new URL(url, origin).href) + "</loc></url>",
        )
        .join("") +
      "</urlset>",
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
}
