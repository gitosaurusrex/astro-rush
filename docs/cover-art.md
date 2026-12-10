# Cover art

The box cover and banner are rendered by the game itself: they are the title screen's 3D scene, built from the same pieces you fly against (the Skiff, Darts, a Pylon, turrets, ion towers, the hex-column walls with their scanning bands, the force-field gate, the Overmind and its shields) on the hex deck, with the chrome lettering and striped sun painted on top. So when a piece changes in the game, a re-render brings the art up to date. The same cover is the lid of the box on the start splash.

To re-render them into `assets/`, run `node tools/tests/cover.js` (see [`tools/tests/README.md`](../tools/tests/README.md)). Or serve the repo and open `tools/cover.html?w=1200&h=1600` for the box cover or `tools/cover.html?w=1600&h=640` for the banner, then right-click the image to save it.

The README screenshots in `assets/` are re-taken with `node tools/tests/shots.js`.
