// The installed app (v0.53.8): the game and every codex page link the web app manifest, Chromium reads it without an error and finds
// nothing that stops an install, both at the site's root (Vercel) and under /astro-rush/ (GitHub Pages), every icon exists at its stated
// size, the maskable ones have no see-through pixel (Android would show white there), and nothing it needs is left out of the deployments.
// It can't install the app or show the phone's own icon shape: that needs a phone.
// node install.js
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http'),os=require('os');
const ROOT=path.resolve(__dirname,'..','..');
(async()=>{const fail=[],out={};const ok=(c,m)=>{if(!c)fail.push(m)};
 const man=JSON.parse(fs.readFileSync(path.join(ROOT,'manifest.webmanifest'),'utf8'));
 const files=['manifest.webmanifest',...man.icons.map(i=>i.src)],skip=fs.readFileSync(path.join(ROOT,'.vercelignore'),'utf8').split('\n').filter(l=>l&&l[0]!=='#');
 ok(files.every(f=>fs.existsSync(path.join(ROOT,f))&&!skip.some(s=>s.replace(/^\//,'')===f)),'every file is there and deployed');
 const pages=['index.html',...fs.readdirSync(path.join(ROOT,'manual')).filter(f=>f.endsWith('.html')).map(f=>'manual/'+f)];
 // served from localhost, at the root and under /astro-rush/: Chromium checks installs only on a secure origin, and fetches the icons itself
 const server=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/astro-rush\//,'/'));
  if(f.startsWith(ROOT)&&fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
  if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.statusCode=404;return r.end()}
  r.setHeader('content-type',{'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'}[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f))});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const host=`http://localhost:${server.address().port}/`;
 // the full Chromium with a profile on disk: the headless shell reports no install errors at all, and a private window never installs
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'astro-install-')),ctx=await chromium.launchPersistentContext(dir,{channel:'chromium'});
 // the scripts and fonts from other hosts don't matter here
 await ctx.route(u=>u.hostname!=='localhost',r=>r.abort());
 for(const at of ['','astro-rush/']){const base=host+at,page=await ctx.newPage(),cdp=await ctx.newCDPSession(page);
  for(const p of at?pages:['index.html']){await page.goto(base+p,{waitUntil:'domcontentloaded'});
   const m=await cdp.send('Page.getAppManifest');ok(m.url===base+'manifest.webmanifest'&&m.data&&!m.errors.length,`${base+p}: manifest read (${m.url} ${JSON.stringify(m.errors)})`)}
  await page.goto(base,{waitUntil:'domcontentloaded'});
  const m=await cdp.send('Page.getAppManifest'),e=(await cdp.send('Page.getInstallabilityErrors')).installabilityErrors.map(e=>e.errorId),id=await cdp.send('Page.getAppId');
  out['/'+at]={start:m.manifest&&m.manifest.startUrl,scope:m.manifest&&m.manifest.scope,id:id.appId,errors:e};
  ok(!e.length,'installable: '+e);ok(m.manifest.startUrl===base&&m.manifest.scope===base,'opens on the title screen and covers the codex: '+m.manifest.startUrl);
  ok(id.appId===base,'app id is the game\'s own address, not the whole host: '+id.appId);
  out.icons=await page.evaluate(async([base,icons])=>{const r=[];for(const i of icons){const b=await createImageBitmap(await(await fetch(base+i.src)).blob()),c=new OffscreenCanvas(b.width,b.height),g=c.getContext('2d');g.drawImage(b,0,0);
   r.push({src:i.src,purpose:i.purpose,stated:i.sizes,real:b.width+'x'+b.height,opaque:g.getImageData(0,0,b.width,b.height).data.every((v,k)=>k%4<3||v===255)})}return r},[base,man.icons]);
  await page.close()}
 ok(out.icons.every(i=>i.stated===i.real),'icons are the size they say');ok(out.icons.filter(i=>i.purpose==='maskable').length===2&&out.icons.every(i=>i.opaque===(i.purpose==='maskable')),'maskable icons are opaque, the others have round corners');
 await ctx.close();server.close();fs.rmSync(dir,{recursive:true,force:true});console.log(JSON.stringify(out,null,1));console.log(fail.length?'FAIL '+fail.join('\nFAIL '):'all ok');process.exit(fail.length?1:0)})();
