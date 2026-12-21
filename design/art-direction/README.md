# Gatekeeper Run

[![Astro Rush banner with a volley passing the Skiff](../../assets/banner.png)](../../assets/banner.png)

The Skiff from the first sunset study flies toward the viewer while the Gatekeeper fires across the deck. Show three faces of its hexagonal tower, each with a crystal firing a straight ray. The rays spread apart. Only the Skiff's engine trails curve. Keep the worn cardboard edges on the box and leave the final encounter out of both illustrations.

| Box art | Start screen on a phone |
| --- | --- |
| [<img src="../../assets/cover.png" width="345" alt="The worn arcade box">](../../assets/cover.png) | [<img src="splash-phone.jpg" width="213" alt="The box above the tap prompt">](splash-phone.jpg) |

[Desktop start screen](splash-desktop.jpg) · [Box spine](../../assets/box-spine.svg) · [Desktop title](../../assets/screenshot-title.png) · [Portrait title](title-phone.jpg) · [Landscape phone title](title-landscape.jpg)

## Updating the art

- The README uses `assets/cover.png` at 1200 × 1600. The floating box pairs this illustration with `assets/box-spine.svg`. The title menu uses the cover in portrait and the banner in landscape.
- The README, codex home and social preview share `assets/banner.png` at 1600 × 640. Keep their image descriptions in sync.
- The game loads WebP copies with PNG fallbacks. After changing a PNG, regenerate its WebP copy with `magick assets/cover.png -quality 91 -define webp:method=6 assets/cover.webp` or the equivalent command for `banner.png`.
- Run `node tools/tests/cover.js` to check the illustrations, splash, menu and start of play. Set `SHOT=/path/prefix` for phone and desktop captures. Use `--render-title` to export the previous 3D studies to a temporary directory or open `tools/cover.html` for a single layout.

## Earlier studies

[Rear chase box](chase-cover.png) · [Rear chase banner](chase-banner.png)

These studies explored rear views of the Skiff against a Dart and a Ray turret. The approved art uses the Gatekeeper encounter.
