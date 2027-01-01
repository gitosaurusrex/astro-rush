// Renders the PNG sizes from make-svg.py's SVGs in Chromium, then
// `convert f16.png f32.png favicon.ico` (ImageMagick) packs the ICO.
// Usage: node render.js  (run in this folder after make-svg.py)
const {chromium} = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch();
  for (const [src, z, out] of [['icon', 16, 'f16'], ['icon', 32, 'f32'], ['touch', 180, 'apple-touch-icon'],
    ['app', 192, 'icon-192'], ['app', 512, 'icon-512'], ['mask', 192, 'icon-maskable-192'], ['mask', 512, 'icon-maskable-512']]) {
    const p = await b.newPage({viewport: {width: z, height: z}, deviceScaleFactor: 1});
    const d = 'data:image/svg+xml;base64,' + fs.readFileSync(`${src}.svg`).toString('base64');
    await p.setContent(`<body style="margin:0;background:transparent"><img src="${d}" width=${z} height=${z} style="display:block">`);
    await p.waitForTimeout(200); await p.screenshot({path: `${out}.png`, omitBackground: true}); await p.close();
  }
  await b.close();
})();
