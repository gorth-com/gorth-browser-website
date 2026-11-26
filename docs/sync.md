# Browser sync server

`POST /sync/state` exchanges bounded per-item last-writer-wins state. Existing
native Better Auth sessions and same-origin mutation policy protect the endpoint;
user IDs are derived on the server, never accepted in request bodies. The route
uses the existing fresh SSO check for writes. No new SSO grant or token format is
introduced.

`browser_sync` has one row per local user. A transaction locks this row to merge
concurrent devices and advances revision only when state changes. Deletions remain
as tombstones. Future timestamps beyond 60 seconds are rejected. The maximum is
20,000 records and 2 MiB per account, including deleted records. Values are parsed
against the existing backup allowlist before storage.

The website library defaults to live sync once a state row exists. Users may
select an older snapshot explicitly. Existing `/sync` and `/sync/file` backup
contracts remain available. Sync does not create snapshots automatically.

Schema migration: `database/migrations/20261112-browser-sync.sql`. Drizzle schema
also owns the table, so `bun run db:push` converges without recreating archives.

Unit tests: `bun run test tests/sync-state.test.ts tests/library.test.ts tests/native-session.test.ts`.
Explicit cloud test: `bun run test --config vitest.sync-cloud.config.ts`. It creates
two inactive fixture users, exercises concurrent writes/account isolation/deletion
and removes only those fixtures afterward. Normal unit suites do not run this test.

Build for Vercel: `NITRO_PRESET=vercel bun run build`. Deploy separately before
using Sync in the desktop app. Build success does not prove live SSO login on two
physical devices; that requires the deployed website and user-controlled accounts.
