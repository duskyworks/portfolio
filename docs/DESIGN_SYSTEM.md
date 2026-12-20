# DuskyWorks design system

The frame is a black field with hard white geometry and precise type. Reserve pixel art for duskyworks.github.io. Avoid rounded cards and bubbly SaaS styling.

## Palette

| Token | Value | Use |
| --- | --- | --- |
| `--void` | `#070709` | Void Black canvas and page |
| `--paper` | `#f2f2f0` | Paper White type and visible edges |
| `--grid` | `#242428` | Structural Grid, 1px hairlines only |
| `--accent` | Chapter color | Controls, active indicators, outlines, materials and shards |
| `--bg-tint` | `#151130` | Radial wash for the opening, cover and contact |

The chapter table in `src/scene/state.ts` defines the palette. A single 450 ms power2.out tween updates the page and linear Three.js colors. Reduced motion applies the target immediately.

Use the chapter accent sparingly against the near-black field. Use sharp corners, 1px hairlines and spacing to separate labels. Reserve high-contrast difference blending for the opening montage.

## Type

- Set the hero, chapter titles and opening montage in locally served Anton Regular. Allow room for skew and overshoot.
- Use locally served DM Sans for the interface at 500–600 weight, 13–14px, natural case and normal spacing. Only live mesh counts and coordinates use tabular numerals.
- Set descriptions in DM Sans at 16px or larger. Wrap long lines naturally and use inline SVG arrows.

## Chapters

| Chapter | Accent | Visual |
| --- | --- | --- |
| 00 Rehan Shaikh and DuskyWorks | Mauve `#C49BFF` | Architectural slabs |
| 01 OpenMesh Studio | Jade `#2EE6A6` | Image-to-3D pipeline |
| 02 Hyades | Celestial Terracotta `#E86F4A` | Knowledge graph |
| 03 Amanah | Golden-Hour Amber `#E8B04B` | Miniature city |
| 04 Arch Linux | Arch Sapphire `#4CB8F5` | Five Hyprland workspaces |
| 05 KAF Infotech | Optical Crimson `#F24C6A` | Tracked blocks |
| 06 Skills | Electric Iris `#8B7BFF` | Nested octahedra |
| 07 Contact | Mauve `#C49BFF` | Folded flower |

Keep the geometry inanimate and procedural. Frame it to the right of the copy on desktop and above it in portrait layouts.
