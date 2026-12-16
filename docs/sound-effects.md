# Sound effects and the sound workbench

Astro Rush's sound effects are [jsfxr](https://github.com/chr15m/jsfxr) 1.4.1 parameter sets, synthesized in the browser. They live in the `SFX` object in `index.html`, one entry per sound. An entry is either one jsfxr parameter object or a list of layers, `[[delayMs, params], ...]`, played together (`sfxPlay` handles both). The game plays them with `sfx('name', delayMs)`.

Since v0.34.0 any parameter object can also carry an `fx` object of post effects from [`sfx-fx.js`](../sfx-fx.js), for example `"fx":{"reverb":{"room":0.6,"damp":0.5,"mix":0.3}}`. The game renders the jsfxr sound, runs it through the effects once in `sfxBuf`, and caches the result, so effects cost nothing per play. They run in a fixed order: reverse, drive, bitcrush, tremolo, echo, reverb, fade. Two more, `vary` and `pan`, act as the sound plays (`SFXFX.route` in `sfxPlay`): the game rolls one random number per play, shared by every layer of the sound, so its layers stay in tune.

| Effect | Params | What it does |
|---|---|---|
| `reverse` | none | Plays the sound backwards: a sucking, charging-up swell |
| `drive` | `amount` | Overdrive (tanh), with the peak level kept the same |
| `crush` | `bits`, `rate` | Bitcrusher: fewer bits and sample-and-hold downsampling |
| `tremolo` | `rate` (Hz), `depth` | Volume flutter |
| `echo` | `time` (ms), `fb`, `damp`, `mix`, `shift` | Repeats, each one quieter and darker; `shift` pitches every repeat that many semitones from the last, so the echo climbs or falls |
| `reverb` | `room`, `damp`, `mix` | Freeverb (public domain): eight comb filters into four allpasses, mono, tail capped at 4 s |
| `fade` | `at` (ms), `len` (ms) | Fades out from `at` over `len` and cuts the rest: trims long tails |
| `vary` | `semi` | Pitch variety: each play picks a playback rate up to `semi` semitones up or down, so a sound heard all the time doesn't tire the ear |
| `pan` | `pan` (−1 to 1) | Places the sound left or right (a StereoPannerNode) |

## The workbench

[`tools/sfx.html`](../tools/sfx.html), **Audio Workbench 2.0**, audits and edits every sound. On a wide screen it has three columns: the sound list on the left, the selected sound's editor in the middle, and the **Library**, **Scene mix** and **Levels** tabs on the right. On a phone, a bar along the bottom switches between Browse, Edit and Mix. Its code is split across [`tools/sfx-audio.js`](../tools/sfx-audio.js) (offline stereo rendering, WAV and ZIP files, Trim peaks, the spectrum), [`tools/sfx-mixer.js`](../tools/sfx-mixer.js) (the scene mixer) and [`tools/sfx-studio.js`](../tools/sfx-studio.js) with [`sfx-studio.css`](../tools/sfx-studio.css) (favorites, takes, projects, the waveform and layer timeline, the phone layout and Preview game). None of it loads in the game. Open it from a deployed copy of the game (a Vercel preview, or Pages at `/tools/sfx.html`) or from any local web server in the repo, such as `npx serve`. It reads the `SFX` object live from `../index.html`, so it always shows what the game plays. Opened straight from disk, the browser won't let it read `index.html`: use its **Load index.html** button instead.

What it does:

