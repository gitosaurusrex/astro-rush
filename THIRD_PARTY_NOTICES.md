# Third-party notices

Astro Rush's own code, art, text and sound designs are by [gitosaurusrex](https://github.com/gitosaurusrex) and are licensed under the MIT License in [LICENSE](LICENSE). That includes everything the game draws itself: the models, the cover, the banner, the screenshots, the favicon and the jsfxr sound-effect parameter sets.

The pieces below are not ours. Each keeps its own license, which this file records; the MIT License does not cover them. Anyone reusing Astro Rush must keep these notices and credits with them.

## Music

Six tracks in `assets/audio/music/`, all from [OpenGameArt.org](https://opengameart.org/) and used unmodified. They are credited in the game's Credits panel on the title screen and in [CREDITS.md](CREDITS.md).

| File | Track | Author | License |
|---|---|---|---|
| `title.mp3` | "Hella Bumps" | The Cynic Project / pixelsphere.org ([pixelsphere.org](http://pixelsphere.org)) | [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) |
| `level.mp3` | "Exploration Theme" | Cleyton Kauffman ([SoundCloud](https://soundcloud.com/cleytonkauffman)) | [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) |
| `keeper.mp3` | "Dark Fallout" | remaxim ([OpenGameArt](https://opengameart.org/users/remaxim)) | [CC BY-SA 3.0 Unported](https://creativecommons.org/licenses/by-sa/3.0/) |
| `boss.mp3` | "Rising Tension" | Marcelo Fernández ([marcelofernandezmusic.com](http://www.marcelofernandezmusic.com)) | [CC BY 4.0 International](https://creativecommons.org/licenses/by/4.0/) |
| `victory.mp3` | "Victory Tune" | Oblidivm ([blog](http://oblidivmmusic.blogspot.com.es/)) | [CC BY 3.0 Unported](https://creativecommons.org/licenses/by/3.0/) |
| `defeat.mp3` | "Space" | Alexandr Zhelanov ([SoundCloud](https://soundcloud.com/alexandr-zhelanov)) | [CC BY 3.0 Unported](https://creativecommons.org/licenses/by/3.0/) |

Sources: [Hella Bumps](https://opengameart.org/content/hella-bumps-menu-music), [Exploration Theme](https://opengameart.org/content/exploration-theme), [Dark Fallout](https://opengameart.org/content/dark-fallout), [Rising Tension](https://opengameart.org/content/rising-tension), [Victory Tune](https://opengameart.org/content/space-shooter-music), [Space](https://opengameart.org/content/space-1).

The CC BY and CC BY-SA licenses require the credit above (title, author, source and license link) wherever the track is shared, and a note if the track is changed. "Dark Fallout" is CC BY-SA 3.0: the track itself, and any changed version of it, stays under that license. It is included here as a separate, unmodified file.

## Sound effects

One recorded sound, `assets/audio/sfx/overmind-braaam.mp3`, plays in the Overmind's reveal. It is "Deep Braaam" from Film Crux's [Free Braaams](https://www.filmcrux.com/free-braaams), offered there as "FREE for commercial or non-commercial use, and royalty-free". It remains the property of Film Crux and is not covered by the MIT License. Changes: the silent end trimmed, inaudible content below 18 Hz filtered out, converted from WAV to MP3. To use the sound in your own work, get it from Film Crux.

## Libraries

The game loads these from the [jsDelivr](https://www.jsdelivr.com/) CDN at run time; the repository does not contain copies of them. The sound workbench (`tools/sfx.html`) loads jsfxr the same way.

### three.js 0.158.0

<https://threejs.org/>, loaded from `https://cdn.jsdelivr.net/npm/three@0.158.0/build/three.min.js`.

```
The MIT License

Copyright © 2010-2023 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

### jsfxr 1.4.1

<https://github.com/chr15m/jsfxr>, loaded from `https://cdn.jsdelivr.net/npm/jsfxr@1.4.1/` (`sfxr.js` and `riffwave.js`). jsfxr is released into the public domain under the Unlicense:

```
This is free and unencumbered software released into the public
domain.

Anyone is free to copy, modify, publish, use, compile, sell, or
distribute this software, either in source code form or as a compiled
binary, for any purpose, commercial or non-commercial, and by any
means.

In jurisdictions that recognize copyright laws, the author or authors
of this software dedicate any and all copyright interest in the
software to the public domain. We make this dedication for the benefit
of the public at large and to the detriment of our heirs and
successors. We intend this dedication to be an overt act of
relinquishment in perpetuity of all present and future rights to this
software under copyright law.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS BE LIABLE FOR ANY CLAIM, DAMAGES OR
OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE,
ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.

For more information, please refer to <http://unlicense.org/>
```

`riffwave.js` (RIFFWAVE.js v0.03, by Pedro Ladaria) is marked "Public Domain" in its own header.

## Fonts

The game loads Zen Dots, Chakra Petch and Barlow from [Google Fonts](https://fonts.google.com/). The [developer bible](design/developer-bible/fonts/) bundles the font files and their licenses for offline builds. All three families use the SIL Open Font License, Version 1.1.

- **Zen Dots** by Yoshimichi Ohira. Copyright 2021 The Dots Project Authors (https://github.com/googlefonts/zen-dots).
- **Chakra Petch** by Cadson Demak. Copyright 2018 The Chakra Petch Project Authors (https://github.com/m4rc1e/Chakra-Petch.git).
- **Barlow** by Jeremy Tribby. Copyright 2017 The Barlow Project Authors (https://github.com/jpt/barlow).

```
This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
```

## Names

The nods listed in [CREDITS.md](CREDITS.md) (StarCraft, Quake II, Star Fox 64, Tron, Destiny, Metroid) name other companies' games and films. Those names and marks belong to their owners; Astro Rush uses none of their code, art, music or sound, and is not affiliated with or endorsed by any of them.
