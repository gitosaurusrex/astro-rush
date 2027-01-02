# Gatekeeper Run

[![Astro Rush banner with a volley passing the Skiff](../../assets/banner.png)](../../assets/banner.png)

The Skiff from the first sunset study flies toward the viewer while the Gatekeeper fires across the deck. The Gatekeeper is the three-legged walker (v0.50.0): show all three legs, the hull slung between them, and a straight ray from each crystal, one on the hull and one on each front leg. The rays spread apart. Only the Skiff's engine trails curve. Keep the worn cardboard edges on the box and leave the final encounter out of both illustrations.

| Box art | Start screen on a phone |
| --- | --- |
| [<img src="../../assets/cover.png" width="345" alt="The worn arcade box">](../../assets/cover.png) | [<img src="splash-phone.jpg" width="213" alt="The box above the tap prompt">](splash-phone.jpg) |

[Desktop start screen](splash-desktop.jpg) · [Box spine](../../assets/box-spine.svg) · [Desktop title](../../assets/screenshot-title.png) · [Portrait title](title-phone.jpg) · [Landscape phone title](title-landscape.jpg)

## The walker (v0.53.4)

Until v0.53.4 the art showed the Gatekeeper as a hexagonal spire with a pink shaft of light over it. That part was repainted, and the Skiff was corrected to match the game (below). [`repaint/`](repaint/) holds what it takes to do it again when the Gatekeeper changes:

- `cover-plate.webp` and `banner-plate.webp`: both pictures with the corrected Skiff, and with no Gatekeeper and no beams.
- `paint-gatekeeper.js`: paints the walker, its beams, its reflection and the start of the Skiff's trails onto the plates. The shape is `buildKeeper`'s own (`index.html`), so copy any change to its measurements across. `node design/art-direction/repaint/paint-gatekeeper.js <folder>` writes `cover.png` and `banner.png` there.

![The spire and the walker](repaint/before-after.jpg)

The painted Skiff follows the game's model (`buildShip` in `index.html`): two red fins standing clear of the fuselage at equal distances, a black vent between each fin and the fuselage, a red panel outside each fin, two engines side by side at the tail, and a silver strip along each wing. To check it, render the model from the painting's angle and compare. Left to right: the old painting, the model, the painting now.

![The old Skiff, the game's model and the new Skiff](repaint/skiff-and-model.jpg)

## Updating the art

- The README uses `assets/cover.png` at 1200 × 1600. The floating box pairs this illustration with `assets/box-spine.svg`. Keep the same box, stars and pool of light visible throughout the opening. The floor stays clear of grid lines.
- The prompt fades out in 140 ms. The menu and footer fade in over 220 ms starting 100 ms after the tap. The box settles over the controls in 420 ms while its six-second turn continues. Reduce Motion shows the menu immediately.
- The README, codex home and social preview share `assets/banner.png` at 1600 × 640. Keep their image descriptions in sync.
- The game loads only the cover and spine for both screens. After changing the cover, regenerate its WebP copy with `magick assets/cover.png -quality 95 -define webp:method=6 assets/cover.webp`. Keep the PNG fallback. Refresh the optional wide WebP with the equivalent command for `banner.png`.
- Run `node tools/tests/cover.js` to check the illustrations, splash, menu and start of play. Set `SHOT=/path/prefix` for phone and desktop captures. Use `--render-title` to export the previous 3D studies to a temporary directory or open `tools/cover.html` for a single layout.

## Earlier studies

[Rear chase box](chase-cover.png) · [Rear chase banner](chase-banner.png)

These studies explored rear views of the Skiff against a Dart and a Ray turret. The approved art uses the Gatekeeper encounter.
