import { Hono } from "hono";
import { actGetLibrary } from "@/controllers/library";
import {
  actDeleteSnapshot,
  actGetSnapshot,
  actListSnapshots,
  actSaveSnapshot,
} from "@/controllers/sync";
import { actExchangeState } from "@/controllers/sync-state";
import { requireAuth } from "@/middlewares/auth";
import type { Binding } from "@/utils/interface";

export const syncRoutes = new Hono<Binding>();
syncRoutes.get("/", requireAuth(), actListSnapshots);
syncRoutes.post("/", requireAuth(true), actSaveSnapshot);
syncRoutes.delete("/", requireAuth(true), actDeleteSnapshot);
syncRoutes.get("/file", requireAuth(), actGetSnapshot);
syncRoutes.get("/library", requireAuth(), actGetLibrary);
syncRoutes.post("/state", requireAuth(true), actExchangeState);
