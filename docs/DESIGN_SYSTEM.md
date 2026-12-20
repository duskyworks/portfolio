# Stark brutalist anime opening

The frame is a black field with hard white geometry and precise type. Reserve pixel art for duskyworks.github.io. Avoid rounded cards and bubbly SaaS styling.

## 95/5 palette

| Token | Value | Use |
| --- | --- | --- |
| `--void` | `#070709` | Void Black canvas and page |
| `--paper` | `#f2f2f0` | Paper White type and visible edges |
| `--grid` | `#242428` | Structural Grid, 1px hairlines only |
| `--accent` | Chapter color | Controls, active indicators, outlines, materials and shards |
| `--bg-tint` | `#151130` | Radial wash for the opening, cover and contact |

The chapter table in `src/scene/state.ts` defines the palette. A single 450 ms power2.out tween updates the page and linear Three.js colors. Reduced motion applies the target immediately.

Keep the impact accent strictly below 5% of the visible viewport, including during transitions. Keep corners at 0px. Use `.hairline`, `.hairline-top` and `.hairline-bottom` for structure. Apply `.difference` (`mix-blend-mode: difference`) to high-contrast text crossing geometry.

## Type

- `.display` uses locally served Anton Regular in uppercase at `clamp(3.5rem, 11vw, 10rem)` and `-0.04em` tracking. Allow room for skew and overshoot.
- `.ui` uses locally served Barlow Semi Condensed at 500 or 600, 12–13px, uppercase with 0.12em tracking. Only live mesh counts and coordinates use tabular numerals.
- Use Barlow for descriptions with a 16px floor, 45–75ch measure where space permits and pretty wrapping. Avoid ASCII decoration. Separate labels with hairlines or 4px squares and use inline SVG arrows.
- Use `troika-three-text` signed distance fields for future text inside WebGL. Keep accessible controls in the DOM.

Between the hero and contact, show **OpenMesh Studio**, **Hyades**, **Amanah: The City Builders**, **Arch Linux** and **KAF Infotech AI/ML** in order. Use inanimate procedural geometry throughout. Keep the model to the right of the copy on desktop and above it in portrait layouts.
