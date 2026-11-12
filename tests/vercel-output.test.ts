import { access, readFile } from "node:fs/promises";
import { expect, it } from "vitest";

it("uses TanStack Start SSR and Nitro Vercel deployment through a single Vite config", async () => {
  const source = await readFile(
    new URL("../vite.config.ts", import.meta.url),
    "utf8",
  );
  expect(source).toContain('from "@tanstack/react-start/plugin/vite"');
  expect(source).toContain('from "nitro/vite"');
  expect(source.indexOf("tanstackStart({")).toBeLessThan(
    source.indexOf("nitro({"),
  );
  expect(source).not.toContain("publicAssets:");
  await expect(
    access(new URL("../nitro.config.ts", import.meta.url)),
  ).rejects.toMatchObject({ code: "ENOENT" });
  await expect(
    access(new URL("../index.html", import.meta.url)),
  ).rejects.toMatchObject({ code: "ENOENT" });
  await access(new URL("../docs/templates/index.html", import.meta.url));
  await expect(
    access(new URL("../public/index.html", import.meta.url)),
  ).rejects.toMatchObject({ code: "ENOENT" });
  const document = await readFile(
    new URL("../routes/__root.tsx", import.meta.url),
    "utf8",
  );
  expect(document).toContain("<HeadContent");
  expect(document).toContain("<Scripts");
  const platform = JSON.parse(
    await readFile(new URL("../vercel.json", import.meta.url), "utf8"),
  );
  expect(platform.framework).toBe("tanstack-start");
});
