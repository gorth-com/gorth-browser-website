import type { ReactNode } from "react";

export function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-6" aria-labelledby="settings-title">
      <h1 id="settings-title" className="text-2xl font-bold tracking-tight">Settings</h1>
      {children}
    </section>
  );
}
