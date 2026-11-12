import { describe, expect, it } from "vitest";
import {
  authPagePaths,
  backendPathPrefixes,
  backendExactPaths,
  isBackendPath,
} from "@/app/routing";

describe("same-origin React/Nitro routing", () => {
  it("serves only the explicit auth screens as SPA documents", () => {
    for (const path of authPagePaths) {
      expect(isBackendPath(path)).toBe(false);
      expect(isBackendPath(path + "/")).toBe(false);
    }
    for (const path of [
      "/auth/callback/gorth",
      "/auth/get-session",
      "/auth/electron/authorize",
      "/auth/sign-out",
      "/auth/unknown",
      ...backendExactPaths,
    ])
      expect(isBackendPath(path)).toBe(true);
    for (const prefix of backendPathPrefixes)
      expect(isBackendPath("/" + prefix + "/missing")).toBe(true);
    for (const path of [
      "/",
      "/download",
      "/account",
      "/account/settings",
      "/assets/missing.js",
    ])
      expect(isBackendPath(path)).toBe(false);
  });
});
