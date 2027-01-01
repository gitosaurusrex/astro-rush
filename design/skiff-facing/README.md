# The Skiff turns to face its target (v0.53.0)

In both boss fights the Skiff swings its nose round to the target you choose, or the one auto-aim takes. Before, it faced up the board whatever its ray pointed at.

![Before, during and after a turn: the Overmind (top) and the Gatekeeper (bottom)](turns.jpg)

- The turn is a critically damped spring (`stepFace` in `index.html`, `FACE_MS`): it starts and ends gently, never overshoots, and lands in about 0.4 s for one hex face (0.2 s on Fast).
- A new target mid-turn carries on from the current angle and speed, the shorter way round.
- A shot fired straight after choosing waits until the nose is within about 11 degrees, roughly a quarter of a second.
- It leans slightly into the turn, and a bank in flight still leans toward the direction of travel, whichever way the Skiff faces.
- Reduce motion turns it at once.
- See it directly: `?debug&near&fight=overmind` and `?debug&near&fight=gatekeeper`.
