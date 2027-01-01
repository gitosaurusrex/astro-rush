<p align="center">
  <img src="assets/banner.png" alt="Astro Rush in chrome lettering above a shower of sparks as the Skiff dodges the lasers of the three-legged Gatekeeper over a blue hex grid" width="100%">
</p>

<p align="center">
  An outrun space game in glorious neon 3D that plays right in your browser.
</p>

<h3 align="center">
  🚀 <a href="https://astro-rush.vercel.app/">Play Astro Rush now</a> 🚀
</h3>

<p align="center"><sub>No download, no sign-up. Best on a laptop or desktop; phones work too. · <a href="https://astro-rush.vercel.app/manual/">Codex</a> · <a href="CHANGELOG.md">Changelog</a></sub></p>

---

## 🕹️ Insert coin

Somewhere past the asteroid belt floats **the Bastion**, a walled fortress housing **the Overmind**, the supercomputer coordinating a massive offensive against Earth. Its ray turrets hum. Its force fields crackle. Its Darts circle in the dark. One pilot goes in to shut it down. Good luck, cadet.

**Astro Rush** plays like a board game beamed into a synthwave night: a neon glass deck floating in the void, chrome pieces hovering on holo tethers, and a six-sided die deciding every shot and every turn's thrust, until you reach a boss, where nothing misses. The twist is **altitude**: the height you fly at decides what you can fly over, what your ray gun can reach, and how easy you are to hit.

<p align="center">
  <img src="assets/cover.png" alt="Worn Astro Rush box with the red and white Skiff banking away from the three-legged Gatekeeper’s laser fire" width="420">
</p>

## 🚀 How to play

Each turn you roll the thrust die, **move** your Skiff, take **one shot**, and then the Overmind's forces **fire back**. Against the two bosses the dice stay away: you get a steady 3 thrust a turn, every shot hits, and the board shows how the boss will answer each hex you could stop on. Fight your way through the Bastion's walls and sectors, destroy the **Gatekeeper** halfway in, and knock out the Overmind's crystal spires to win. Run out of shields or fuel and the mission is over.

The Gatekeeper fights with its feet. Red hexes mark where it will stomp next, and every one erupts into plasma flares that burn across your way for two turns. Get off the red, fly over the flares, knock out the Pylon that shields it and shoot its three red crystals, each from its own side.

The Overmind saves its worst for last. Every spire you knock out makes the rest fight harder: more of them fire, their beams start to bounce off mirrors, and the last one hunts you by altitude. How it all works is in [its codex chapter](https://astro-rush.vercel.app/manual/overmind.html).

Open **View → Free look** (on a phone, **View** is in the **☰** menu) to pause and orbit the glass deck. Zoom in on the Skiff and tap the camera to save a photo.

Choose **Lite**, **Standard** or **Full** under **Settings → General → Graphics**. Phones start on Standard. Full adds reflections, shadows and finer detail on any device. Lite saves memory. The game asks before it switches, because **Apply and reload** ends your current run; **Cancel** keeps you flying.

On a phone, you can install the game from the browser's menu: **Install app** or **Add to Home screen**. It gets its own icon and opens without the address bar. It still needs an internet connection.

The game teaches as you go: hover anything and the navicomputer explains it, and the must-know rules are under **?** in the top bar. Everything else is in the codex.

## 📖 The codex

**[The Astro Rush codex](https://astro-rush.vercel.app/manual/)** is the pilot's manual, and the one place the rules are written down in full. Its screenshots are rendered by the game itself and its numbers are read from it, and it is brought up to date with every release. It opens from the title screen's footer and from the in-game Rules.

| Chapter | What's in it |
|---|---|
| [Interface](https://astro-rush.vercel.app/manual/interface.html) | The top bar, the board, the side panel, the scanner, free look and the end screens |
| [The Bastion](https://astro-rush.vercel.app/manual/board.html) | The hex board and every region, from deep space to the Overmind's armour |
| [Flight and altitude](https://astro-rush.vercel.app/manual/flight.html) | Altitudes, the thrust die, moving, the Somersault, All Range Mode, fuel and shields |
| [Combat](https://astro-rush.vercel.app/manual/combat.html) | Your ray gun, the dice, and how the Overmind's forces shoot back |
| [Units](https://astro-rush.vercel.app/manual/units.html) | Every piece on the board and its hit table |
| [Salvage and perks](https://astro-rush.vercel.app/manual/salvage.html) | What wrecks drop, and the five perks |
| [Hazards](https://astro-rush.vercel.app/manual/hazards.html) | Walls, force fields, rams, crossfire, plasma flares, the altitude pulse and running dry |
| [The Gatekeeper](https://astro-rush.vercel.app/manual/gatekeeper.html) | The miniboss, its arena, how it walks, its stomp and its three crystals |
| [The Overmind](https://astro-rush.vercel.app/manual/overmind.html) | Its arena, spires, shields, crossfire, mirrors, rockets and the last spire's pulse |
| [Missions and scoring](https://astro-rush.vercel.app/manual/missions.html) | Winning and losing, the debrief, points, levels and two-pilot games |
| [Controls and settings](https://astro-rush.vercel.app/manual/controls.html) | Every mouse, touch and keyboard control, and every setting |

## 📸 Screenshots

| Choosing a target | Navigating Sector A |
|---|---|
| ![The Skiff lined up with a ray turret](assets/screenshot-action.png) | ![The Skiff navigating between fuel drums and turrets](assets/screenshot-sector.png) |

| The Gatekeeper’s stomp | The Gatekeeper in Free Look |
|---|---|
| ![Amber plasma flares burn where the Gatekeeper has stomped, red hexes mark its next lines around the Skiff, and a gold ring shows where it will walk](assets/screenshot-gatekeeper-arena.png) | ![The Skiff faces the Gatekeeper, a three-legged walking gun with glowing red crystals, in front of the wall](assets/screenshot-gatekeeper-rail.png) |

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

Music by The Cynic Project, Cleyton Kauffman, remaxim, Marcelo Fernández, Oblidivm and Alexandr Zhelanov, from [OpenGameArt.org](https://opengameart.org/). Full attributions and licenses are in [CREDITS.md](CREDITS.md) and on the title screen's Credits panel. Sound effects are synthesized with [jsfxr](https://github.com/chr15m/jsfxr) (public domain), except the brass in the Overmind's reveal: "Deep Braaam" by [Film Crux](https://www.filmcrux.com/free-braaams).

Built with [three.js](https://threejs.org/). Fonts: [Zen Dots](https://fonts.google.com/specimen/Zen+Dots), [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch) and [Barlow](https://fonts.google.com/specimen/Barlow) from Google Fonts.

## 📜 License

Astro Rush is by [gitosaurusrex](https://github.com/gitosaurusrex), released under the [MIT License](LICENSE). The music, the Film Crux recording, three.js, jsfxr and the fonts keep their own licenses: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

<p align="center"><i>Game over? Never. Insert another coin.</i> 🪙</p>
