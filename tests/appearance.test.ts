import { runInNewContext } from "node:vm";
import { expect, it } from "vitest";
import { readAppearance, themeBootstrap } from "@/utils/appearance";

it("reads only validated presentation preferences from cookies", () => {
  const cookies: Record<string, string> = {
    color_theme: "dark", layout_width: "wide", layout_variant: "floating",
    layout_collapsible: "offcanvas", dir: "rtl", sidebar_state: "false",
  };
  expect(readAppearance((name) => cookies[name])).toMatchObject({
    theme: "dark", width: "wide", variant: "floating", collapsible: "offcanvas",
    direction: "rtl", sidebarOpen: false,
  });
  expect(readAppearance(() => '<script>alert(1)</script>')).toMatchObject({
    theme: "system", variant: "sidebar", direction: "ltr", paint: "primary",
  });
});

it.each(["light", "dark", "system"])("applies %s before hydration without waiting for React", (theme) => {
  const classes = new Set<string>();
  const root = {
    dataset: { theme: "system" }, style: { colorScheme: "" },
    classList: {
      remove: (...names: string[]) => names.forEach((name) => classes.delete(name)),
      add: (name: string) => classes.add(name),
    },
  };
  runInNewContext(themeBootstrap, {
    document: { cookie: "color_theme=" + theme, documentElement: root },
    matchMedia: () => ({ matches: true }),
  });
  expect(root.style.colorScheme).toBe(theme === "system" ? "dark" : theme);
  expect(classes.has(theme === "system" ? "dark" : theme)).toBe(true);
});
