export function readAppearance(read: (name: string) => string | undefined) {
  function pick<T extends string>(name: string, allowed: readonly T[], fallback: T): T {
    const value = read(name);
    return allowed.includes(value as T) ? value as T : fallback;
  }
  function color(name: string, fallback: string) {
    const value = read(name);
    return value && /^[a-z0-9-]{1,32}$/.test(value) ? value : fallback;
  }
  return {
    theme: pick("color_theme", ["light", "dark", "system"] as const, "system"),
    variant: pick("layout_variant", ["sidebar", "floating", "inset"] as const, "sidebar"),
    collapsible: pick("layout_collapsible", ["offcanvas", "icon", "none"] as const, "icon"),
    width: pick("layout_width", ["narrow", "wide"] as const, "narrow"),
    navbarBehavior: pick("navbar_behavior", ["sticky", "scroll"] as const, "sticky"),
    direction: pick("dir", ["ltr", "rtl"] as const, "ltr"),
    sidebarOpen: read("sidebar_state") !== "false",
    ground: color("color_ground", color("color_base", "neutral")),
    paint: color("color_paint", "primary"),
    chart: color("color_chart", "neutral"),
  };
}
export type Appearance = ReturnType<typeof readAppearance>;

// Constant script: no user-controlled text is interpolated into executable code.
// Resolve system preference before the body paints, using Primitive's cookie.
export const themeBootstrap = `(() => { const root = document.documentElement;
const saved = document.cookie.split("; ").find(v => v.startsWith("color_theme="))?.slice(12);
const theme = saved === "light" || saved === "dark" || saved === "system" ? saved : root.dataset.theme;
const resolved = theme === "light" || theme === "dark" ? theme : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
root.classList.remove("light", "dark"); root.classList.add(resolved); root.style.colorScheme = resolved;
})();`;
