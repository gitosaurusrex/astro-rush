# Favicon (v0.53.3)

The Skiff from above, nose up, jets lit, over a nebula. Its outline, wing tips, fins, body, canopy and nozzles use the coordinates of `buildShip()` and `skiffTrim()` in `index.html`, and the nebula uses the colours of the die faces and deep space. `skiff-options.png` shows the three nebulae drawn for it (`neon`, `deep`, `sunset`); `deep` was picked and ships. `tabs.png` compares it with the icon it replaced.

There are two drawings. The tab icon keeps to the big shapes, with the body and canopy exactly two pixels wide at 16 px. The home screen icon adds the trim, the nozzles and more stars.

Three things differ from the model on purpose: the flames narrow away from the nozzles, a dark edge separates the wing from the bright clouds, and on the home screen icon the tail fins hug the body with the black vents outside them, to match the box art (`vents.png`; `skiff-options.png` was drawn before this). The tab icon leaves out the fins and vents.

Shipped files, in the repo root:

| File | Used by |
|---|---|
| `icon.svg` | Modern browsers' tabs and bookmarks |
| `favicon.ico` (16 + 32 px) | Older browsers, RSS readers, anything that asks for `/favicon.ico` |
| `apple-touch-icon.png` (180 px, square, no transparency) | iPhone and iPad home screens |

The game and every codex page link all three with relative paths, so they also work under the GitHub Pages `/astro-rush/` path.

To rebuild: `python3 make-svg.py .`, `node render.js`, `convert f16.png f32.png favicon.ico`, then copy `icon.svg`, `favicon.ico` and `apple-touch-icon.png` to the repo root. If the Skiff's model changes, change the matching numbers in `make-svg.py`.

## The earlier icon (v0.30.1 to v0.53.2)

The Chrome A: the title's Zen Dots "A" on a dark violet tile, picked from six options (`options.png`). Its generator is in this folder's git history.
