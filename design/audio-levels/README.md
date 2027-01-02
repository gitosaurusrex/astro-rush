# Audio levels (v0.53.7)

The owner asked for even volume across all audio. Every track and sound was measured as the game plays it at full volume with `tools/tests/loudness.js`, in LUFS (ITU-R BS.1770). How the levels work is in [docs/sound-effects.md](../../docs/sound-effects.md#loudness).

## Music

The average of each track, and for Victory of its first 8 seconds. Victory is 8 seconds of brass and then a quiet tail. Matched by a 30-second average at first, it still sounded very loud to the owner: the tail hid that the brass was 5 dB over the other tracks. Defeat had the same fault the other way round: its quiet opening hid that it is loud from about 20 seconds on, so it now goes by its whole length.

| Track | Before | After | Change |
|---|---:|---:|---:|
| title | -20.8 | -22.0 | -1.2 |
| level | -32.0 | -22.1 | +9.9 |
| keeper | -22.2 | -22.2 | +0.0 |
| boss | -22.5 | -22.5 | +0.0 |
| victory | -13.6 | -22.2 | -8.6 |
| defeat | -17.5 | -22.1 | -4.6 |

## Sound effects

The loudest 400 ms of each. Noise-based sounds vary by about half a dB from one measurement to the next, so a change under 0.5 dB in this table means the sound is untouched.

| Sound | Before | After | Change |
|---|---:|---:|---:|
| perkExpire | -28.0 | -21.1 | +6.9 |
| mirrorRetract | -23.9 | -20.0 | +3.9 |
| armFlicker | -22.5 | -20.5 | +2.0 |
| mirrorSignal | -21.2 | -19.5 | +1.7 |
| mirrorReflect | -20.7 | -18.0 | +2.7 |
| menuMove | -20.5 | -20.5 | +0.0 |
| enemyFire | -19.7 | -19.7 | +0.0 |
| playerLaser | -19.2 | -19.2 | +0.0 |
| titleSelect | -19.0 | -19.0 | +0.0 |
| menuConfirm | -18.8 | -18.8 | +0.0 |
| scanLock | -18.0 | -18.0 | +0.0 |
| armourHit | -17.6 | -17.5 | +0.1 |
| scanThreat | -17.3 | -17.3 | +0.0 |
| hullHit | -17.1 | -17.1 | +0.0 |
| laserCharge | -16.0 | -16.0 | +0.0 |
| mirrorDeploy | -14.9 | -17.0 | -2.1 |
| bonus | -14.8 | -16.0 | -1.2 |
| perkPickup | -14.1 | -16.0 | -1.9 |
| pulseSweep | -13.7 | -15.0 | -1.3 |
| overmindBrass | -13.6 | -13.6 | +0.0 |
| wallRumble | -13.6 | -13.4 | +0.2 |
| fuelPickup | -13.3 | -16.0 | -2.7 |
| shieldBlock | -13.2 | -16.0 | -2.8 |
| overchargeShot | -12.9 | -16.0 | -3.1 |
| powerBoom | -12.0 | -12.0 | +0.0 |
| skiffExplosion | -11.8 | -12.5 | -0.7 |
| lowFuel | -11.5 | -15.0 | -3.5 |
| laserFire | -11.4 | -14.0 | -2.6 |
| scanSweep | -11.0 | -19.0 | -8.0 |
| shieldPickup | -10.8 | -16.0 | -5.2 |
| homingMissile | -10.7 | -15.5 | -4.8 |
| overmindExplosion | -10.2 | -11.8 | -1.6 |
| spireBlast | -10.1 | -11.9 | -1.8 |
| explosion | -10.0 | -14.2 | -4.2 |
| turnEnd | -9.8 | -16.0 | -6.2 |
| titleStart | -9.1 | -16.0 | -6.9 |

## Combined peaks

The workbench's scenes with die rolls Off, effects alone at full volume, before the change: 10 of 28 went over full scale, by up to 4.3 dB (the Gatekeeper's volley). After it none does; the highest is a homing rocket's strike, at -0.8 dBFS. Lower levels did part of that, and the rest is the 60 ms between a shot and its hit.
