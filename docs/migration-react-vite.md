# Vite + Nitro: native configuration

Build configuration lives only in `vite.config.ts` and `nitro.config.ts`.

- `index.html` is at the project root, following Vite/Nitro auto-detection.
- Static icons/assets stay in `public/`.
- Vite uses the native `nitro()` plugin, TypeScript paths/alias, and the installed Tailwind PostCSS integration.
- Nitro uses its built-in HTML renderer and development/HMR integration.
- There is no custom application build plugin, virtual HTML module, document-copy hook, or custom renderer.
- The default TanStack Start server entry and `routes/` retain the same API URLs and authentication behavior.
- The UI remains a client-rendered SPA; this does not introduce React SSR.

## Output

Local builds write only under `.vite/`:

```text
.vite/
  cache/       Vite cache
  nitro/       Nitro intermediate files
  output/
    public/    compiled assets
    server/    production server
  tests/       Vitest cache
  test-builds/ fixture-only Node/Vercel artifacts
```

`pnpm dev`, `pnpm build`, and `pnpm start` keep their existing roles and ports.
For a standalone local production build, run `node .output/server/index.mjs`
with server environment variables supplied by the host.

Vercel is the deployment-format exception: platform `VERCEL=1` or
`NITRO_PRESET=vercel` leaves Nitro's standard `.vercel/output` location in place.
Do not set a custom Vercel Output Directory. The Web entry on Node 24 avoids a
keep-alive bug in the installed Nitro beta's legacy Node entry.

Old generated `.output/` or `.nitro/` directories from earlier builds are not used
by the new configuration. No backup source under `pkg/` or `build/` was changed.

## Environment and auth

Vite's `envPrefix` exposes only `VITE_PUBLIC_*` and the existing public cookie-name
metadata `OAUTH_COOKIE_PREFIX`. Clients read them through `import.meta.env`;
server-only values stay in `utils/environment.ts`.
Nitro's native dotenv handling replaces the previous custom environment copier.
No secret, cookie prefix, OAuth registration, callback or database schema is changed.

Keep the current Better Auth and Electron SDK handlers. API 404/method handling,
same-origin mutations, multiple cookies, PKCE/state/nonce and desktop handoff are
covered by the existing regression suite.

## Verification

Run `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build`.
Vitest includes real local HTTP SSO fixtures and Vite/Nitro dev, Node production
and Vercel Web-entry tests. Builds use fixture configuration, not production DB
credentials. Live deployed SSO login and OS desktop-protocol registration require
separate acceptance with real accounts.
