![Rehan Shaikh and DuskyWorks, with mauve architectural geometry](public/og.png)

**DuskyWorks** is Rehan Shaikh’s portfolio for AI systems, 3D graphics tools, and indie games, built in Mumbai. Eight scroll chapters pair editorial typography with interactive, procedural WebGL scenes.

The experience uses React, TypeScript, Vite, Three.js, React Three Fiber, GSAP, and Lenis. Anton carries the large titles, while locally served DM Sans handles controls and body copy. Each chapter shares one accent color across its interface and 3D geometry.

To run it locally, install Node.js and npm, then run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. To check types, build the production bundle, and preview it locally, run the following.

```sh
npx tsc --noEmit
npm run build
npm run preview
```

The production build is written to `dist/`. The repository includes Vercel routing and asset-cache configuration. The frontend runs without application secrets or API credentials.

The eight chapters introduce the work through distinct procedural scenes.

- **00 Cover** pairs Rehan Shaikh and DuskyWorks with floating architectural slabs and rotating dials.
- **01 OpenMesh Studio** presents an interactive image-to-3D pipeline with reconstruction and mesh-detail controls. [View OpenMesh](https://github.com/duskyworks/OpenMesh).
- **02 Hyades** explores a knowledge graph through a connected constellation. [View Hyades](https://github.com/duskyworks/Hyades).
- **03 Amanah** introduces an economic strategy board game through a miniature modular city.
- **04 Arch Linux** cycles through Code, 3D Viewport, Shell, Shaders, and Build workspaces.
- **05 KAF Infotech** covers computer vision work with tracked geometric blocks.
- **06 Skills** groups AI, graphics, systems, and environment capabilities around nested wireframe octahedra.
- **07 Contact** reassembles a procedural flower alongside social links, email copying, and the [Pixel Alley](https://duskyworks.github.io) portal.

Full motion and the opening cutscene are enabled on a fresh visit, independently of OS motion preferences. Skip and Escape exit the intro and unlock scrolling. The Reduced button on the overlay, or the motion toggle in the top bar, saves a reduced-motion preference for future visits. Reduced mode uses native scrolling, static chapter changes, and demand rendering.

Speed controls beside Replay and Skip offer 0.5x, 0.75x, 1x, 1.25x, and 1.5x playback. Changes apply during playback and persist separately from motion mode. At 1x, the opening lasts about 3.7 seconds. Replay plays the opening once without changing the saved motion preference.

For development, start with `src/App.tsx`, which owns the experience lifecycle. Keep rendering in `src/scene/`, shared motion in `src/motion/`, content and controls in `src/sections/`, and visual tokens in `src/styles/`. Project URLs and email live in `src/config/links.ts`. The chapter palette lives in `src/scene/state.ts`.

All visuals must remain inanimate. People, faces, eyes, human silhouettes, animals, and creatures are prohibited, including abstract depictions. Use architecture, botanical geometry, typography, optical reticles, and computational graphs. Keep interface text free of decorative ASCII separators. Local reference footage is for timing analysis only and must stay out of the deployed site.

The render budget targets 60–144 FPS on suitable hardware, with at most ten full-scene draw calls including post-processing. Repeated geometry uses instancing, and a single Lenis instance runs from the GSAP ticker. Verify changes at desktop and mobile sizes, including chapter activation, motion preferences, speed controls, Skip, Escape, frame rate, and a clean browser console.

Read the [architecture](docs/ARCHITECTURE.md), [design system](docs/DESIGN_SYSTEM.md), [motion specification](docs/MOTION_SPEC.md), and [project operating rules](AGENTS.md) before changing the experience.
