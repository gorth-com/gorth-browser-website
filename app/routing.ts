// Shared URL contract for Vite, local Node and Vercel; no UI or secrets.
import { healthServices, serviceHealthPath } from "@/utils/service-health";

export const authPagePaths = [
  "/auth/sign-in",
  "/auth/sign-up",
  "/auth/desktop",
  "/auth/desktop/complete",
  "/auth/error",
];
export const backendPathPrefixes = ["auth", "sync"];
export const backendExactPaths = [
  ...healthServices.map(serviceHealthPath),
  "/health",
  "/download/catalog",
  "/robots.txt",
  "/sitemap.xml",
];
export function isBackendPath(pathname: string) {
  const path = pathname.replace(/\/$/, "") || "/";
  if (path === "/internal/admin/platform-service" || path.startsWith("/internal/admin/platform-service/"))
    return true;
  if (/^\/external\/[a-z][a-z0-9-]{0,63}\/health$/.test(path)) return true;
  if (path === "/internal/admin/external-origin" || path.startsWith("/internal/admin/external-origin/"))
    return true;
  if (authPagePaths.includes(path)) return false;
  return (
    backendExactPaths.includes(path) ||
    backendPathPrefixes.some(
      (prefix) => path === "/" + prefix || path.startsWith("/" + prefix + "/"),
    )
  );
}
