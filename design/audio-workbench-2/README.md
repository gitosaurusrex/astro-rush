# Audio Workbench 2.0

The workstation uses three columns on a wide screen. On a phone the bottom bar switches between the same panels. The center transport stays within reach while tuning a long list of parameters.

```
  Astro Rush   /   Audio Workbench 2.0       Level     Projects     Preview game     Export
  ────────────────────────────────────────────────────────────────────────────────────────
  Sounds          │ Selected sound    ☆    Notes      Save take │ Library   Mix   Levels
  Search          │ Play A   Play B   Compare  Stop   Undo Redo │
  All ★ Edited    │ A ───────── waveform ────────────── stats   │ Scene + music
                  │ B ───────── waveform ────────────── stats   │ Stereo peaks
  Categories      │ Time range     Zoom    Loop     Spectrum    │ Cue timing
  Sound list      │ Layers / delay / level / pan               │ Monitor settings
                  │ Effects + synthesis parameters             │ Saved scenes
```

The game owns the sound definitions. Edits stay in this browser until exported. Music and monitoring belong to the scene audition. Game preview loads an isolated instance of the existing game and substitutes sound definitions for that instance only.

## Review images

| View | Previous workbench | Audio Workbench 2.0 |
|---|---|---|
| Desktop, 1500 × 950 | [Original](before-desktop.png) | [Editor](desktop.png) · [Spectrum and layers](analysis.png) · [Scene mixer](mix.png) |
| Phone, 390 × 844 | [Original](before-phone.png) | [Editor](phone.png) · [Scene mixer](phone-mix.png) |

## Trying it out

Serve the repository over HTTP and open `/tools/sfx.html`. Select **Boss destroyed**, drag a range on the amber waveform, then choose **Fit** and **Spectrum**. Drag a layer, compare A and B, and undo. **Trim peaks** lowers every B layer together until a stereo render peaks at or below −1 dBFS. It measures again after each step, because noise layers render a little differently each time and drive isn't linear.

In **Scene mix**, play **The Gatekeeper falls**. Its explosions together peak well over full scale. (**Enter the Gatekeeper's arena** clipped too, at about +3.4 dBFS, until v0.44.2 delayed the force field's sound by 220 ms; it now peaks at about −1 dBFS.) Choose a soundtrack, set **From** to a point in the track, lower the effects level and play again. With a track on, the mix runs for at least 8 seconds and 2 seconds past the last cue, so you hear the music under and after the effects. The peak numbers describe the mix before monitoring. The moving bars reflect the signal after the selected monitor filter and limiter. **Phone speaker** approximates mono playback between 350 Hz and 6 kHz.

**Preview game** opens the game in a fresh frame with the current B sounds. Closing it drops the overrides. Game settings and scores still use normal browser storage. The mixer, timeline and analysis code only load on the workbench page.

**Export** opens on **For Claude**, the text to paste into the project. **Projects** saves the current edits and saved scenes on this browser origin. Takes and favorites are shared across those projects. JSON backup contains edited sounds only. WAV downloads include all B layers and effects at the game bus gain, with linked peak reduction when needed. Music, monitor controls, bypass, mute and solo never enter the WAV files.
