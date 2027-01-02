# Favicon and app icons (v0.53.3, v0.53.8)

The Skiff from above, nose up, jets lit, over a nebula. Its outline, wing tips, fins, body, canopy and nozzles use the coordinates of `buildShip()` and `skiffTrim()` in `index.html`, and the nebula uses the colours of the die faces and deep space. `skiff-options.png` shows the three nebulae drawn for it (`neon`, `deep`, `sunset`); `deep` was picked and ships. `tabs.png` compares it with the icon it replaced.

There are two drawings. The tab icon keeps to the big shapes, with the body and canopy exactly two pixels wide at 16 px. The home screen icon adds the trim, the nozzles and more stars.

Two things differ from the model on purpose: the flames narrow away from the nozzles, and a dark edge separates the wing from the bright clouds.

Shipped files, in the repo root:

| File | Used by |
|---|---|
| `icon.svg` | Modern browsers' tabs and bookmarks |
| `favicon.ico` (16 + 32 px) | Older browsers, RSS readers, anything that asks for `/favicon.ico` |
| `apple-touch-icon.png` (180 px, square, no transparency) | iPhone and iPad home screens |
| `icon-maskable-192.png`, `icon-maskable-512.png` (square, no transparency) | The installed app on Android, which cuts them to the phone's own shape |
| `icon-192.png`, `icon-512.png` (round corners) | The installed app where nothing masks the icon, such as desktop Chrome |

The maskable pair draws the home screen Skiff at 44 tile units per hex instead of 47, and centred. Only a circle with a radius of 40% of the width [is always kept](https://web.dev/articles/maskable-icon), and the wing tips, nose and flames all fit inside it. `phone-mask.png` shows the old shortcut, the new icon in three phone shapes and that circle. It is a mock-up, not a photo of a phone.

The game and every codex page link the first three and `manifest.webmanifest`, which lists the app icons. All paths are relative, so they also work under the GitHub Pages `/astro-rush/` path.

To rebuild: `python3 make-svg.py .`, `node render.js`, `convert f16.png f32.png favicon.ico`, then copy `icon.svg`, `favicon.ico`, `apple-touch-icon.png` and the four `icon-*.png` to the repo root. If the Skiff's model changes, change the matching numbers in `make-svg.py`.

## The earlier icon (v0.30.1 to v0.53.2)

The Chrome A: the title's Zen Dots "A" on a dark violet tile, picked from six options (`options.png`). Its generator is in this folder's git history.
