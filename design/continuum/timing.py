"""One clock for the navicomputer animation and its sound cues."""
FPS = 24
CUT = 27
DURATION = 34
ZIP = 5.5
READY = ZIP + 10/FPS
HEADER = 'FRIENDLY TRANSPONDER DETECTED...'
CALL = 'ALEPH ZERO'
ID = 'XRT-595'
PRINT = 6.5
STEP = .05
REVEAL = 18.5
CLOSE = REVEAL - .5

# Hold the first contact for two seconds. Double the tempo in steps,
# subdividing the one-second pulse down to three frames per return.
FIRST_MATCH = 8.5
INTRO_END = FIRST_MATCH + .75
RETURNS = [FIRST_MATCH]
for start, end, frames in [(10.5, 13.5, 24), (13.5, 15.5, 12), (15.5, 16.5, 6),
                           (16.5, CLOSE, 3)]:
    RETURNS.extend(i/FPS for i in range(round(start*FPS), round(end*FPS), frames))
