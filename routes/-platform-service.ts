import { Hono } from "hono";
import type { Binding } from "@/utils/interface";
import {
  actCreatePlatformService, actDeletePlatformService, actListPlatformResources,
  actListPlatformServices, actReorderPlatformServices, actUpdatePlatformService,
} from "@/controllers/platform-service";
import { requireAuth } from "@/middlewares/auth";
import { requireExternalOriginAdmin as requireApplicationAdmin } from "@/middlewares/external-origin-admin";

export const platformServiceRoutes = new Hono<Binding>();
platformServiceRoutes.get("/", requireAuth(), requireApplicationAdmin(), actListPlatformServices);
platformServiceRoutes.get("/resource", requireAuth(), requireApplicationAdmin(), actListPlatformResources);
platformServiceRoutes.post("/", requireAuth(true), requireApplicationAdmin(), actCreatePlatformService);
platformServiceRoutes.patch("/order", requireAuth(true), requireApplicationAdmin(), actReorderPlatformServices);
platformServiceRoutes.patch("/:id", requireAuth(true), requireApplicationAdmin(), actUpdatePlatformService);
platformServiceRoutes.delete("/:id", requireAuth(true), requireApplicationAdmin(), actDeletePlatformService);
