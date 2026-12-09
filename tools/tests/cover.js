// Renders the box cover and README banner from tools/cover.html into assets/: node cover.js (see lib.js for ASTRO_VENDOR)
const {chromium}=require('playwright'),path=require('path');const ROOT=path.resolve(__dirname,'..','..');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
 for(const[w,h,out]of[[1200,1600,'cover.png'],[1600,640,'banner.png']]){
  const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  if(process.env.ASTRO_VENDOR)await p.route('**/three.min.js',r=>r.fulfill({path:path.join(process.env.ASTRO_VENDOR,'three-0.158.0/package/build/three.min.js')}));
  await p.goto('file://'+path.join(ROOT,'tools','cover.html')+'?w='+w+'&h='+h);
  await p.waitForFunction(()=>window.__done,null,{timeout:120000});
  const data=await p.evaluate(()=>document.getElementById('out').toDataURL('image/png'));
  require('fs').writeFileSync(path.join(ROOT,'assets',out),Buffer.from(data.split(',')[1],'base64'));console.log(out,errs)}
 await b.close()})();
