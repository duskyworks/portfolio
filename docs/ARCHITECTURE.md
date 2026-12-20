# DuskyWorks landing architecture

Use `npm ci` and `npm run dev` locally. `npm run build` checks types and writes `dist/`. Inspect it with `npm run preview`. Vercel serves the SPA entry for client routes and caches hashed assets under `/assets/` for one year. Reference footage stays outside the deployment.

| Path | Responsibility |
| --- | --- |
| `src/App.tsx` | Motion preference, replay lifecycle, active chapter, pipeline and workspace selection |
| `src/config/links.ts` | Project repository links and contact address |
| `src/sections/` | Controls, intro timeline, accessible document flow and contact links |
| `src/motion/gsapSetup.ts` | Registered plugins, saved motion mode, scroll lock and Lenis |
| `src/motion/primitives.tsx` | Masked text, label reveals, dark shutter and guarded accent flash |
| `src/motion/useChapters.ts` | Section bounds, scrubbed entrances, rig progress and shared accent tween |
| `src/scene/state.ts` | Shared mutable shot parameters, chapter names and geometry counts |
| `src/scene/Stage.tsx` | Persistent canvas, perspective camera, HUD layer and post-processing |
| `src/scene/Structures.tsx` | Counter-rotating dials, shader-detailed slabs and 320 instanced shards |
| `src/scene/OutlinedInstances.tsx` | Shared renderer for repeated solids and one batched outline draw |
| `src/scene/ProceduralFlower.tsx` | Folded petal geometry, assembly, shatter and finale drift |
| `src/scene/ProcessRigs.tsx` | Image-to-3D pipeline, graph, tower, Hyprland, tracking and technical stack rigs |
| `src/styles/` | Shared tokens, full-screen composition and portrait layout |

## Render lifecycle

One React Three Fiber canvas stays mounted across all eight chapters. The first camera frame releases the calibration timeline. GSAP writes to a stable scene object, and the camera consumes that pose before each frame. Intro actions animate `state.shot` directly and call the Stage ref for the chromatic spike. The view offset centers the intro and aligns later rigs with the right column or the upper portrait area.

Only the active rig renders with the shared shard field. Instanced geometry and transformed EdgesGeometry outlines use two draws per batch. R3F disposes declarative resources. The components that create external geometry dispose it on replacement and unmount. EffectComposer owns its buffers and pass cleanup. Two-sample MSAA feeds chromatic aberration, soft-light noise and vignette. Keep Three.js and its types on r182 while Fiber 9.8.2 constructs THREE.Clock.

## Controls and scroll

- Full motion autoplays the intro on entry. Only a saved `reduced` value in `duskyworks.motionMode` bypasses it. Manual motion choices persist independently of OS settings and playback speed. Replay plays the intro once from the top and preserves that choice. Escape, Skip, reduced motion and normal completion all remove the intro lock.
- In full motion one Lenis instance consumes GSAP ticker seconds × 1,000. Its scroll event calls ScrollTrigger.update. Only parent timelines own triggers. Cleanup removes the ticker callback, restores lag smoothing and destroys Lenis.
- A full-page trigger synchronizes chapter bounds, camera offset and approach with scroll. Font loading and viewport changes refresh the chapter bounds. Contact activates when its top reaches 65% of the viewport or the page reaches its final 48px. Selecting Contact on the rail activates it immediately during the Lenis scroll. Separate scrubbed timelines move the copy. Timed entry progress combines with scroll distance for the graph snap, tower rise, tiling compositor, tracking lock and flower assembly.
- Reduced motion retains native scrolling, static chapter changes, adjustable geometry and demand rendering. It disables camera hits, animated text, grain, flashes, shutters and continuous drift.
- The OpenMesh sample switches between a flat projection, a reconstruction point cloud and an adjustable mesh. The indexed knot ranges from 500 × 100 to 250 × 100 segments. The slider reports buffer vertices and indexed triangles. The wire overlay samples every fifth isoline to prevent white saturation on small screens. Tracking labels project all eight corners of each moving block.
- Five instanced windows wrap around a continuous horizontal track. Prev and Next tween the slot, camera roll and chromatic offset together. The Code grid, rotating 3D Viewport, Shell bars, Shaders wave and Build stack share one line buffer. Reduced motion requests one frame for the selected workspace.
- The Skills rig rotates two nested sets of octahedral contours around a faceted solid. Each shell uses one line draw.
- The shared scene stores the linear accent and background tint. A scoped GSAP tween updates these and the CSS custom properties together. The transparent canvas exposes the radial wash behind the scene.

## Budget

Target 144 FPS on capable displays, 6.94 ms per frame, DPR clamped to [1, 2] and at most 10 full-scene draws including post-processing. Clamp ambient time steps to 50 ms. Keep per-frame work outside React state. Check WebGL draws across all passes, including the slider endpoints, before increasing scene complexity.
