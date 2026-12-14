# Target outline (v0.41.0)

The owner asked to replace the spinning, throbbing targeting reticle. Two looks were sketched in the game first:

1. **A red scan grid** on the targeted piece (a lattice of rings and vertical lines with a rising sweep, like the scanner's sweep and the walls' red bands). Turned down: together with the scan effect it muddied the board, and the tint washed out small pieces such as the Dart.
2. **A cel-shaded outline**: a flat stroke around the piece's silhouette, as if the 3D piece were a 2D sprite with a stroke applied, holding its width and shape from any camera angle. Chosen, at 3.5 px.

The owner then asked for the stroke to strobe from red to bright pink, because solid red got lost on some pieces (the Gatekeeper and the spires sit in red light), and for Reduce motion to hold it at bright pink, the colour with the most contrast across the board.

## How it works

`OUTL` in `index.html`:

- `updateOverlays` sets `OUTL.want` to the ray's target when the shoot step lines one up (the same test that placed the reticle). `syncOutline` resolves it to the piece's group every frame (for the Overmind, only the spire the ray hits) and puts its meshes on layer 7. Additive glows and near-invisible parts stay out.
- After the scene is drawn, `drawOutline` renders layer 7 alone, flat white (double-sided, so open shapes like the Gatekeeper's shaft fill in), into a mask the size of the canvas. A full-screen pass, scissored to the piece's screen box, finds each pixel's distance to the mask along 40 directions and paints the outside edge: `TARGET_STROKE` (3.5 CSS px) of colour, then `TARGET_RIM` (1.5 px) of dark rim.
- The colour runs between `RAY` (the ray's red) and `TARGET_PINK` at `TARGET_HZ` (1.25 times a second). With Reduce motion it holds `TARGET_PINK`.
- It draws over walls, so a target behind cover still shows. Free look hides it with the other board overlays.

`__astroRush.outline()` reports what is outlined; `tools/tests/outline.js` checks it.

## Pictures

- `before-after.jpg`: the reticle (before), the outline at two moments of its strobe, and with Reduce motion, on a turret, a Dart, a Pylon, the Gatekeeper (straight and diagonal aim, All Range Mode) and an Overmind spire. Same board in every column.
- `sketch-grid.jpg`, `sketch-outline.jpg`, `sketch-orbit.gif`: the two sketches shown to the owner, and the outline holding its shape as the camera circles a turret (prototype, solid red).
