import { Hono } from "hono";
import {
  actDownloadCatalog,
  actHealth,
  actRobots,
  actSitemap,
} from "@/controllers/shared";
import type { Binding } from "@/utils/interface";

export const sharedRoutes = new Hono<Binding>();
sharedRoutes.get("/health", actHealth);
sharedRoutes.get("/download/catalog", actDownloadCatalog);
sharedRoutes.get("/robots.txt", actRobots);
sharedRoutes.get("/sitemap.xml", actSitemap);
