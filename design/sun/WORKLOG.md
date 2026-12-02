# Sun concept: work log

**Status: on hold.** No decision yet. The sun has been removed from the game, and the sky keeps its gradient, stars and faint haze lines. These notes and drafts are here so the work can pick up where it left off.

Each draft has a rendered image (`.png`) and the HTML that draws it (`.html`, open it in a browser). Panel 3 of each draft is drawn with the game's real camera angle, so the skew it shows is what the game would show.

## Iterations

### 0. Corner sun (shipped, now removed)

The first outrun restyle painted a striped sunset sun into the screen-space sky texture, in the top-left corner of the void. It was removed so the sun can be redone as a world-space object.

### Draft 1: flat sun on a plane along the left edge

![Draft 1](draft-1-flat-cut.png)

- A flat 2D sun sprite, much larger, with its bottom edge cut flat and horizontal cuts that get thicker toward the bottom.
- Painted on an upright plane standing along the board's left edge (column A), which is the far side from the camera, so the board and pieces always pass in front of it.
- The plane slides along the edge with the camera, so the sun stays put on screen while the board scrolls.
- **Agreed:** the cuts are horizontal on the plane, so on screen they run parallel to the board edge. That's what sells the perspective.

### Draft 2: whole sun floating in space, seen through a glass deck

![Draft 2](draft-2-whole-sun-sunk-half.png)

- No flat cut: the whole disc, floating several squares out from column A.
- The deck becomes translucent glass, so part of the sun glows through it.
- **Geometry finding:** a sun centred at deck level a few squares out is seen entirely in open space. The camera's sight line to its lower half passes outside the board, so nothing shows through the deck. For part of the sun to sit behind the glass, the sun has to be **sunk** below deck level.
  - In a cross-section across the board, the camera's sight line climbs 1.25 units per square toward the camera. For a plane `d` squares beyond column A's edge, the sight line skimming the edge meets the plane at height `y = -1.25 × d`.
  - This draft sinks the sun so that line crosses its centre, at radius 7 and 3.25 squares out (plane at `x = -4`, centre at `y = -4.06`).

### Draft 3: sunk by a third, ten cuts, larger (latest)

![Draft 3](draft-3-sunk-third-ten-cuts.png)

- Sunk only a third: the edge sight line meets the sun one third of the way up. The top two-thirds stand in open space beyond column A, and the bottom third glows through the deck.
- Ten cuts, thickest at the bottom and thinning as they climb. The top two sit above the midline, so the pattern runs past halfway.
- Larger: radius 9 squares, still 3 squares out from column A.

| Parameter | Draft 3 value |
|---|---|
| Plane position | `x = -4` (3.25 squares beyond column A's edge at `x = -0.75`) |
| Radius | 9 squares |
| Centre height | `-4.06 + 9/3 = -1.06` |
| Along the board | follows the camera target (`camT.z`), so the sun stays put on screen |
| Cuts | 10, from the bottom up: gap `R × (0.11 − 0.0095 i)`, bar `R × (0.035 + 0.004 i)` for `i = 0…9` |

## Open decisions

1. **Go or no go** on the floating sun.
2. **Deck translucency.** About 70% opaque was proposed: only the dark tile glass lets light through, while grid lines, labels, move squares, range rings and pieces stay fully solid, so the glow reads as atmosphere rather than noise.
3. **Final size and distance.** Radius 9 at 3 squares out spans well over a board-width on screen and sits under roughly columns A to D near the Skiff.

## Implementation notes for when it resumes

- Build the sun as a flat textured plane (unlit material, no shading) facing `+x`, standing at `x = -4`, and move its `z` with the camera target each frame.
- The void grid currently sits at `y = -1.6`, which is between the deck and a sunk sun. Move it below the sun (for example `y = -12`) so it doesn't draw over the sun.
- The deck's top material would need transparency, and the sun must render before it (lower `renderOrder`).
- A three.js gotcha found during the restyle: a canvas texture keeps its first GPU size. If the sprite's canvas is resized after the first upload, create a fresh texture rather than setting `needsUpdate`.
- Keep the cuts inside the disc. Cutting stripes straight across a shared canvas also cuts the sky beside the sun; the box-art generator had exactly this bug, now fixed in `tools/cover.html`.
