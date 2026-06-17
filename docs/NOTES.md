# Playground Notes

A running log for design ideas, experiments, and decisions about the untitled
city simulation game. Free-form — no structure required.

## Conventions

- Date headings in `## YYYY-MM-DD` form.
- One section per experiment or idea.
- Promote anything that graduates from "playground" to a `promoted-` tag here so
  it's easy to spot what survived.

---

## Stack pivot: Phaser → Three.js

Originally bootstrapped with Phaser 4 because that's the framework of choice for
HTML5 2D games. But the moment we needed a 3D scene with a real camera, Phaser
fell over — it's a 2D engine, no 3D primitives, no 3D camera. Even the official
Phaser 4 skills/ folder is 100% 2D.

**Decision:** scrap Phaser, rebuild on Three.js. The 2D-game ergonomics we
were going to use Phaser for (scenes, asset loading) are easy to re-implement
small in vanilla TS, and Three's scene graph is good enough for the
non-3D parts (HUD, future minimap) as DOM overlays.

## Things to explore in Three.js

- `InstancedMesh` for road segments — we will likely have hundreds or thousands
  of identical pieces, and instancing is the right tool.
- `Raycaster` on the ground plane for mouse-to-world picking when the road
  tool arrives.
- Shadow maps are already wired (`DirectionalLight.castShadow` +
  `Ground.mesh.receiveShadow`); just drop `castShadow = true` on whatever we
  want to throw shadows.
- `Fog` on the scene background if the 1000×1000 plane edge becomes too
  obvious.

## Hybrid camera thoughts

- Pan speed (400 u/s) feels decent at 45° tilt; might want to scale with zoom
  (slow when close, fast when far) once we have a zoom feel we like.
- Q/E rotation is currently linear; if rotation feels sluggish at low frame
  rates we may want a discrete `theta += … * delta` instead of a smoothed
  `targetTheta`.
- The look-at target is locked to `y = 0` for now. If we add tall buildings we
  might want to lerp it toward the look-at subject's height.
