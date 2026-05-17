# packages/

Reusable libraries shared across apps and other packages.

Each subfolder is its own pnpm workspace package. Use the `@repo/<name>`
naming convention and consume them from apps via the workspace protocol:

```json
"dependencies": {
  "@repo/utils": "workspace:*"
}
```

See `utils/` for a minimal example.
