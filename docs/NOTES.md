# Playground Notes

A running log for design ideas, experiments, and decisions about the untitled
city simulation game. Free-form — no structure required.

## Conventions

- Date headings in `## YYYY-MM-DD` form.
- One section per experiment or idea.
- Promote anything that graduates from "playground" to a `promoted-` tag here so
  it's easy to spot what survived.

---

## Brainstorm seed

- Tile-based or freeform? Tile-based is friendlier for sims.
- Top-down (SimCity style) vs. isometric.
- Time scale: tick-based sim step vs. real-time with speed slider.
- Citizens as agents with needs (housing, work, leisure) — classic SC pattern.
- Economy: closed loop (taxes → services → desirability) or scripted.

## Things to explore in Phaser 4

- `TilemapGPULayer` for the city grid (claimed to handle 4096×4096 tiles).
- `SpriteGPULayer` for citizens/vehicles in the millions.
- New `Filter` system (replaces v3's FX/Masks) for day/night and weather.
- `setLighting(true)` for cheap day/night cycles.
