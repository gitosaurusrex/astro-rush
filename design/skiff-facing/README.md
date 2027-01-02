# The Skiff turns to face its target (v0.53.0)

In both boss fights the Skiff swings its nose round to the target you choose, or the one auto-aim takes. Before, it faced up the board whatever its ray pointed at.

![Before, during and after a turn: the Overmind (top) and the Gatekeeper (bottom)](turns.jpg)

- The turn is a critically damped spring (`stepFace` in `index.html`, `FACE_MS`): it starts and ends gently, never overshoots, and lands in about 0.4 s for one hex face (0.2 s on Fast).
- A new target mid-turn carries on from the current angle and speed, the shorter way round.
- A shot fired straight after choosing waits until the nose is within about 11 degrees, roughly a quarter of a second.
- It leans slightly into the turn, and a bank in flight still leans toward the direction of travel, whichever way the Skiff faces.
- Reduce motion turns it at once.
- See it directly: `?debug&near&fight=overmind` and `?debug&near&fight=gatekeeper`.

## It turns before it flies (v0.53.9)

The Skiff kept its nose on the last target while it flew sideways or backwards, which looked odd. Now it turns toward the way it is about to go first.

![Flying two columns to the right after firing to the left: before, the nose stays left; after, it turns right, then flies](fly-before-after.jpg)

- `flyPlan` gives each step a heading, blended with the steps either side (1, 2, 1). A bend is flown as a curve. A sideways move zigzags from hex to hex, so without the blend the nose would swing 60 degrees at each hex; with it the swing is under 20.
- The Skiff lifts off once its nose is within 20 degrees (`FACE_GO`), so the end of the turn runs into the start of the move. That is about 0.25 s for a sideways move and 0.4 s for one straight back, half that on Fast.
- After the move the nose goes to the target the ray is lined up on (`faceAim`). With no target in line, or with the shot already spent, it stays the way it flew, so it never swings back to nothing.
- The bank is now always a roll about the Skiff's own axis, toward the side it turned to.
- Climbs in place don't turn it. In the sectors it only flies forward, so nothing changes there.
- Reduce motion turns at once and adds no wait.
- See it directly: open `?debug&near&fight=overmind` or `?debug&near&fight=gatekeeper` and fly sideways or back.
