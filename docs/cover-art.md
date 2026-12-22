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

1. Replace `assets/cover.png` or `assets/banner.png` at the same size. Keep the picture descriptions in the README, `manual/index.html` and `index.html`'s social tags in step.
2. Make the WebP copy again with ImageMagick:

   ```sh
   magick assets/cover.png -quality 91 -define webp:method=6 assets/cover.webp
   magick assets/banner.png -quality 91 -define webp:method=6 assets/banner.webp
   ```

3. Run `node tools/tests/cover.js`. It checks the art's sizes, that the box keeps turning from the start prompt into the menu, and that a mission starts on desktop and phone layouts. `SHOT=/path/prefix` saves pictures.
4. Re-take the title pictures: `node tools/tests/shots.js title` and `node tools/tests/codex.js title`.

## The start screen

The opening and the title screen are the same box floating over a softly lit floor. A key or tap fades the prompt out in 140 ms and the menu in over 220 ms, while the box settles over the controls in 420 ms and keeps its six-second turn. Reduce motion shows the menu at once and holds the box still.

## The DEFEAT portraits

The portraits behind the DEFEAT banner (`assets/defeat-*.webp`: a Dart, an ion tower, a ray turret, the Gatekeeper and the powerless Skiff) are rendered from the game's own models. After a model changes, run `node tools/tests/defeat-art.js` to make them again. The Overmind's is drawn live, with its spires and shields as they stood.

## The earlier 3D scene

Before v0.47.3 the cover and banner were rendered by the game from its own pieces. That scene still works as a study: `node tools/tests/cover.js --render-title` exports both layouts to a temporary folder, and `tools/cover.html?w=1200&h=1600` shows one in a browser. Neither writes to `assets/`.

The README and codex screenshots in `assets/` are re-taken with `node tools/tests/shots.js` (and the Gatekeeper pair with `node tools/tests/keeper-shots.js`).
