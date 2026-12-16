<p align="center">
  <img src="assets/banner.png" alt="Astro Rush: a chrome title over a striped synthwave sun, the Skiff blasting a Dart over a neon hex deck, the Bastion's hex-column wall with red scanning bands and a force-field gate, and the Overmind's crystal spires and the red eye of its keep behind it" width="100%">
</p>

<p align="center">
  An outrun space game in glorious neon 3D that plays right in your browser.
</p>

<h3 align="center">
  🚀 <a href="https://gitosaurusrex.github.io/astro-rush/">Play Astro Rush now</a> 🚀
</h3>

<p align="center"><sub>No download, no sign-up. Best on a laptop or desktop; phones work too. · <a href="https://gitosaurusrex.github.io/astro-rush/manual/">Codex</a> · <a href="CHANGELOG.md">Changelog</a></sub></p>

---

## 🕹️ Insert coin

Somewhere past the asteroid belt floats **the Bastion**, a walled fortress housing **the Overmind**, the supercomputer coordinating a massive offensive against Earth. Its ray turrets hum. Its force fields crackle. Its Darts circle in the dark. One pilot goes in to shut it down. Good luck, cadet.

**Astro Rush** plays like a board game beamed into a synthwave night: a neon glass deck floating in the void, chrome pieces hovering on holo tethers, and a six-sided die deciding every shot and every turn's thrust. The twist is **altitude**: the height you fly at decides what you can fly over, what your ray gun can reach, and how easy you are to hit.

<p align="center">
  <img src="assets/cover.png" alt="Astro Rush box cover: the Skiff banking toward the Bastion's hex-column wall as a Dart explodes against the sunset, a Pylon on the hex deck below and the Overmind's crystal spires and red-eyed keep behind the force-field gate" width="420">
</p>

## 🚀 How to play

Each turn you roll the thrust die, **move** your Skiff, take **one shot**, and then the Overmind's forces **fire back**. Fight your way through the Bastion's walls and sectors, destroy the **Gatekeeper** halfway in, and knock out the Overmind's crystal spires to win. Run out of shields or fuel and the mission is over.

Open **View → Free look** to pause and orbit the glass deck. Zoom in on the Skiff and tap the camera to save a photo.

Choose **Lite**, **Standard** or **Full** under **Settings → General → Graphics**. Phones start on Standard. Full adds reflections, shadows and finer detail on any device. Lite saves memory. Reload to apply a change, preferably between missions.

The game teaches as you go: hover anything and the navicomputer explains it, and the must-know rules are under **?** in the top bar. Everything else is in the codex.

## 📖 The codex

