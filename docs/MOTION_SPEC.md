# Violent kinetic grammar

## Runtime contract

- **Continuous kinetic base.** Target 144 FPS on capable displays. Maintain visible motion through every full-motion hold. A foreground hit may settle while the ring pair counter-rotates and the structure drifts. Reduced motion takes priority.
- **Velocity deformation.** Mask SplitText characters. Enter at ±16° skewX with a directional scaleX/scaleY punch. Brake to zero skew and unit scale with `expo.out` or `back.out(2)`. Reveal labels with a short translation and opacity change.
- **Three-axis camera.** Pair lateral travel and yaw with ±6° Z roll. Punch FOV 45° → 72° → 48°. Use `steps(1)` for hard jumps. Reserve the polygon shutter for full-plane cuts.
- **Overlap.** Start the next action 150–250 ms before its predecessor ends with GSAP positions `"-=0.15"` through `"-=0.25"`. SnapText overlaps by 220 ms.
- **Safety.** Use a single guarded mauve flash during the opening. The helper uses one painted frame with a 0.06 s timeout ceiling and 500 ms cooldown. Never strobe above 3 Hz or alternate bright wipes and flashes to bypass the limit. The reference's rapid cuts describe framing only. Never copy its flashing.
- **Exit.** Always expose Skip, the Escape shortcut and a one-click Reduced button during playback. Clear temporary overlays, flash and rig impulses immediately. In Reduced mode, show readable unsplit text, disable camera hits, flash and shutter, stop drift and use native scrolling.

## Landing playback

At the default 1x setting, the 3.15 second master runs at a time scale of 0.85 for about 3.71 seconds of playback. The speed selectors beside Replay and Skip multiply that rate by 0.5, 0.75, 1, 1.25 or 1.5 without restarting playback. The choice persists in local storage when available. Times below are elapsed seconds at 1x after the scene is ready. The flash safety timer runs in real time.

| Seconds | Action |
| --- | --- |
| 0.00–0.59 | Calibrate the dials and reveal the latitude. |
| 0.59–1.41 | Unfold 30 petals, turn 90°, roll and scatter. |
| 1.41–2.18 | Cut through SYSTEMS, MESHES, GRAPHS and WORLDS. Settle each word in about 82 ms and hold it until the next cut. |
| 2.18–2.29 | Trigger one mauve flash, a chromatic spike and a camera hit. |
| 2.29–3.71 | Part the five slabs, fly through the dials and reveal the hero under the shutter from 3.14 s. |

Replay and an explicit switch to full motion both restart from the top. Full motion is the default regardless of OS preferences. Remember explicit site choices across visits. Replay, Escape and Skip preserve the saved mode. Escape or Skip unlocks immediately. Keep all visuals inanimate, including the optical tracking targets. Use the reference exclusively for motion timing.

## Reference measurement

Local `refs/tactic.mp4` contains 2,157 frames at 1920×1080, 24000/1001 fps, starting at zero. FFprobe supplied the timebase. OpenCV decoded the full sequence for adjacent-frame differences, contact sheets and consecutive-frame inspection around cuts. Each row groups one movement phrase, including any smaller edits described within it. Frame ranges are zero-based and inclusive. Timestamp is seconds from the first frame. Duration is frame count × 1001/24 ms. Values round independently to three decimals. The exclusive end is 89.964875 s. Camera descriptions interpret screen motion, and eases are implementation estimates.

The opening alternates single-frame interruptions with radial expansion. Longer tracks keep depth moving through foreground occlusions. Near the end, center alignment makes increasingly fast framing changes readable. The final portrait run starts on frames **2001, 2006, 2011** (five frames each), **2016, 2019, 2022, 2025, 2028, 2031, 2035, 2038, 2041** (three frames except four at 2031), then **2044, 2046, 2048, 2050, 2052, 2054, 2056** (two frames each). That compresses a 208.54 ms hold to 83.42 ms.

