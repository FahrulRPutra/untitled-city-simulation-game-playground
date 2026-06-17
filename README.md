# Untitled City Sim — Playground

A scratch space for an unnamed city simulation game.

**Stack:** [Three.js](https://threejs.org) · [Vite](https://vite.dev) · [TypeScript](https://www.typescriptlang.org) (strict)

## Quick start

```bash
pnpm install
pnpm dev          # http://localhost:8080
```

## Controls

| key | action |
| --- | --- |
| `W` `A` `S` `D` | pan camera across the ground plane |
| `Q` / `E` | rotate camera (yaw) around the look-at target |
| `R` / `F` | tilt camera down (toward side view) / up (toward top-down) |
| mouse wheel | zoom in / out (clamped 50–3000 units) |

The camera is tilted at 45° by default, panning is constrained to the
1000×1000 ground plane, and pan targets keep `y = 0` so you always look
at the ground.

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
  main.ts                # boot entry, instantiates World into #app
  world/
    World.ts             # Scene + Renderer + camera + lighting wiring
    Ground.ts            # the 1000x1000 plane + grid helper
    HybridCamera.ts      # tilt + WASD pan + wheel zoom + Q/E rotate
    Lighting.ts          # hemisphere + directional with shadows
    input/
      KeyboardState.ts   # tracks WASD/Q/E and wheel events
public/
  style.css              # global page styles + HUD legend
index.html
```

## References

- Three.js docs: <https://threejs.org/docs/>
- Vendored `skills/` (Three.js fundamentals, geometry, lighting, etc.) — see
  `skills/threejs-fundamentals/SKILL.md` to start.

## Status

Just a tilted 3D view of a single ground plane. The next step is a
road-placement tool that snaps to a grid overlay.
