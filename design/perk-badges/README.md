# Perk badges

![Front, edge and rear views](overview.jpg)

Rows show Overcharge, Targeting Lock, Deflector, Cold Burn and Ghost Signal.
Both sides carry the same raised motif so the symbol stays legible as the
badge turns. The shield sits slightly above geometric center.

Load `assets/perk-badges.js` after Three.js r158. Call `makePerkBadge(id)`
with `overcharge`, `lock`, `deflector`, `coldburn` or `ghost`.
The returned THREE.Group faces +Z and is about two units wide. Rotate
its Y axis in radians. Front and rear share geometry and materials.
No game entry point loads these assets yet.

The codex's perk cards (`manual/salvage.html#perks`, v0.41.6) use the front views as
`manual/img/perk-<id>.png`: the black backdrop keyed out to transparency, cropped
to the badge and scaled to 480 px wide. Re-make them after a new capture with
`python codex-export.py` (Pillow and NumPy).

Run `python capture.py /path/to/three.min.js` with Python Playwright and
Chromium installed. The script reuses the game's initThumb scene in
isolation with a black background and a fixed camera. The PNG views
sample Y rotations of -13, 78 and 210 degrees respectively.
