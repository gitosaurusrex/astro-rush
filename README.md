<p align="center">
  <img src="assets/banner.png" alt="Astro Rush: a chrome title over a striped synthwave sun, the Skiff firing ray beams at the Bastion's force-field gate" width="100%">
</p>

<p align="center">
  <b>Breach the Bastion. Shut down the Warden.</b><br>
  An outrun space game in glorious neon 3D that plays right in your browser.
</p>

<h3 align="center">
  🚀 <a href="https://gitosaurusrex.github.io/astro-rush/">Play Astro Rush now</a> 🚀
</h3>

<p align="center"><sub>No download, no sign-up. Works on laptops and phones. · Version 0.11.0 · <a href="CHANGELOG.md">Changelog</a></sub></p>

---

## 🕹️ Insert coin

Somewhere past the asteroid belt floats **the Bastion**, a walled fortress run by a thinking machine called **the Warden**. Its ray turrets hum. Its force fields crackle. Its Darts circle in the dark.

You have one **Skiff**, four shield points, sixteen units of fuel and a ray gun that only fires straight ahead. Shields never recharge on their own, so every repair cell counts. Good luck, cadet.

**Astro Rush** plays like a board game beamed into a synthwave night: a neon glass deck floating in the void, chrome pieces hovering on holo tethers, and a six-sided die deciding every shot. The twist is **altitude**. Every piece hovers at one of four altitudes, and the altitude you pick decides what you can fly over, what your ray gun can reach, and how easy you are to hit.

<p align="center">
  <img src="assets/cover.png" alt="Astro Rush box cover: the Skiff banking toward the Bastion as a Dart explodes against the sunset" width="420">
</p>

## ✨ Features

- **Four altitudes, one big decision.** Skim the deck to zap turrets and fuel pods, or climb out of reach and leave them shooting at your shadow.
- **Outrun in real 3D.** Built with three.js: a glowing glass deck floating over a fading neon grid under a starry synthwave sky, chrome pieces in magenta and cyan light, holo tethers that show each piece's altitude, and a faint CRT scanline glow.
- **Dice-driven combat.** Every shot, yours or the Bastion's, is one roll of a six-sided die. The roll pops up on the board right where the shot lands, then HIT or MISS drifts up as it fades. The ship's log keeps every roll and what it needed.
- **Salvage from the wreckage.** Destroyed Darts, turrets, ion towers and scanner dishes sometimes leave a canister floating over their square: cyan for a shield, orange for fuel, magenta for a short-lived perk such as Overcharge or a Deflector. Scan it to see what's inside, then decide whether it's worth the detour. Running low makes them likelier, and brings supplies instead of perks.
- **A Navicomputer that explains everything.** Hover any control and it tells you what it does. Hover a square and it plots the flight: fuel cost and hazards like crashes and force fields. Who can shoot you there is yours to work out (the cadet run points it out while you learn).
- **A scanner for every piece.** Click any turret, Dart, fuel pod or the Warden itself and a sweeping scanner beam lights it up. A unit card docks at the bottom-left with a spinning 3D portrait, its bounty, an HP bar, altitude and range, and a hit table showing the roll it needs to hit you at each altitude. Note lines flag bonuses, effects and, in red, any piece that can hit you this turn. Click the portrait to center the camera on it.
- **A lock-on reticle.** In the fire step, a segmented reticle in the ray's colour marks exactly where your shot will land. Click the target or hit Fire.
- **Level 0: the cadet run.** A 20-step guided course puts you in every situation a voyage throws at you: a dogfight, burning fuel down to the last drop and winning it back, threading a force-field gate, flying into an ambush, patching your shields and outranging a turret. A pulsing ring marks the one square each lesson wants you on. Skip it any time.
- **A fresh fortress every voyage.** Gate positions, turret placement and Dart altitudes are reshuffled each game.
- **A victory you can feel.** Switch off the Warden and a winged crest assembles while VICTORY materialises letter by letter and a gold shine sweeps across it. Continue opens a post-mission debrief whose numbers count up: shots, hits, accuracy, best hit streak, enemy shots dodged, closest call, fuel burned and recovered, salvage, favourite altitude and how kind the dice were.
- **A defeat that teaches.** Lose and the Warden rises behind a DEFEAT banner, its tiers lighting up, its eye opening and its beacon pulsing as vault rings ripple out. Retry the level in one click, or open the debrief's death recap: every source of damage, the final blow with its roll and a safer altitude, and how far through the fortress you got.
- **Endless levels.** From the debrief, fly on to Level 2 and beyond: each fortress is freshly laid out with more Darts and turrets, and your score carries over.
- **Two pilots, one console.** Pass-and-play: both pilots fly the same fortress and the higher score wins.
- **A title screen straight off the box.** The game opens on the box art brought to life: the chrome logo, the striped sun and the Skiff blasting a Dart at the Bastion's gate, rendered live from the game's own pieces. Pick Tutorial, Start 1 Player Game or Start 2 Player Game right there; **New game** in the header brings it back.
- **No install, no build step.** One HTML file. Works on laptops and phones.

## 📸 Screenshots

