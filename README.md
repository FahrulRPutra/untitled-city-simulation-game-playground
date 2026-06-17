# Untitled City Sim — Playground

A scratch space for an unnamed city simulation game.

**Stack:** [Phaser 4](https://phaser.io) · [Vite](https://vite.dev) · [TypeScript](https://www.typescriptlang.org) (strict)

## Quick start

```bash
pnpm install
pnpm dev          # http://localhost:8080
```

## Scripts

| script | purpose |
| --- | --- |
| `pnpm dev` | Vite dev server with HMR |
| `pnpm build` | Type-check, then production build to `dist/` |
| `pnpm preview` | Preview the production build |
| `pnpm typecheck` | TypeScript only, no emit |
| `pnpm lint` | ESLint (flat config, TS) |
| `pnpm format` / `pnpm format:check` | Prettier (no-semi, single-quote, 100-col) |

## Layout

```
src/
  main.ts            # bootstraps the game into #game-container
  game/
    Game.ts          # Phaser.Game config + scene registration
    scenes/          # individual scenes live here
  vite-env.d.ts
public/
  style.css          # global page styles
  favicon.png
index.html
vite.config.ts
tsconfig.json
```

## References

- Phaser docs: <https://docs.phaser.io/>
- Phaser v4 migration guide: <https://phaser.io/tutorials/v3-to-v4-migration-guide>
- AI agent skills (vendored under `skills/`) — see `skills/SKILLS_INDEX.md` for the list of subsystems covered.

## Status

`BootScene` is the only scene — it just draws a centered "Untitled City Sim" label. Use this repo to prototype mechanics before promoting them to a real project.
