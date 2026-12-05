import { createServerFn } from "@tanstack/react-start";

export const readDashboardRole = createServerFn({ method: "GET" }).handler(async () => {
  const { getRequestHeaders, setResponseHeader } = await import("@tanstack/react-start/server");
  const { rawGetUser } = await import("@/models/user");
  setResponseHeader("Cache-Control", "private, no-store");
  const user = await rawGetUser(false, getRequestHeaders());
  return user?.role ?? null;
});
