# DEFEAT banner: the keep holds still (v0.41.3)

`before-after.jpg`: six moments of the finished DEFEAT banner, cropped to the Overmind's keep (the tall middle tower with
the eye). Before (v0.41.2), the keep's face flashed between dim and bright cyan and the eye's glow swelled every 1.6 s
(CSS `dftCore` / `dftPulse`, infinite). After, the keep lights once with the other tiers (`dftTier`) and holds at 22 %;
the eye's glow settles after `dftOrb`. The spires' red light shafts still strobe slowly (`dftStrobe`), as in the game.

Re-check: `node tools/tests/banners.js` (jumps straight to the banners; no gameplay).
