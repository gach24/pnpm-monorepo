# apps/

Deployable applications. Each subfolder is its own pnpm workspace package
with its own `package.json`, `tsconfig.json`, and lifecycle scripts
(`dev`, `build`, `start`, ...).

## Examples

- **`web/`** — Vite + React frontend. `pnpm --filter web dev`.
- **`api/`** — Express HTTP server. `pnpm --filter api dev`.
- **`cli/`** — Node CLI binary. `pnpm --filter cli dev -- <name>`.

## Adding a new app

1. `mkdir apps/<name>` and add a `package.json` with a unique `name`.
2. Extend the shared TS config:
   ```json
   { "extends": "../../tsconfig.base.json" }
   ```
3. Depend on shared libs via the workspace protocol
   (`"@repo/utils": "workspace:*"`) and on third-party libs via the catalog
   (`"react": "catalog:"`).
4. From the repo root run `pnpm install`.

Other app types fit the same shape — swap the runtime / bundler:

| App type           | Suggested toolchain                              |
| ------------------ | ------------------------------------------------ |
| Frontend (SPA/SSR) | Vite, Next.js, Astro, Remix                      |
| HTTP API           | Express, Fastify, Hono, NestJS                   |
| CLI                | `tsx` for dev, `tsc` for build, `bin` entrypoint |
| Worker / job       | `tsx`, BullMQ, etc.                              |
| Desktop            | Electron, Tauri                                  |
| Mobile             | Expo / React Native                              |
