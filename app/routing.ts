// Shared URL contract for Vite, local Node and Vercel; no UI or secrets.
export const authPagePaths = [
  "/auth/sign-in",
  "/auth/desktop",
  "/auth/desktop/complete",
  "/auth/error",
];
export const backendPathPrefixes = ["auth", "sync"];
export const backendExactPaths = [
  "/health",
  "/download/catalog",
  "/robots.txt",
  "/sitemap.xml",
];
export function isBackendPath(pathname: string) {
  const path = pathname.replace(/\/$/, "") || "/";
  if (authPagePaths.includes(path)) return false;
  return (
    backendExactPaths.includes(path) ||
    backendPathPrefixes.some(
      (prefix) => path === "/" + prefix || path.startsWith("/" + prefix + "/"),
    )
  );
}
