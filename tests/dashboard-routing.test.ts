import { access, readFile } from "node:fs/promises";
import { expect, it, vi } from "vitest";
import { dashboardNavigation, headerNavigation } from "@/utils/constant";
import { tertiary } from "@/utils/settings-navigation";
import { resolveAccountReturnPath as resolveInternalPath } from "@gorth-com/structure/utils/formatter";

vi.mock("@/utils/client-environment", () => ({ authUrl: "https://sso.example/auth" }));

it("serves every dashboard navigation item directly under the guarded account route", async () => {
  for (const { url } of dashboardNavigation) {
    expect(url === "/account" || url.startsWith("/account/")).toBe(true);
    const page = await readFile(
      new URL("../pages" + url + "/index.tsx", import.meta.url),
      "utf8",
    );
    expect(page).not.toContain("redirect(");
  }
  expect(headerNavigation.main).toBe(tertiary);
  expect(tertiary.map((item) => item.url)).toEqual([
    "https://sso.example/settings", "/dashboard", "/settings",
  ]);
  await expect(
    access(new URL("../pages/(dashboard)", import.meta.url)),
  ).rejects.toMatchObject({ code: "ENOENT" });
  await expect(
    access(new URL("../pages/(dashboard)/user/page.tsx", import.meta.url)),
  ).rejects.toMatchObject({ code: "ENOENT" });
  expect(
    await readFile(
      new URL("../layouts/dashboard.tsx", import.meta.url),
      "utf8",
    ),
  ).toContain("<AuthGuard>");
});

it("defaults post-login navigation and the unauthenticated guard to account", async () => {
  expect(resolveInternalPath(undefined)).toBe("/account");
  expect(resolveInternalPath("https://external.example/")).toBe("/account");
  expect(resolveInternalPath("/account?tab=profile")).toBe(
    "/account?tab=profile",
  );
  expect(
    await readFile(new URL("../layouts/guard.tsx", import.meta.url), "utf8"),
  ).toContain('to: "/auth/sign-in"');
});
