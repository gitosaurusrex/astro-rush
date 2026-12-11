<p align="center">
  <img src="assets/banner.png" alt="Astro Rush: a chrome title over a striped synthwave sun, the Skiff blasting a Dart over a neon hex deck, the Bastion's hex-column wall with red scanning bands and a force-field gate, and the Overmind's crystal spires and the red eye of its keep behind it" width="100%">
</p>

<p align="center">
  <b>Breach the Bastion. Shut down the Overmind.</b><br>
  An outrun space game in glorious neon 3D that plays right in your browser.
</p>

<h3 align="center">
  🚀 <a href="https://gitosaurusrex.github.io/astro-rush/">Play Astro Rush now</a> 🚀
</h3>

<p align="center"><sub>No download, no sign-up. Best on a laptop or desktop; phones work too. · <a href="https://gitosaurusrex.github.io/astro-rush/manual/">Codex</a> · <a href="CHANGELOG.md">Changelog</a></sub></p>

---

## 🕹️ Insert coin

Somewhere past the asteroid belt floats **the Bastion**, a walled fortress housing **the Overmind**, the supercomputer coordinating a massive offensive against Earth. Its ray turrets hum. Its force fields crackle. Its Darts circle in the dark. One pilot goes in to shut it down.

You have one **Skiff**, four shield points, a full tank of fuel and a ray gun that fires straight ahead, until you reach the Overmind. Shields never recharge on their own, so every repair cell counts. Good luck, cadet.

**Astro Rush** plays like a board game beamed into a synthwave night: a neon glass deck floating in the void, chrome pieces hovering on holo tethers, and a six-sided die deciding every shot and every turn's thrust. The twist is **altitude**. Every piece hovers at one of four altitudes, and the altitude you pick decides what you can fly over, what your ray gun can reach, and how easy you are to hit.

<p align="center">
  <img src="assets/cover.png" alt="Astro Rush box cover: the Skiff banking toward the Bastion's hex-column wall as a Dart explodes against the sunset, a Pylon on the hex deck below and the Overmind's crystal spires and red-eyed keep behind the force-field gate" width="420">
</p>

## 📖 The codex

Everything about the game lives in **[the Astro Rush codex](https://gitosaurusrex.github.io/astro-rush/manual/)**, the pilot's manual: what every part of the screen does, the board region by region, flight and altitude, combat and every enemy's hit table, each unit, salvage and perks, hazards, the Gatekeeper, the Overmind, scoring, controls and settings, with pictures rendered by the game itself. It is also linked from the title screen and from the in-game **Rules**. Its pages are in [`manual/`](manual/) and ship with the game.

## 🚀 How to play

Every turn you roll the **thrust die**, then:

1. **Move.** Spend the thrust: 1 per hex step forward, 1 per altitude level. Pick an altitude on the altimeter, then click a lit hex.
2. **Shoot.** One free shot, before or after you move. Your ray fires 4 hexes straight ahead at your own altitude: 3+ to hit up close, 4+ further out.
3. **The Overmind responds.** Its Darts, ray turrets and ion towers roll to hit you.

Every piece hovers at one of four altitudes. **ALT 0** skims the deck and is the only altitude where your ray reaches ground pieces like turrets and fuel pods; **ALT 3** is out of turret range but capped by force fields. Fuel costs 1 a move, plus 1 for each level you climb. Shields never recharge on their own.

Fly through deep space and the outer wall's gate, fight across Sector A, destroy the **Gatekeeper** to sink the inner wall, cross Sector B and reach the approach zone, where **All Range Mode** lets you fly and fire in all six directions. Knock out the Overmind's five crystal spires to win; run out of shields or fuel and the mission is over. Then fly on to the next level, with your score carried over.

The short rules are under **?** in the game's top bar, and every control is in the codex's [Controls and settings](https://gitosaurusrex.github.io/astro-rush/manual/controls.html).

## 📸 Screenshots

| Locked on to an open spire | All Range Mode in the approach zone |
|---|---|
| ![The Skiff at E32 in All Range Mode, lined up on the Overmind's open centre spire: a red targeting reticle sits on its data crystal and a red light shaft rises from its top, while honeycomb shields sleeve two other spires](assets/screenshot-reticle.png) | ![The Skiff in the approach zone with every direction lit, red crossfire hexes from one of the Overmind's open spires and the ring of six aim arrows around the Skiff, with Q and E on the arrows they turn to](assets/screenshot-approach.png) |

| Victory | Defeat |
|---|---|
| ![The gold VICTORY banner under a winged crest with light rays fanning out, reading Level 1 cleared, the Overmind is offline, with a Continue button over the hex board](assets/screenshot-victory.png) | ![The DEFEAT banner with the Overmind rising behind it: its keep and red eye over the armour, five crystal spires in front with red light shafts strobing out of the live ones, one spire knocked out and dark and two under honeycomb shields, reading The Overmind holds, out of fuel in the approach zone, with Retry Level 1 and Debrief buttons](assets/screenshot-defeat.png) |

More pictures, of every piece and screen, are in [the codex](https://gitosaurusrex.github.io/astro-rush/manual/).

## 🛠️ For developers

Want to run it yourself, dig into the code or report a bug? The developer docs are in [`docs/`](docs/README.md): [running and deploying it](docs/development.md), the [debug view and replay files](docs/debugging.md) for bug reports, [how the cover art is made](docs/cover-art.md) and [how the codex is kept in step with the game](docs/codex.md).

### Where it's hosted

The **Play** link above always runs the latest release, published to GitHub Pages only when a version is released. Work in progress gets its own preview on Vercel first: every pull request, and everything merged so far, can be playtested before it goes live. How previews and releases work is in [Previews and releases](docs/releasing.md).

## 🙏 Credits

Inspired by the isometric arcade shooters of the early 1980s, especially Sega's *Zaxxon*. Deliberate nods: the Overmind's name to the Overmind of Blizzard's *StarCraft*, the lone run to shut down a supercomputer behind an offensive against Earth to id Software's *Quake II*, and All Range Mode to Nintendo's *Star Fox 64*. The look of the environment and units mixes the classic *Tron* film with the Vex Network of Bungie's *Destiny*. Not affiliated with or endorsed by any of them.

Music by The Cynic Project, Cleyton Kauffman, Marcelo Fernández, Oblidivm and Alexandr Zhelanov, from [OpenGameArt.org](https://opengameart.org/). Full attributions and licenses are in [CREDITS.md](CREDITS.md) and on the title screen's Credits panel. Sound effects are synthesized with [jsfxr](https://github.com/chr15m/jsfxr) (public domain).

Built with [three.js](https://threejs.org/). Fonts: [Zen Dots](https://fonts.google.com/specimen/Zen+Dots), [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch) and [Barlow](https://fonts.google.com/specimen/Barlow) from Google Fonts.

<p align="center"><i>Game over? Never. Insert another coin.</i> 🪙</p>
