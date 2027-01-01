# The DEFEAT drawings (v0.52.0)

The Overmind's DEFEAT screen was an illustration; every other enemy showed a small render of its model. The owner asked for all of them in the Overmind's style, larger, starting a little below the word and just as tall.

![Before and after](before-after.jpg)
![Beside the Overmind's](with-the-overmind.jpg)
![On a phone](phone.jpg)
![On a phone held sideways](phone-sideways.jpg)

- `defeat-units.js` draws the Gatekeeper, the ray turret, the ion tower, the Dart and the powerless Skiff as SVG. `showDefeat` puts the right one in `#dftUnit`. The Overmind's fortress stays in `index.html`, because its spires and shields follow the fight.
- Same rules as the fortress: a flat front view (the Dart is pitched), one 3.4 outline over black, 1.2 seams, falling streaks, red crystals. Each piece keeps its own colour for the outline. The Gatekeeper's is the Overmind's cyan.
- Third pass, the owner's picks: the ray turret points its barrel straight out, as first drawn. The Dart comes straight at you with its nose pitched 33 degrees down; its outlines are `buildDart`'s own, projected at that angle. (First it was drawn from above; a three-quarter Dart and a turret turned aside were tried in between, in commit 2f1a088.)
- Same box (400 x 260). Tops are at about y 28 and feet at about y 252, a little below the word. The word covers everything under y 195, so what identifies a piece sits above that.
- Same build-up, through the same classes. Only the red shafts loop, and they hold still with Reduce motion.
- A homing rocket still shows the Overmind, which fires it. A force field and an empty tank show the Skiff.
- Under 600 px of height the drawing and the word shrink so the buttons stay on screen. This also fixes the Overmind's screen on a phone held sideways.

Open one directly: `?debug&defeat=gatekeeper`, or `turret`, `tower`, `dart`, `overmind`, `rocket`, `field`, `fuel`. Add `&cp` for the Continue card.

Check: `node tools/tests/defeat.js` (`PHONE=1` for a phone) and `node tools/tests/banners.js`.
