# The Skiff's pilot (v0.55.0)

The Skiff has someone in the cockpit: a small figure in a white helmet and a pale flight suit, harness on, both gloves on the controls.

![The cockpit from the front and from behind, and the whole Skiff](close-ups.jpg)

At the game's normal distance the helmet is the part you notice. Left, before; right, now.

![The Skiff on the board before and after](game-before-after.jpg)

- `skiffPilot` in `index.html` builds the tub, seat, panel and figure as one vertex-coloured mesh of about 3,800 triangles. It casts no shadow. Every graphics profile draws it, phones included.
- The canopy glass is see-through on every profile (36% opaque). It was 72%, and solid on Standard and Lite. It stands 4 hundredths of a hex taller, still well under the fins. The hull, wings, fins, engines and markings are unchanged.
- The suit is pale because the blue glass turns an orange one the colour of bare skin.
- The visor is down and there is no name, badge or insignia, so the story is free to say who it is.
- Two players take turns in the same Skiff, so both fly with the same pilot.
- The VICTORY banner's Skiff and the powerless one on the DEFEAT banner (`defeat-units.js`) show the same figure from above.

![The VICTORY and DEFEAT banners](banners.jpg)

See it directly: `?debug&skiff` opens beside the cockpit in free look. Drag to pan, right-drag to orbit, and Reset view flies back to the game, ready to play. Check: `node tools/tests/pilot.js`.
