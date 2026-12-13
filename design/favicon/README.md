# Favicon (v0.30.1)

The Chrome A: the title's Zen Dots "A" with the logo's chrome-over-sunset fill and magenta rim, leaning like the logo, on a dark violet tile. It was picked from six options (`options.png`).

Shipped files, in the repo root:

| File | Used by |
|---|---|
| `icon.svg` | Modern browsers' tabs and bookmarks |
| `favicon.ico` (16 + 32 px) | Older browsers, RSS readers, anything that asks for `/favicon.ico` |
| `apple-touch-icon.png` (180 px, square, no transparency) | iPhone and iPad home screens |

The game and every codex page link all three with relative paths, so they also work under the GitHub Pages `/astro-rush/` path.

To rebuild: `python3 make-svg.py ZenDots-Regular.ttf`, `node render.js`, `convert f16.png f32.png favicon.ico`, then copy `icon.svg`, `favicon.ico` and `apple-touch-icon.png` to the repo root.
