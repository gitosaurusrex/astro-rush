# Follow-on for the Audio Workbench developer

The game supplies four new jsfxr slots in index.html. All four appear in Settings → Audio → Sound check → Weapons. The workbench reads their values directly. I added provisional notes and an **Edge mirror** scene in tools/sfx-notes.js so they are immediately auditionable. Please finish the usage cards, related sounds and scene variants in the workbench.

| Slot | Trigger | What the player should hear |
|---|---|---|
| `mirrorSignal` | The Overmind has committed to a reflected path. Plays after the rocket launch animation if a rocket was launched. | A short pair of rising notes locates the seam opening in the sequence. |
| `mirrorDeploy` | The crystal rises and the two facets open. The first deployment starts this cue 150 ms after the signal. Later deployments start it after 86 ms. | A soft rising mechanical tone followed by two close crystalline clicks. Keep the lock distinct from the turn chime. |
| `mirrorReflect` | At least one ray reaches a mirror. Starts 100 ms after laserFire at normal speed. A direct hit before the mirror stops that ray. | A bright glass accent over the existing laser sound. Keep it short so the hit die remains clear. |
| `mirrorRetract` | The warning clears after firing or the pilot destroys the source before it fires. | A falling tone and latch. Leave headroom for the explosion on cancellation and for the next shield or rocket cue. |

The charge and fire cues each play once across all firing spires. Signal and deploy play once even with four mirrors. Reflect plays once when any beam reaches a mirror. Retract plays once per group folding together. Destroying one source folds only its mirrors. Surviving fans still charge, fire and reflect. A hit roll may delay retraction. No interval is imposed on the player's decision.

## Requested scenes

1. Update **The Overmind's turn** with a late-phase variant. Use homingMissile at 0 ms, mirrorSignal at 420, mirrorDeploy at 570 and turnEnd at 1170 for the first deployment. Later deployments take 430 ms instead of 750 ms. Account for hit settling and the optional thrust die.
2. Keep **Edge mirror** as the short audition with the pilot's thinking time condensed. Its two parts are the first warning, then laserCharge, laserFire 1000 ms later, mirrorReflect at +1100 and mirrorRetract at +1450 if there is no hit roll.
3. Add **Cancel a reflected fan** with the player's ray, successful die, explosion and simultaneous mirrorRetract. Check peak levels with several noise variations. Also audition the final spire with its larger destruction cue.
4. On Fast, halve the visual waits and double the playback rate of signal, deploy and retract. Reflection retains its pitch like laserFire. Reduce motion opens immediately with deploy 100 ms after the signal at normal speed. The reflection accent then coincides with the laser, and closing has no travel.

Please verify intelligibility on a phone speaker against the boss music, including one-thrust decisions, and check that the three graphics modes present identical audio information.

One unrelated workbench check to investigate during the sweep. The existing randomized Distant thud starter peaked at +0.6 dBFS in one run of sfxbench.js. It is separate from these four slots. Please check its peak over repeated renders.
