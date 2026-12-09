// Renders the box cover and README banner into assets/ from the game itself (__astroRush.boxArt, the title
// screen's scene with the box lettering): node cover.js (see lib.js for ASTRO_VENDOR)
const {open,ROOT}=require('./lib'),path=require('path'),fs=require('fs');
(async()=>{const {browser,page,errors}=await open({q:'?debug'});
 for(const[w,h,out]of[[1200,1600,'cover.png'],[1600,640,'banner.png']]){
  const data=await page.evaluate(([w,h])=>__astroRush.boxArt(w,h),[w,h]);
  fs.writeFileSync(path.join(ROOT,'assets',out),Buffer.from(data.split(',')[1],'base64'));console.log(out)}
 console.log('errors',errors);await browser.close()})();
