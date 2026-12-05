import { Hono } from "hono";
import { actBackchannelLogout } from "@/controllers/auth";
import { authServer } from "@/lib/auth/server";
import type { Binding } from "@/utils/interface";

export const authRoutes = new Hono<Binding>();
authRoutes.post("/backchannel-logout", actBackchannelLogout);
authRoutes.all("/*", (context) => {
  const { method } = context.req.raw;
  if (method === "GET" || method === "HEAD" || method === "POST") {
    return authServer.handler(context.req.raw);
  }
  return context.notFound();
});