- **Every sound, grouped** as in Settings > Audio > Sound check (Weapons, Hits and explosions, Pickups, Scanner, Alerts, Menus), with a search and **All**, **★ Favorites** and **Edited** filters. The ☆ beside a sound's name makes it a favorite.
- **Where each sound plays**: a summary, the exact situations that trigger it (with any delay), the sounds heard with it, how often a player hears it, and a design tip. These notes are in [`tools/sfx-notes.js`](../tools/sfx-notes.js). Under them, **In the code** lists every `sfx()` call that names the sound, read live from `index.html`, with the function it sits in.
- **A and B**: A is the game's sound, B your edit. Play either, or A then B, and compare their waveforms, length, loudness and peak.
- **Waveforms**: click A or B to play from that point, or drag across one to pick a range; **Loop** repeats the range and **Fit** clears it. Zoom in and scroll along a long sound. **Spectrum** shows the live frequencies as it plays and a spectrogram of the B waveform in view.
- **Every jsfxr parameter** as a slider with a number box, its unit (Hz, seconds, dB) and a tooltip, grouped as Wave, Envelope, Pitch, Vibrato, Pitch jump, Square duty, Retrigger, Flanger, Low-pass, High-pass and Output. A blue tick marks A's value and ↺ puts one slider back. Lock a slider to keep **Mutate** (subtle, medium or wild) and **Randomize** off it. **Pitch** steps by a semitone or an octave, **Length** stretches the envelope, **Volume** steps in decibels, **= A** and **= group** match loudness.
- **One-click effects**: **Add effect** puts reverb, echo (Rising and Falling presets climb or fall in pitch), drive, bitcrush, tremolo, reverse, fade out, pitch variety or pan on a sound with a preset (Hall, Slapback, Crunch, 8-bit, Pulse, Medium, Subtle, Slight right), then opens its own card with presets and sliders; **Bypass** hears it without the effect for a moment. **Quick shapes** set a few jsfxr sliders in one click (warble, wobble, stutter, chime, octave drop, pitch drop or rise, punch, swell, muffle, radio, jet, lo-fi rate); a second click puts them back.
- **Layers**: each layer has its own waveform on a timeline. Drag one to change its start delay, and set its volume and pan beside it. Edit each layer's parameters, mute (**M**) or solo (**S**) layers while listening (only for listening: neither is saved), and add or remove layers.
- **Library** ([`tools/sfx-library.js`](../tools/sfx-library.js)): 57 hand-built starters (five of them use effects) for a space shooter in seven groups (weapons, impacts and explosions, shields and force fields, pickups and power, scanner and alerts, interface, engines and machinery), jsfxr's own 11 random generators (as on sfxr.me), and the game's own sounds. **Use** puts one in B, keeping the slot's volume if you like.
- **Scene mix**: 23 scenes play sounds the way the game strings them together, at its timing (since v0.36.0 a die roll plays in a void of about 2 s), with your edits or the game's, at Normal or Fast game speed and any Die rolls setting (Off, Fast, Normal, Slow), as in Settings › General. Shoot a fuel pod, an enemy turn, the scanner chirp, the Skiff destroyed, the Gatekeeper's whole kill scene, and more. Since v0.41.2 (enemy hits) and v0.41.4 (your own), a turn that ends on a hit holds the thrust roll and its Turn end chime until that explosion and its sound have finished, plus half a beat (250 ms at Normal die rolls, 125 at Fast, 375 at Slow); no scene goes from a hit straight to the turn end, so none needed new timing. The scene mixer around them:
  - **Music**: pick one of the game's tracks and set **From** to start it that many seconds in. With a track on, the mix runs for at least 8 s and on until 2 s after the last cue, so you hear the music under the effects and after them.
  - **Effects** and **Music** levels, and **Repeat**.
  - **Meters and peak**: the waveform of the whole mix, left and right meters, and the combined peak in dBFS, which warns when the mix goes over full scale. The peak is measured before monitoring.
  - **Monitoring**: **Stereo**, **Mono** or **Phone speaker** (mono, roughly 350 Hz to 6 kHz, like a small speaker), and a **Limiter**. Monitoring and the limiter change only what you hear, not the peak reading, and the game has no limiter.
  - **Arrange cues**: change each cue's start in ms (an edited start stays at that time at every speed), mute or solo a cue for the moment, and add the selected sound as a new cue. **＋ New** starts a scene from scratch, and **Save copy** keeps a scene of your own in this browser (marked ★ in the list).
