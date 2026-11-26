# Application architecture

This website uses TanStack Start SSR + Vite with Nitro only as the deployment adapter.
Do not reintroduce Next.js imports, a src directory, or a second public server port.

- Start entrypoints and generated route tree: app/. Native UI/server routes: routes/.
- UI pages: pages/<URL segments>/index.tsx; no parenthesized route groups. Layouts live in layouts/. Native routes use URL directories and index.ts(x); only the framework root routes/__root.tsx has underscores. Dynamic route files use TanStack $param and $ syntax.
- SSR document: routes/__root.tsx. Legacy HTML reference: docs/templates/index.html (excluded from deploy assets); static icons/assets: public/ (served at the same root URLs).
- Build configuration lives only in vite.config.ts: tanstackStart(), nitro(), react(), tailwindcss(). Do not recreate nitro.config.ts or a custom application build plugin.
- Backend: routes -> controllers -> services -> database, with the existing Better Auth handler.
- Use the public exports of @gorth-com/primitive, @gorth-com/principle and @gorth-com/structure.
- Copy/adapt Next-dependent shared UI locally; never patch node_modules.
- Keep utils/environment.ts private; expose only allowlisted public values through utils/client-environment.ts.
- Retain the existing VITE_* environment contract, OAuth registrations, session secret and cookie settings unless explicitly migrating them.
- Never read or expose .env.local. Keep pkg/ as an untouched backup, excluded from tooling and deployment.
- Do not modify dependency lockfiles or installed packages without explicit authorization.

Verify pnpm typecheck, pnpm lint, pnpm test and pnpm build. Check generated Node/Vercel entries as well as frontend source.
