# Desktop dice placement

Design study against `77f7a53`. The two columns show the same forced roll of 5 with the Skiff in column E, default zoom, Lite graphics, and one CSS pixel per output pixel. The top-left corner is the origin for both crops. The millisecond values use the Normal roll speed.

## Softer edge

![Upper-left corner at 1920 × 1080, 1060 ms into the roll](soft-void.png)

Keep the previous placement, projection and caption. Soften the black edge by painting the gradient at 1.28 times the fitted radius. Hold black through 68%, then use opacity stops of 94%, 72%, 40% and 10% at 74%, 80%, 86% and 93% of the gradient, ending fully transparent. This keeps the midpoint of the fade nearly fixed while spreading it over a wider band. The clearance figures below refer to the earlier, sharper edge.

## Revised padding and centering

The first preview enlarged the die without enough black space around it. This revision keeps its scale, expands the diameter of the solid black disk by 37% and extends the soft fade another 14% beyond that disk. The fitted circle now describes the solid area.

![First preview and revision during the tumble](revised-tumble.jpg)

![Revised die before the result text appears](centered.jpg)

![First preview and revision on a hit](revised-result.jpg)

The die rotates around the center of the void throughout the desktop roll. The corner camera uses orthographic projection so opposite corners stay equally far from the center as the die turns. The vertical lift and bounce are gone in this view. Short captions sit below the die. Long ones can span the upper rim without pushing the die away from the center.

The geometry check projected each mesh vertex every 8 ms for every die face at Normal speed and with reduced motion. The projected bounds stayed centered in all 10,868 visible samples. The smallest clearance from a die vertex to the start of the fade was 27.3% of the solid radius for the d6 and 31.9% for the d20.

| Viewport | First solid diameter | Revised solid diameter | Minimum d6 padding |
| --- | ---: | ---: | ---: |
| 1024 × 768 | 76 px | 104 px | 14 px |
| 1280 × 720 | 114 px | 156 px | 21 px |
| 1366 × 768 | 127 px | 174 px | 23 px |
| 1440 × 900 | 137 px | 188 px | 25 px |
| 1536 × 864 | 150 px | 205 px | 27 px |
| 1600 × 900 | 158 px | 216 px | 29 px |
| 1920 × 1080 | 199 px | 273 px | 37 px |
| 2560 × 1440 | 299 px | 410 px | 55 px |
| 3440 × 1440 | 439 px | 601 px | 82 px |
| 3840 × 2160 | 499 px | 683 px | 93 px |

## First preview

![Tumbling die at 710 ms](tumble.jpg)

![Hit at 1450 ms](result.jpg)

### Original sizing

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

## One size per window (merge, v0.41.7)

Codex's version fitted the void to the triangle the camera actually frames, aimed at the Skiff's settled column, so its size changed from roll to roll as the Skiff moved. Measured with the Skiff jumped to each column and the camera snapped to it (`syncRP` + `snapCamera`), radius `R` of the solid disk in CSS pixels:

| Window | A | B | C | D | E | F | G | H | I | main (every column) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1280 × 720 | 148 | 129 | 113 | 96 | 78 | 58 | 52 | 52 | 52 | 90 |
| 1440 × 900 | 187 | 161 | 136 | 115 | 94 | 69 | 52 | 52 | 52 | 90 |
| 1920 × 1080 | 260 | 229 | 199 | 168 | 137 | 111 | 84 | 53 | 52 | 132 |

The user chose one size per window, as in v0.40.1. `vSpot` now frames the middle column (E) with no pan, at the current zoom, so every roll gets the column E size above: 78, 94 and 137 at these windows. Codex's fade, centred die and captions are kept. With the Skiff on the right columns the deck reaches under the void, as it did on main. On main the radius is the rim's transparent edge; here the fade reaches past it to 1.28 R, so a branch void looks bigger than the same R on main. `dievoid.js` checks columns A, E and I give the same spot.

In both pictures the top row is main and the bottom row v0.41.7, with the Skiff in columns A, E and I.

![By column at 1920 × 1080](by-column-1920.jpg)

![By column at 1440 × 900](by-column-1440.jpg)
