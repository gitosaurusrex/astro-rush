# Gatekeeper Run

[![Astro Rush banner with a volley passing the Skiff](../../assets/banner.png)](../../assets/banner.png)

The Skiff from the first sunset study flies toward the viewer while the Gatekeeper fires across the deck. Scuffed cardboard edges belong to the box. The wide header keeps its edges clean. Leave the final encounter out of both.

| Box art | Start screen on a phone |
| --- | --- |
| [<img src="../../assets/cover.png" width="345" alt="The worn arcade box">](../../assets/cover.png) | [<img src="splash-phone.jpg" width="213" alt="The box above the tap prompt">](splash-phone.jpg) |

[Desktop start screen](splash-desktop.jpg)

## Updating the art

- The README uses `assets/cover.png` at 1200 × 1600. The game loads a smaller WebP copy with the PNG as fallback. Regenerate it after any cover change with `magick assets/cover.png -quality 91 -define webp:method=6 assets/cover.webp`.
- The README, codex home and social preview share `assets/banner.png` at 1600 × 640. Keep their image descriptions in sync.
- Run `node tools/tests/cover.js` to check the illustrations and splash. Set `SHOT=/path/prefix` for phone and desktop captures. The live 3D title screen is independent. Use `--render-title` to export its two layouts to a temporary directory or open `tools/cover.html` for a single layout.

## Earlier studies

[Rear chase box](chase-cover.png) · [Rear chase banner](chase-banner.png)

These studies explored rear views of the Skiff against a Dart and a Ray turret. The approved art uses the Gatekeeper encounter.
