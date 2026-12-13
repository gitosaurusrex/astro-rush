// Renders the PNG sizes from icon.svg / touch.svg in Chromium, then
// `convert f16.png f32.png favicon.ico` (ImageMagick) packs the ICO.
// Usage: node render.js  (run in this folder after make-svg.py)
const {chromium} = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch();
  for (const [src, z, out] of [['icon', 16, 'f16'], ['icon', 32, 'f32'], ['touch', 180, 'apple-touch-icon']]) {
    const p = await b.newPage({viewport: {width: z, height: z}, deviceScaleFactor: 1});
    const d = 'data:image/svg+xml;base64,' + fs.readFileSync(`${src}.svg`).toString('base64');
    await p.setContent(`<body style="margin:0;background:transparent"><img src="${d}" width=${z} height=${z} style="display:block">`);
    await p.waitForTimeout(200); await p.screenshot({path: `${out}.png`, omitBackground: true}); await p.close();
  }
  await b.close();
})();
