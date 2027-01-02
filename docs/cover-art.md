# Cover art

The box cover and the banner are illustrations, called **Gatekeeper Run**: the Skiff dodges the Gatekeeper's laser beams across the hex deck, on a worn arcade box. The brief, the earlier studies and pictures of the start screen are in [`design/art-direction/`](../design/art-direction/README.md). Neither picture shows the Overmind or carries a tagline.

| File | Size | Used by |
|---|---|---|
| `assets/cover.png` | 1200 × 1600 | The README, and the fallback for the box in the game |
| `assets/cover.webp` | the same | The floating box on the start screen and the title screen |
| `assets/box-spine.svg` | – | The box's spine |
| `assets/banner.png` | 1600 × 640 | The README, the codex's Contents page and the social preview |
| `assets/banner.webp` | the same | An optional lighter copy; the game doesn't load it |

## Updating it

1. Replace `assets/cover.png` or `assets/banner.png` at the same size. Keep the picture descriptions in the README, `manual/index.html` and `index.html`'s social tags in step. To change the Gatekeeper in both pictures, start from [`design/art-direction/repaint/`](../design/art-direction/README.md#the-walker-v0534): it holds both paintings without the Gatekeeper, and the script that paints it in. The painted Skiff follows the game's model.
2. Make the WebP copy again with ImageMagick:

   ```sh
   magick assets/cover.png -quality 95 -define webp:method=6 assets/cover.webp
   magick assets/banner.png -quality 95 -define webp:method=6 assets/banner.webp
   ```

3. Run `node tools/tests/cover.js`. It checks the art's sizes, that the box keeps turning from the start prompt into the menu, and that a mission starts on desktop and phone layouts. `SHOT=/path/prefix` saves pictures.
4. Re-take the title pictures: `node tools/tests/shots.js title` and `node tools/tests/codex.js title`.

## The start screen

The opening and the title screen are the same box floating over a softly lit floor. A key or tap fades the prompt out in 140 ms and the menu in over 220 ms, while the box settles over the controls in 420 ms and keeps its six-second turn. Reduce motion shows the menu at once and holds the box still.

## The DEFEAT portraits

The enemies and the powerless Skiff behind the DEFEAT banner are SVG drawings in [`defeat-units.js`](../defeat-units.js) (v0.52.0), made to match the Overmind's fortress, which stays in `index.html` and shows its spires and shields as they stood. They follow the numbers of the game's own models but aren't rendered from them: after a model changes, change its drawing by hand. `?debug&defeat=gatekeeper` and [its other values](debugging.md#the-defeat-screens) show each one. Design notes: [`design/defeat-units/`](../design/defeat-units/).

## The earlier 3D scene

Before v0.47.3 the cover and banner were rendered by the game from its own pieces. That scene still works as a study: `node tools/tests/cover.js --render-title` exports both layouts to a temporary folder, and `tools/cover.html?w=1200&h=1600` shows one in a browser. Neither writes to `assets/`.

The README and codex screenshots in `assets/` are re-taken with `node tools/tests/shots.js` (and the Gatekeeper pair with `node tools/tests/keeper-shots.js`).