| The title screen |
|---|
| ![The title screen: the chrome Astro Rush logo over a striped synthwave sun, the Skiff firing at the Bastion's gate, and three buttons for Tutorial, Start 1 Player Game and Start 2 Player Game](assets/screenshot-title.png) |

| Scanning an ion tower | Locked on to the Warden |
|---|---|
| ![An ion tower glowing under the scanner beam, its reach shaded red on the board, and the unit card at the bottom-left showing its portrait, bounty, HP bar and hit table](assets/screenshot-scanner.png) | ![The Skiff lined up on the Warden's pyramid with a pink-red targeting reticle on its glowing core tier](assets/screenshot-reticle.png) |

| Plotting a course through Sector A | Level 0: the cadet run |
|---|---|
| ![The Skiff over Sector A with lit squares, a ghost preview and turret range rings](assets/screenshot-sector.png) | ![The cadet run's coach box, the altimeter and the Navicomputer explaining altitude 1](assets/screenshot-cadet.png) |

## 🚀 How to play

Every turn has three steps:

1. **Move.** Pick an altitude on the altimeter (one step up or down), then click a lit square up to 3 rows ahead.
   🟩 clear flight · 🟨 crosses a force field or rams a Dart · 🟥 you'd crash. The cadet run also rings squares a gun can reach; in a real voyage you scan the guns and judge that yourself.
2. **Fire.** Your ray gun shoots straight down your column for 4 rows, at your own altitude only. Roll 3+ at close range, 4+ further out.
3. **The Bastion responds.** Darts close in, turrets and ion towers in range roll to hit, and once you reach the vault the Warden starts lobbing homing rockets.

| Altitude | What it clears | Watch out for |
|---|---|---|
| **3** Ceiling | Every ground piece | Ion towers (4+); force fields cap every wall |
| **2** High | Ion towers, the inner wall | Turrets (6+), ion towers (4+) |
| **1** Low | Turrets, fuel pods, repair cells, scanner dishes | Turrets (5+), ion towers (5+) |
| **0** Deck | Nothing, but it's the only altitude where your ray gun reaches the ground | Turrets (4+) |

Fuel costs 1 per move, +1 to climb and +1 for a 3-row burn. Zap fuel pods from the deck to top up, and repair cells to win back a shield. Wrecks sometimes leave a salvage canister: fly through its square at any altitude within 2 turns to collect it. To win, hit the Warden's core while it glows at your altitude. Then fly on to the next level, with your score carried over. Run out of shields or fuel and the voyage is over.

The full flight manual is under **Rules** in the game.

### ⌨️ Controls

| Action | Mouse / touch | Keyboard |
|---|---|---|
| Plan an altitude | Click the altimeter | `0`–`3`, `↑` `↓` |
| Fly | Click a lit square (tap twice on touch) | |
| Scan a piece | Click it (click again to fly to its square; click its portrait to center on it) | `Esc` to stop scanning |
| Fire | **Fire ray**, or click the lined-up target | `F` |
| End turn | **End turn / Hold fire** | `Space` |
| Look around | Drag the board, wheel to zoom | `C` to re-center |
| Sound and music | ⚙️ Settings button (also on the title screen) | `M` toggles music |

## 🛠️ Run it locally

It's a single static page, so any web server works:

```bash
npx serve .
```

or

```bash
python3 -m http.server 8000
```

Then open the address it prints. Opening `index.html` straight from disk also works in most browsers.

Astro Rush loads three.js (r158) from jsDelivr and its fonts (Zen Dots, Chakra Petch, Barlow) from Google Fonts, so it needs an internet connection the first time.

## 🌐 Deploy it

It's static files with no build step.

- **Vercel:** import the repo, set the framework preset to **Other**, leave the build command empty, and deploy.
- **Render:** create a **Static Site** from the repo, leave the build command empty, and set the publish directory to `.`.
- **GitHub Pages:** Settings → Pages → deploy from the `main` branch, root folder.

## 🎨 The cover art

The box cover and banner are rendered with three.js using the game's own piece models: the Skiff, the Darts, the Warden, walls, turrets and force fields. The chrome lettering, striped sun and neon grid are drawn on top.

To re-render them, serve the repo and open:

- `tools/cover.html?w=1200&h=1600` for the box cover
- `tools/cover.html?w=1600&h=640` for the banner

The finished image appears on the page; right-click it to save.

## 📁 What's inside

```
index.html          the whole game
CHANGELOG.md        what changed in each version
assets/             cover art, banner and screenshots
assets/audio/music/ the five music tracks (see CREDITS.md)
CREDITS.md          music licenses and attributions
tools/cover.html    three.js cover-art generator
design/salvage/     salvage design: the sketch and the drop odds (SALVAGE.md)
design/sun/         on-hold concept drafts and work log for an in-game sun
```

## 🙏 Credits

Inspired by the isometric arcade shooters of the early 1980s, especially Sega's *Zaxxon*. Not affiliated with or endorsed by Sega.

Music by The Cynic Project, Cleyton Kauffman, Marcelo Fernández, Oblidivm and Alexandr Zhelanov, from [OpenGameArt.org](https://opengameart.org/). Full attributions and licenses are in [CREDITS.md](CREDITS.md) and on the title screen's Credits panel. Sound effects are synthesized with [jsfxr](https://github.com/chr15m/jsfxr) (public domain).

Built with [three.js](https://threejs.org/). Fonts: [Zen Dots](https://fonts.google.com/specimen/Zen+Dots), [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch) and [Barlow](https://fonts.google.com/specimen/Barlow) from Google Fonts.

<p align="center"><i>Game over? Never. Insert another coin.</i> 🪙</p>