| frames | timestamp | duration_ms | camera_action | deformation | transition_type | estimated_ease |
| --- | ---: | ---: | --- | --- | --- | --- |
| 0–31 | 0.000 | 1334.667 | Follow falling dot into center | Bloom on contact at f12 | Fade then impact | power2.in |
| 32–44 | 1.335 | 542.208 | Whip laterally then punch in | Stretch to bars, fragment into tiles | Smear | expo.in |
| 45–45 | 1.877 | 41.708 | Snap through white disc | Outline expands into concentric dials | One-frame hit | steps(1) |
| 46–76 | 1.919 | 1292.958 | Pull back through ticking rings | Radial scale and repeated silhouettes | Iris | expo.out |
| 77–78 | 3.212 | 83.417 | Jump to centered figure at f79 | Two-frame negative | Polarity cut | steps(1) |
| 79–94 | 3.295 | 667.333 | Slow axial creep | Dial holds scale behind subject | Match cut | none |
| 95–109 | 3.962 | 625.625 | Vertical streak into bright wide | Torn, darkening field at f107–110 | Smear and cut | power3.in |
| 110–143 | 4.588 | 1418.083 | Reframe wide then jump to profile | Horizontal strips at f117–118, fractured crop at f133 | Glitch montage | steps(1) |
| 144–144 | 6.006 | 41.708 | Whip to pale field at f145 | Purple streak then defocus | Single smear | steps(1) |
| 145–274 | 6.048 | 5422.083 | Ease through chain corridor | Blur resolves, slow depth parallax | Focus pull | power2.out |
| 275–327 | 11.470 | 2210.542 | Jump through small aperture into side track | Square expands, diagonal lines slide | Block reveal | expo.out |
| 328–334 | 13.680 | 291.958 | Pass behind foreground links | Large skewed arcs sweep across lens | Occlusion wipe | power3.inOut |
| 335–390 | 13.972 | 2335.667 | Resume lateral drift | Hair and chain layers trail at different rates | Match move | none |
| 391–399 | 16.308 | 375.375 | Invert then jump toward face | Silhouette swaps polarity at f397 | Negative cut | steps(1) |
| 400–407 | 16.683 | 333.667 | Punch face to iris in eight frames | Progressive eye crop | Stepped zoom | power3.in |
| 408–408 | 17.017 | 41.708 | Insert type for one frame | Flatten depth | Hard cut | steps(1) |
| 409–423 | 17.059 | 625.625 | Spin through nested squares | Repeated planes skew off axis | Rotating tunnel | power2.in |
| 424–455 | 17.684 | 1334.667 | Square up, push toward rising disc | Vertical stretch and expanding tiers | Axis lock | power2.out |
| 456–536 | 19.019 | 3378.375 | Jump into tiled portraits | Mirrored corners drift past center | Block cut | none |
| 537–554 | 22.397 | 750.750 | Slash across frame | Panels shear into diagonal bands | Wipe | power3.in |
| 555–573 | 23.148 | 792.458 | Slide portraits into split frame | Offset duplicates go white at f571 | Panel cut | steps(1) |
| 574–588 | 23.941 | 625.625 | Zoom through mirrored faces | Cross-shaped squash opens laterally | Symmetry match | expo.out |
| 589–669 | 24.566 | 3378.375 | Roll to diagonal split | Opposed crops slide and expand | Pivot wipe | none |
| 670–705 | 27.945 | 1501.500 | Cross pale band, jump to tilted pair | Skewed planes rotate and close at f705 | Occlusion | power2.inOut |
| 706–736 | 29.446 | 1292.958 | Jump wider into layered portraits | Collage tracks behind foreground | Cut | none |
| 737–740 | 30.739 | 166.833 | Whip behind dark panels | Window folds into horizontal strip | Shutter | power3.in |
| 741–772 | 30.906 | 1334.667 | Track sideways, jump in at f769 | Portrait slides against background | Panel reveal | none |
| 773–804 | 32.241 | 1334.667 | Push into narrow eye band | Horizontal mask widens, eyes split apart | Slit zoom | power2.in |
| 805–870 | 33.575 | 2752.750 | Break symmetry then pull back | Mirrored figure and diamond multiply | Mirror wipe | expo.out |
| 871–878 | 36.328 | 333.667 | Jump between graphic inserts | Tiles, running silhouettes, text at f879 | Hard cuts | steps(1) |
| 879–936 | 36.662 | 2419.083 | Center lock then pulse outward | Boxes repeat at f893–903, striped jumps at f904, 910, 915, 924 | Glitch cuts | steps(1) |
| 937–1000 | 39.081 | 2669.333 | Drive through chevrons, settle on emblem | Concentric dial expands then rises | Geometric wipe | power2.out |
| 1001–1068 | 41.750 | 2836.167 | Creep toward face from left | Foreground silhouette grows under fixed type | Overlay | power2.in |
| 1069–1197 | 44.586 | 5380.375 | Jump to extreme close-up | Sliced overlays, eye brightens at f1185 | Exposure cuts | steps(1) |
| 1198–1212 | 49.967 | 625.625 | Whip into near black | Horizontal streaks collapse | Smear | expo.out |
| 1213–1233 | 50.592 | 875.875 | Lock frame as hand rises at f1218 | Stepped upward reach | Silhouette reveal | power2.out |
| 1234–1249 | 51.468 | 667.333 | Jump from hand to four-way montage | Negative for one frame then rotating mirrored tiles | Impact cut | steps(1) |
| 1250–1265 | 52.135 | 667.333 | Flash wide and punch back | Mirrored figures close toward center | Jump cut | expo.out |
| 1266–1334 | 52.803 | 2877.875 | Bank through lime tunnel | Perspective lines stretch past lens | Color cut | none |
| 1335–1367 | 55.681 | 1376.375 | Punch into violet eye | Hair sweeps aside as iris grows | Close cut | expo.out |
| 1368–1399 | 57.057 | 1334.667 | Roll around falling figure | Background type and architecture spin off axis | Whip roll | power2.in |
| 1400–1401 | 58.392 | 83.417 | Jump through two block frames | Mosaic collapses to neutral tunnel at f1402 | Glitch cut | steps(1) |
| 1402–1465 | 58.475 | 2669.333 | Drift down tilted shaft | Receding oblique rails | Depth match | none |
| 1466–1511 | 61.144 | 1918.583 | Jump to red overhead then side at f1496 | Swirling fabric and diagonal speed lines | Color cut | power2.in |
| 1512–1532 | 63.063 | 875.875 | Push through color panels | Portrait strips jump inward every two frames from f1523 | Slice cuts | steps(1) |
| 1533–1535 | 63.939 | 125.125 | Break through white slash | Diagonal planes peel apart | Three-frame wipe | expo.in |
| 1536–1566 | 64.064 | 1292.958 | Track weapon sweep, punch toward face | Foreshortened arc then enlarged profile | Action match | power3.in |
| 1567–1591 | 65.357 | 1042.708 | Snap wide, track leap toward lens | Perspective stretch at f1585, cut to profile at f1589 | Jump cut | back.out(2) |
| 1592–1644 | 66.400 | 2210.542 | Orbit duel, jump between opponents | Alternating crops, crossed diagonals | Action cuts | steps(1) |
| 1645–1678 | 68.610 | 1418.083 | Drive through impact smoke | Expanding shapes obscure lens | Burst wipe | expo.out |
| 1679–1698 | 70.028 | 834.167 | Track blue arc then whip into close-up | Radial sweep, diagonal occlusion at f1697 | Match cut | power3.in |
| 1699–1727 | 70.862 | 1209.542 | Snap toward eyes at f1717 and f1719 | Stepped enlargement into yellow slashes | Punch cuts | steps(1) |
| 1728–1754 | 72.072 | 1126.125 | Two pale frames then chase diagonal jump | Speed bands converge toward figure | Impact wipe | power2.in |
| 1755–1772 | 73.198 | 750.750 | Jump to close-up then red sweep | Weapon extends across lens | Slash cut | expo.out |
| 1773–1798 | 73.949 | 1084.417 | Pull away along weapon | Mirrored fighters shrink into tiled field | Match zoom | power2.in |
| 1799–1827 | 75.033 | 1209.542 | Spin and dive into nested frames | Off-axis squares jump scale at f1813 | Recursive zoom | power3.in |
| 1828–1913 | 76.243 | 3586.917 | Flip through mirrored tunnels | Symmetry resets at f1845, 1861, 1878 and 1897 | Axis cuts | steps(1) |
| 1914–2000 | 79.830 | 3628.625 | Snap to centered dial, advance in jumps | Alternating silhouettes fragment into blocks | Mirror cuts | steps(1) |
| 2001–2015 | 83.458 | 625.625 | Lock center, swap every five frames | Paired profiles hinge on centerline | Three cuts | steps(1) |
| 2016–2043 | 84.084 | 1167.833 | Accelerate portrait swaps | Mirrored crops alternate every 3–4 frames | Nine cuts | steps(1) |
| 2044–2057 | 85.252 | 583.917 | Jump every two frames | Paired faces fuse toward single portrait | Seven cuts | steps(1) |
| 2058–2066 | 85.836 | 375.375 | Break the lock | Face tears to scan lines, pixels and streaks | Glitch burst | steps(1) |
| 2067–2103 | 86.211 | 1543.208 | Hold framing through repeated interruptions | Horizontal offsets at f2070, 2078, 2084 and 2093 | Signal cuts | steps(1) |
| 2104–2126 | 87.754 | 959.292 | Reveal eyes through dark dropout | Pixel breakup at f2122 | Glitch dissolve | power2.out |
| 2127–2156 | 88.714 | 1251.250 | Lock end mark | Static through f2156 | Hard cut | steps(1) |