**[The Astro Rush codex](https://gitosaurusrex.github.io/astro-rush/manual/)** is the pilot's manual, and the one place the rules are written down in full. Its pictures are rendered by the game itself and its numbers are read from it, so it always matches the version you play. It opens from the title screen's footer and from the in-game Rules.

| Chapter | What's in it |
|---|---|
| [Interface](https://gitosaurusrex.github.io/astro-rush/manual/interface.html) | The top bar, the board, the side panel, the scanner, free look and the end screens |
| [The Bastion](https://gitosaurusrex.github.io/astro-rush/manual/board.html) | The hex board and every region, from deep space to the Overmind's armour |
| [Flight and altitude](https://gitosaurusrex.github.io/astro-rush/manual/flight.html) | Altitudes, the thrust die, moving, the Somersault, All Range Mode, fuel and shields |
| [Combat](https://gitosaurusrex.github.io/astro-rush/manual/combat.html) | Your ray gun, the dice, and how the Overmind's forces shoot back |
| [Units](https://gitosaurusrex.github.io/astro-rush/manual/units.html) | Every piece on the board and its hit table |
| [Salvage and perks](https://gitosaurusrex.github.io/astro-rush/manual/salvage.html) | What wrecks drop, and the five perks |
| [Hazards](https://gitosaurusrex.github.io/astro-rush/manual/hazards.html) | Walls, force fields, rams, crossfire and running dry |
| [The Gatekeeper](https://gitosaurusrex.github.io/astro-rush/manual/gatekeeper.html) | The miniboss, its arena and its laser beams |
| [The Overmind](https://gitosaurusrex.github.io/astro-rush/manual/overmind.html) | Its spires, shields, crossfire and homing rockets |
| [Missions and scoring](https://gitosaurusrex.github.io/astro-rush/manual/missions.html) | Winning and losing, the debrief, points, levels and two-pilot games |
| [Controls and settings](https://gitosaurusrex.github.io/astro-rush/manual/controls.html) | Every mouse, touch and keyboard control, and every setting |

## 📸 Screenshots

| Locked on to an open spire | All Range Mode in the approach zone |
|---|---|
| ![The Skiff in All Range Mode, lined up on the Overmind's open centre spire: the spire it would hit is outlined in red and pink, and a red light shaft rises from its top, while honeycomb shields sleeve two other spires](assets/screenshot-outline.png) | ![The Skiff in the approach zone: lit six-way marks on the hexes it can reach, the red hexes of one open spire's warned fan of crossfire, the aim arrows on the edges of the Skiff's hex, and the zone's banded force field standing behind it](assets/screenshot-approach.png) |

| Victory | Defeat |
|---|---|
| ![The gold VICTORY banner with the Skiff climbing nose-up behind it and light rays fanning out, reading Level 1 cleared, the Overmind is offline, with a Continue button over the hex board](assets/screenshot-victory.png) | ![The DEFEAT banner with the Overmind rising behind it: its keep and red eye over the armour, five crystal spires in front with red light shafts strobing out of the live ones, one spire knocked out and dark and two under honeycomb shields, reading The Overmind holds, out of fuel in the approach zone, with Retry Level 1 and Debrief buttons](assets/screenshot-defeat.png) |

## 🛠️ For developers

Want to run it yourself, dig into the code or report a bug? The developer docs are in [`docs/`](docs/README.md): [running and deploying it](docs/development.md), the [debug view and replay files](docs/debugging.md) for bug reports, [how the cover art is made](docs/cover-art.md) and [how the codex is kept in step with the game](docs/codex.md).

The **Play** link above always runs the latest release. Work in progress gets a preview on Vercel first, so every change can be playtested before it goes live; see [Previews and releases](docs/releasing.md).

## 🙏 Credits

**Inspo and vibes** (also in the game's About sheet, under ☰):

- **The genre:** the isometric arcade shooters of the early 1980s, especially Sega's *Zaxxon*.
- **The Overmind** is named for the Overmind of Blizzard's *StarCraft*.
- **The story,** one pilot sent in alone to shut down the supercomputer behind an offensive against Earth, is a nod to id Software's *Quake II*.
- **All Range Mode and the Somersault** come from Nintendo's *Star Fox 64*.
- **The look** of the environment and units mixes the classic *Tron* film with the Vex Network of Bungie's *Destiny*.
- **The boss music:** the music direction for the Gatekeeper and Overmind fights takes its cue from Nintendo's NES classic *Metroid*.

Astro Rush is not affiliated with or endorsed by any of them.

Music by The Cynic Project, Cleyton Kauffman, remaxim, Marcelo Fernández, Oblidivm and Alexandr Zhelanov, from [OpenGameArt.org](https://opengameart.org/). Full attributions and licenses are in [CREDITS.md](CREDITS.md) and on the title screen's Credits panel. Sound effects are synthesized with [jsfxr](https://github.com/chr15m/jsfxr) (public domain).

Built with [three.js](https://threejs.org/). Fonts: [Zen Dots](https://fonts.google.com/specimen/Zen+Dots), [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch) and [Barlow](https://fonts.google.com/specimen/Barlow) from Google Fonts.

## 📜 License

Astro Rush is by [gitosaurusrex](https://github.com/gitosaurusrex), released under the [MIT License](LICENSE). The music, three.js, jsfxr and the fonts keep their own licenses: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

<p align="center"><i>Game over? Never. Insert another coin.</i> 🪙</p>
