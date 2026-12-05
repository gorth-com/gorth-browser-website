import { createServerFn } from "@tanstack/react-start";

export const readServiceRegistryOrigin = createServerFn({ method: "GET" }).handler(async () => {
  const { authUrl } = await import("@/utils/environment");
  return authUrl;
});
