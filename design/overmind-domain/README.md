# The Overmind’s domain · Stage 1

Can a pilot see the entire fight on a phone and still tell where the Skiff can fly? These captures use the existing three-spire playtest, seed 10101, in a 390 × 844 touch viewport with Lite graphics.

| Previous approach | Domain |
| --- | --- |
| ![The old diagonal board with the outer spires at the edges](../overmind-playtest/multi-three-lite.png) | ![The three spires and side mirrors in the new view](phone.png) |

[Full on desktop at entry](arrival.jpg) · [Full with three spires](desktop.jpg)

## Playtest

Choose **Start 1 Player Game** for each link. Starting a test replaces the current run.

- [Entry](../../index.html?debug&overmind=entry) starts at E56. Fly one hex forward to E57. The board fades and the grid expands from the Skiff. Tap the board or press Space to skip. Reduce motion bypasses the cut.
- [Three spires](../../index.html?debug&overmind=lab&spires=3&seed=10101) starts on the first warning. Can you see the two edges, find an escape and distinguish a safe move from a threatened one? Try the same turn in Lite on a phone.
- [Last spire](../../index.html?debug&overmind=lab&spires=1&seed=10101) starts with the centre spire lined up. A successful shot brings down the keep and extinguishes the grid. Start training afterwards to check that the normal board returns.

## Scope

The bright 9 × 6 area is the existing approach. The dim grid beyond it, machinery and four sockets are scenery. The light shifts from blue to red as spires fall. Fan selection, mirrors, the shared crossfire roll, rocket, movement costs and scoring all use the previous playtest rules. This stage adds no altitude attack.

The scene reuses a procedural floor and a single mesh for the machinery. Lite simplifies the towers and floor shading. Standard adds moving light along the grid. Full adds light waves and a field of particles. The hidden board skips its reflection pass. The eye flare uses two sprites with a shared material. No new sound slots are required.

Run `node tools/tests/domain.js` from the repo root with `MODE=lite PHONE=1`, `MODE=standard` or `MODE=full`. Set `SHOT=/tmp/domain` to save captures. Browser emulation checks framing and interaction. Measure frame rate and heat on physical devices.

## Concealing the approach

| Previous Free Look, Lite | Shrouded Free Look, Full |
| --- | --- |
| ![Exposed spires before entering](old-free-look.jpg) | ![A glint in violet clouds](shroud-full.jpg) |

| Phone Lite at E56 | After crossing to E57 |
| --- | --- |
| ![Green moves through the mist](shroud-phone.jpg) | ![The five spires revealed](reveal-phone.jpg) |

The keep, including its light, shield effects, shadows and reflection, stays hidden until the blackout. The title scene shares the distant glint. The mist samples a single seeded noise texture at three depths on Lite, five on Standard and seven on Full. Free Look can orbit the volume from behind or enter it without exposing the model. The lab and resumed fights open directly in the domain.

To reproduce, open the entry fixture, choose **View → Free look** and orbit before moving. Return to the Skiff, then fly into a highlighted hex. Try skipping the cinematic, then repeat with Reduce motion. The cadet course should stay clear.
