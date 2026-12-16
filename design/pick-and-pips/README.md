# Clicks and health pips (v0.42.1)

`before-after.jpg`: the same seeded board on v0.42.0 (top) and v0.42.1 (bottom). Left to right: a Pylon, an ion tower, and
the Gatekeeper in its arena with the pointer on the lit move hex in front of it.

- **Before:** no pips over the Pylon or the ion tower (the Pylon's show only in the deck reflection), none over the
  Gatekeeper, and the pointer on the move hex shows the scan cursor: a click there scans the Gatekeeper.
- **After:** the pips float over every piece with more than 1 HP and not in the deck; the move hex takes the click (the
  ghost Skiff, no scan cursor).

## Why

1. **Clicks.** `pick()` ray-casts every piece's meshes. The Gatekeeper and the Overmind outline their prisms with
   `LineSegments`, and three.js's raycaster counts a ray as touching a line within `params.Line.threshold`, 1 world unit by
   default: about a hex. So the hexes around them scanned the piece. `solidHit()` now drops lines and points, additive
   glows and light shafts, and anything hidden (the raycaster ignores `visible`).
2. **Pips.** `glow()` made every material with `depthWrite:false`. three.js sorts solid (non-transparent) meshes by
   material id, not by distance, so the deck or a piece drawn later painted over the pips wherever its material was newer.
   The deck reflection pass doesn't draw the deck, which is why the pips could show there alone. Solid glows (opacity 1,
   not additive) now write depth, and `reflectDeck()` hides the pips like the other read-outs.

`outline-before-after.jpg`: an ion tower and a Pylon lined up for a shot (Reduce motion, steady pink). Before, the
pips were in the outline's mask, so they got their own pink ring; `outlineSet()` now skips meshes marked
`userData.readout` (the pips).

`before-after-shots.js <repo> <out-prefix>` re-takes the frames (seeded board, debug hooks only, no play).
`node tools/tests/pickpips.js` is the check.