- **Levels**: every sound's level (the loudest 50 ms, through the game's sound bus at full volume) against its group's middle, flagging sounds that peak over full scale.
- **Trim peaks** renders B in full stereo and lowers all its layers together until it peaks at about −1 dBFS. It measures again after each step (up to four times), because noise layers come out a little different on every render and drive isn't linear.
- **Undo and redo** per sound; edits are kept in the browser's localStorage until you reset them. Download B as a stereo `.wav` (all layers and effects, at the game's bus level), copy one sound, or open it on sfxr.me.
- **Takes and projects**: **＋ Save take** keeps a version of one sound to come back to (**My takes**), and **Projects** saves the whole set of edits and your saved scenes under a name. Takes, projects, favorites and scenes are kept in this browser only (localStorage `astroRush.studio.v2`; the edits themselves stay in `astroRush.sfxbench.v1`, as before). Export to move them anywhere else.
- **Preview game** opens a fresh copy of the game in a frame, playing your B sounds. The swap lasts only until you close the frame: nothing is written to `index.html`. Game settings and scores in the preview use the game's normal storage.
- **Export** opens on *For Claude* (the changed sounds as `SFX` lines and a plain list of what changed, to paste into a request). The other tabs are *Changes* (the changed `SFX` entries with a change log, for a developer or coding agent), *Whole SFX block* (the full `const SFX={...};` with the changes swapped in and its comments kept) and *Backup* (a `.json` of the edited sounds). **Download all WAVs (.zip)** saves every sound's B as a stereo WAV, 44.1 kHz and 16-bit, turned down only if it would clip. **Import** takes any of the text exports back, or an sfxr.me link.

The workbench warns when a sound in the game has no notes, when the notes name a sound that's gone, when a sound is never played by an `sfx()` call, and when the game's version of a sound changed after you edited it.

## Adding or changing a sound

1. Add or change the entry in `SFX` in `index.html`, and its `sfx('name')` calls.
2. Add the sound to `SC_SFX` (the Settings sound check) with its game-meaning name.
3. Add its notes to `tools/sfx-notes.js` under the same group and name: when it plays, each trigger, what it's heard with. Add or update any scene in that file that it belongs to. In a feature pull request, a placeholder entry (`name`, `group`, `often` and a one-line `when`) is enough to keep the check passing; report the full notes and scenes under Follow-on changes and the [docs sweep](pipeline.md#the-docs-sweep) writes them.
4. **Keep it under full scale.** The game's sound bus has no limiter, so anything over 0 dBFS crackles. A sound's worst peak through the bus at full volume should be about −1 dBFS or lower. Noise-based sounds come out different on every play, so measure them over many plays, not one; **Trim peaks** in the workbench does this for you. Sounds the game starts together add up, so their sum must stay under 0 dBFS too. If two clash, start one after the other has ended, as `raiseEdge` does with `EDGE_SFX_LAG` (since v0.44.2 the arena's force field sounds 220 ms after the ALL RANGE MODE chime). Check a combination in the workbench's **Scene mix**, or headlessly with `node tools/tests/entrymix.js` (the zone entries) and `node tools/tests/sfxstudio.js` (which keeps "The Gatekeeper falls" under full scale).
5. Run `node tools/tests/sfxbench.js`: it fails if a sound has no notes, a note names a sound that's gone, a sound is never played, or an `sfx()` call names a sound that doesn't exist. Run `node tools/tests/sfxstudio.js` too if you changed the workbench or a scene.

## jsfxr notes

- The game plays jsfxr's floating-point samples (`sfxr.toWebAudio`), so a sound's bit depth (`sample_size`) changes nothing in the game. Its sample rate does.
- Noise-based sounds come out a little different on every render. The game renders each sound once per session and reuses it.
- Volume is `sound_vol`; jsfxr's gain is `exp(sound_vol) - 1`, so the workbench's dB steps work on that gain. The game then sends every sound through one gain of `0.8 × the sound effects volume`.
- sfxr.me links (base58) leave out the volume and any effects.
