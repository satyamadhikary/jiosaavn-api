# JioSaavn API

Unofficial JioSaavn API wrapper. TypeScript + Hono + zod-openapi. Runs on Bun (1.0.29+) or Node.js v20+.

## Commands

| Command | Purpose |
|---------|---------|
| `bun install` | Install dependencies (lockfile: `bun.lockb`) |
| `bun run dev` | Start dev server with hot reload (`src/server.ts`) |
| `bun run build` | `tsc && tsc-alias` → `dist/` (prebuild removes `dist`) |
| `bun start` | Run built server (`bun dist/server.js`; build first) |
| `bun run test` | `vitest run` — tests are `src/**/*.spec.ts` (retry: 3, timeout: 30s) |
| `bun run test:ui` | Vitest UI |
| `bun run lint` | `eslint .` (@kolhe/eslint-config + prettier plugin) |
| `bun run lint:fix` | Lint with `--fix` |
| `bun run format` | `prettier --write` (semi: false, singleQuote: true, printWidth: 120, tabWidth: 2, no trailing commas) |
| `bun run spell-check` | `cspell .` (custom dictionary: saavn, jiosaavn, kbps, etc.) |
| `bun run deploy` | `wrangler deploy` → Cloudflare Workers |
| `bun run release` | `changelogen --release --push` (runs tests first via `prerelease`) |

## Verification order

`lint` → `build` (typecheck) → `test`. CI runs `bun install` → `bun run test` → `bun run build` on push/PR to `main`. Deploy runs on tags (`wrangler-action`, needs `CLOUDFLARE_TOKEN`).

## Architecture

- Entry: `src/server.ts` (also `wrangler.toml` `main`). Creates `App` from `src/app.ts` and registers controllers: Search, Song, Album, Artist, Playlist.
- `src/app.ts`: `App` class wires global middlewares (logger, prettyJSON, cors), mounts controllers under `/api`, serves `/` (home), `/swagger` (OpenAPI 3.1), `/docs` (Scalar reference). Error handler returns `{ success: false, message }`.
- Controllers implement `Routes` (`controller` + `initRoutes()`), defined with `@hono/zod-openapi` `createRoute` + `z` validation. Layer: Controller → Service → UseCase → `useFetch`.
- `useFetch` (`src/common/helpers/fetch.helper.ts`) hits `https://www.jiosaavn.com/api.php?__call=<endpoint>&_format=json...` with a random User-Agent. No API key or env vars needed for local dev.
- Helpers transform payloads: `createImageLinks`, `createDownloadLinks` (DES-ECB decrypt, key `38346591`).
- Path aliases: `#modules/*` → `src/modules/*`, `#common/*` → `src/common/*` (tsconfig `paths` + package.json `imports`).
- Module layout: `controllers/`, `services/`, `use-cases/`, `helpers/`, `models/` per domain (search, songs, albums, artists, playlists).

## Tests

- Colocated `*.spec.ts` files next to source.
- Coverage thresholds are 100% but disabled in `vitest.config.ts` until all tests pass.
- Tests hit the live JioSaavn API (no mock server); can be flaky if the upstream changes.

## Style & workflow

- Prettier config is in `prettier.config.js`; ESLint extends `@kolhe/eslint-config`. `import/no-default-export` is off for `src/**/*.ts`.
- Pre-commit hook (simple-git-hooks): `bun run lint && bun run format`. Commit-msg: `commitlint` (conventional commits).
- Changelog types: `feat`, `perf`, `fix`, `examples`, `docs`, `types` (others disabled).

## Deploy

- Cloudflare Workers: `wrangler.toml` (`main = ./src/server.ts`), deploy via `bun run deploy` or tag push.
- Vercel: `vercel.json` rewrites `(.*)` → `/api`, `outputDirectory: dist`, region `bom1`, CORS headers set.
- Docker: `docker-compose up` (exposes 3000, `NODE_ENV=production`).

## Gotchas

- `dist/` and `node_modules/` are gitignored — `bun start` requires a prior `bun run build`.
- `pnpm-workspace.yaml` exists but the project uses Bun (`bun.lockb`); ignore pnpm tooling.
- `compat_date` in `wrangler.toml` is `2024-09-28`; wrangler v4 is a devDependency.
- Public docs: https://saavn.dev/docs
