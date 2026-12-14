# Desktop dice placement

Design study against `77f7a53`. The two columns show the same forced roll of 5 with the Skiff in column E, default zoom, Lite graphics, and one CSS pixel per output pixel. The top-left corner is the origin for both crops. The millisecond values use the Normal roll speed.

![Tumbling die at 710 ms](tumble.jpg)

![Hit at 1450 ms](result.jpg)

## Proposed layout

Place the roll between the board key and the gold diagonal. Move the circle's center to the right by 20% of the triangle's inradius, then fit its rim to the diagonal. Use the settled camera target when the roll opens, so changes in the available triangle can affect the next roll without making the current one drift. The space to the left is measured to the transparent outer edge, excluding the impact streaks.

Make the die fill more of the void. Let the outcome and caption grow with the die, shorten the impact streaks enough to leave a margin, and move the caption above the die when the radius falls below 72 CSS pixels. Keep the existing centered treatment for touch devices, phone layouts, free look and cinematic views.

| Viewport | Current left gap | Proposed left gap | Die size change |
| --- | ---: | ---: | ---: |
| 1024 × 768 | 8 px | 20 px | -31% |
| 1280 × 720 | 8 px | 30 px | +3% |
| 1366 × 768 | 9 px | 32 px | +15% |
| 1440 × 900 | 17 px | 35 px | +24% |
| 1536 × 864 | 29 px | 40 px | +35% |
| 1600 × 900 | 30 px | 43 px | +34% |
| 1920 × 1080 | 30 px | 58 px | +23% |
| 2560 × 1440 | 30 px | 77 px | +19% |
| 3440 × 1440 | 30 px | 103 px | +16% |
| 3840 × 2160 | 30 px | 115 px | +16% |

Die size is measured as the change in linear projection scale. In the 1024 × 768 view the original void reached about 84 pixels past the diagonal. The smaller version meets the diagonal. At extreme zoom the board can fill the whole corner, so the minimum legible size can still overlap the board. This study covers default zoom.
