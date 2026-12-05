# Gorth Browser Website

One fullstack React + Vite + TanStack Start SSR + Nitro application, served on one origin.
All three published Gorth libraries remain in use. There is no `src/` tree.
The original Next application is preserved, untouched, in `pkg/`.

## Development

Use Node 26.x and Bun:

```sh
bun install --frozen-lockfile
# Configure .env.local from .env.example. Never commit credentials.
bun run dev
```

Open http://localhost:5503. Nitro serves TanStack Start SSR pages and Hono
API routes on the same port. Clients keep using the existing API URLs.

Public settings use `VITE_PUBLIC_*`. Server-only settings have no `VITE_` prefix.
Vite loads mode-aware env files for public build values and local development. Production server secrets must be provided by the hosting runtime; database CLI commands retain their env-file flags. Rename the keys in .env.local and Vercel settings to match .env.example,
keeping their existing values. Do not rotate the session secret: existing encrypted
OAuth tokens depend on it. Standard/database variables such as NODE_ENV, PORT and
DATABASE_URL keep their original names. There are no legacy-key fallbacks.

Private reads are centralized in `utils/environment.ts`. Only explicitly
allowlisted public values are read from import.meta.env in `utils/client-environment.ts`.
Only VITE_PUBLIC_* and public OAUTH_COOKIE_PREFIX metadata are exposed by Vite.

## Structure

```text
app/             TanStack Start client/server entrypoints and generated route tree
pages/           index.tsx files organized by URL, without route groups
components/      application UI and local adaptations of Next-dependent UI
layouts/         website/dashboard layout and React session guard
providers/       React composition of the existing Primitive contexts
routes/          TanStack Start UI routes and -<domain>.ts Hono routers
controllers/     HTTP validation and responses
modules/         reusable HTTP mechanisms (principle) and auth integrations (structure)
queries/         same-origin client hooks
models/          server domain logic and data access
lib/auth/        official Better Auth client/server, OAuth and Electron setup
database/        existing schema and reviewed migrations (unchanged by this move)
schemas/         validation contracts
utils/           environment, constants, interfaces, caller/fetcher
docs/templates/index.html legacy HTML template, excluded from deployment assets
public/   icons and static assets served from the root URL
styles/          Tailwind and Primitive styles
scripts/         reviewed database migration tooling
pkg/             original backup, not built or modified
```

Pages use URL folders and `index.tsx`; layouts live in `layouts/`. TanStack Start generates
`app/routeTree.gen.ts` from `routes/`, retaining the original public URLs.
`app/router.tsx` creates the router from that generated tree. React links use Primitive's public TanStack
Router export; safe UI components and contexts still come from Primitive.
Next-dependent header/footer/navigation/table components were copied locally and
adapted, rather than patching installed packages.

## Authentication

The Hono auth router passes the raw request to the Better Auth handler.
Generic OAuth, encrypted provider tokens, local database sessions and
Electron plugins are retained. Callback is still `/auth/callback/gorth`.
Login still requests SSO account selection; app logout does not sign out SSO.
Secrets, cookies, schema, OAuth client registration and app-specific authorization
have not been replaced by a custom authentication implementation.

`/auth/sign-in`, `/auth/sign-up`, `/auth/desktop`, `/auth/desktop/complete`, and `/auth/error` are
React screens. Other `/auth/*` paths are backend routes, never SPA fallback.
The React guard is presentation only. Protected Hono endpoints verify sessions
and ownership independently. An unavailable session service displays a retry
message instead of repeatedly redirecting.

Keep the existing website/SSO origins, cookie prefix and `SESSION_SECRET`.
No DB migration or SSO callback change is required for this framework migration.
See [auth-structure.md](docs/auth-structure.md) and
[migration-react-vite.md](docs/migration-react-vite.md).

## Build and deployment

```sh
bun run typecheck
bun run lint
bun run test
bun run build
node .output/server/index.mjs
```

Build produces `.output/` locally, or `.vercel/output/` when targeting Vercel. Start serves
the built frontend and Nitro on the same port. In Vercel use Framework **TanStack Start**,
build command `bun run build`, Node 26.x, and no custom Output Directory override.
Vercel consumes the generated Build Output API artifact, not a Next build or a
static-only SPA deployment. See `vercel.json` and `vite.config.ts`.
Nitro selects the Vercel preset in Vercel; use NITRO_PRESET=vercel for an explicit local Vercel build.

Pages are server-rendered by TanStack Start and hydrated by React. Public metadata,
robots.txt and sitemap.xml retain their existing URLs. Layouts are composed from
`layouts/`; protected URL branches mount their guard through `route.tsx`.

Home/download/health work without a database. Downloads remain unavailable until
real release URLs are configured. Auth/account data require the existing database.
Database commands remain available, but do not run historical auth migrations
again on an already migrated deployment.
