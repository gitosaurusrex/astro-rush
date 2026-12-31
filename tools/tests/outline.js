// The target outline (v0.41.0): node outline.js
// The piece the ray is lined up on gets a flat outline around its shape (it replaced the spinning reticle). It jumps
// straight to each state (no play): the Skiff is parked in line with a turret, a Dart, the Gatekeeper and an Overmind
// spire. Checks: the outline follows the lined-up piece (only the hit spire for the Overmind), its stroke pixels are on
// the canvas around the piece, it strobes between the ray's red and bright pink, Reduce motion holds it bright pink,
// nothing is outlined with no target, in free look, or once the piece is gone. SHOT=<prefix> saves frames.
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open(process.env.SHOT?{viewport:{width:1280,height:800},dpr:2,hideDebug:true}:{});
 await start(page,'solo');
 await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move');
 const out={},fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
 // park the Skiff in the shoot step in line with a piece of this kind: returns the piece and where the Skiff went
 const stage=kind=>page.evaluate(kind=>{const A=__astroRush,S=A.S,D=A.DBG,s=S.ship;S.lance=[];S.cf=[];S.shot=false;
  const kill=t=>{for(const q of S.ents)if(t.includes(q.type))q.alive=false};let e,spots=[];
  if(kind==='keeper'){kill(['missile','fighter','turret','flak']);e=S.ents.find(q=>q.type==='keeper'&&q.alive);spots=[[e.x,e.y-2,'N'],[e.x,e.y-3,'N']]}
  else if(kind==='overmind'){kill(['missile','fighter','keeper']);e=S.ents.find(q=>q.type==='overmind');e.alive=true;e.shields=[];
   for(let sec=0;sec<D.SPIRES.length;sec++)spots.push([D.SPIRES[sec],D.SPIRE_Y-2,'N'])}
  else{const ty={turret:'turret',dart:'fighter'}[kind];e=S.ents.find(q=>q.type===ty&&q.alive&&q.y>2&&q.y<D.ZONE_Y-2);for(const d of[2,3,1])spots.push([e.x,e.y-d,'N'])}
  for(const[x,y,aim]of spots)for(const a of[1,2,0,3]){s.x=x;s.y=y;s.alt=a;S.plan=a;S.aim=aim;S.phase='fire';const lz=A.laser(aim);
   if(lz.k==='ent'&&lz.e.id===e.id){A.syncRP();A.refresh();return{id:e.id,type:e.type,x,y,a,sec:lz.sec??null,ex:e.x,ey:e.y}}}
  return{fail:kind}},kind);
 const frames=n=>page.evaluate(n=>new Promise(r=>{let k=0;const f=()=>++k>=n?r():requestAnimationFrame(f);requestAnimationFrame(f)}),n);
 const settle=async id=>{let last=null;for(let i=0;i<40;i++){await page.waitForTimeout(300);const p=await page.evaluate(id=>__astroRush.screenOf(id),id);if(last&&Math.abs(p.x-last.x)<.4&&Math.abs(p.y-last.y)<.4)return;last=p}};
 // pixels within 40 of the given colour in a box around the piece (the board's magenta lines count too, so checks compare with and without a target)
 const strokePx=async(id,hex,cell)=>{const p=await page.evaluate(([id,cell])=>cell?__astroRush.cellScreen(cell[0],cell[1]):__astroRush.screenOf(id),[id,cell]);
  const buf=await page.screenshot({clip:{x:Math.max(0,p.x-120),y:Math.max(0,p.y-(cell?200:110)),width:240,height:cell?260:200}});
  return page.evaluate(([b64,hex])=>new Promise(res=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);
   const d=x.getImageData(0,0,c.width,c.height).data,r=hex>>16&255,g=hex>>8&255,b=hex&255;let n=0;for(let i=0;i<d.length;i+=4)if(Math.abs(d[i]-r)+Math.abs(d[i+1]-g)+Math.abs(d[i+2]-b)<40)n++;res(n)};im.src='data:image/png;base64,'+b64}),[buf.toString('base64'),hex])};
 const O=()=>page.evaluate(()=>__astroRush.outline());

 // a turret: outlined, stroke on the canvas, strobing red <-> pink
 const tu=await stage('turret');out.turret=tu;ok(!tu.fail,'Skiff lined up on a turret');
 await settle(tu.id);await frames(3);
 const o1=await O();out.o1=o1;ok(o1.on&&o1.id===tu.id&&o1.meshes>0,'the lined-up turret is outlined');ok(o1.stroke===3.5,'the stroke is 3.5 px');
 const d0=o1.drawn;await frames(4);ok((await O()).drawn>d0,'the outline is drawn every frame');
 const cols=new Set();for(let i=0;i<8;i++){cols.add((await O()).colour);await page.waitForTimeout(110)}out.strobe=[...cols];
 const hexOf=c=>parseInt(c.slice(1),16),R=o1.red,P=o1.pink,inRange=c=>{const v=hexOf(c);return(v>>16&255)===255&&(v>>8&255)>=(R>>8&255)-2&&(v>>8&255)<=(P>>8&255)+2&&(v&255)>=(R&255)-2&&(v&255)<=(P&255)+2};
 ok(cols.size>=3&&[...cols].every(inRange),'the outline strobes between red and bright pink ('+out.strobe.join(' ')+')');
 // Reduce motion: steady bright pink, and its pixels are on the canvas around the turret
 await page.evaluate(()=>__astroRush.setOpt('motion',true));await frames(3);
 const rm=new Set();for(let i=0;i<4;i++){rm.add((await O()).colour);await page.waitForTimeout(150)}out.rm=[...rm];
 ok(rm.size===1&&hexOf([...rm][0])===P,'Reduce motion holds the outline bright pink');
 if(process.env.SHOT)await page.screenshot({path:process.env.SHOT+'-turret-rm.png'});
 out.pxTurret=await strokePx(tu.id,P);
 // aimed at nothing: no outline, no stroke
 await page.evaluate(()=>{const A=__astroRush,S=A.S;S.ship.alt=3;S.plan=3;A.refresh()});await frames(3);
 const lz=await page.evaluate(()=>__astroRush.laser().k);const o2=await O();out.none={lz,on:o2.on};
 if(lz!=='ent')ok(!o2.on,'nothing outlined when the ray has no target');
 out.pxNone=await strokePx(tu.id,P);ok(out.pxTurret-out.pxNone>200,'the pink stroke goes with the target ('+out.pxTurret+' pink pixels lined up, '+out.pxNone+' not; the board\'s own magenta lines count too)');
 // free look hides it, like the other board overlays
 await page.evaluate(()=>{const A=__astroRush,S=A.S;S.ship.alt=0;S.plan=0;A.refresh()});await frames(3);ok((await O()).on,'outlined again from ALT 0');
 await page.evaluate(()=>document.getElementById('zF').click());await page.waitForTimeout(600);await page.evaluate(()=>{const b=document.querySelector('[data-close]');if(b&&b.offsetParent)b.click()});
 const f0=(await O()).drawn;await frames(5);out.freeLook=(await O()).drawn-f0;ok(out.freeLook===0,'no outline in free look');
 await page.evaluate(()=>document.getElementById('zF').click());await page.waitForTimeout(600);
 // the piece is destroyed, with nothing behind it in line (levels are random): the outline lets go
 await page.evaluate(id=>{const A=__astroRush,e=A.S.ents.find(q=>q.id===id);for(const q of A.S.ents)if(q.x===e.x&&q.y>=e.y&&q.type!=='overmind')q.alive=false;A.refresh()},tu.id);await frames(4);
 ok(!(await O()).on,'no outline once the piece is gone');
 await page.evaluate(()=>__astroRush.setOpt('motion',false));

 // a Dart in deep space
 const da=await stage('dart');out.dart=da;await frames(3);const od=await O();ok(!da.fail&&od.on&&od.id===da.id,'a lined-up Dart is outlined');
 // the Gatekeeper in its arena (All Range Mode)
 const kp=await stage('keeper');out.keeper=kp;await frames(3);const ok_=await O();ok(!kp.fail&&ok_.on&&ok_.id===kp.id&&ok_.meshes>5,'the Gatekeeper is outlined in All Range Mode');
 // an Overmind spire: only the spire the ray hits
 const om=await stage('overmind');out.overmind=om;await frames(3);const oo=await O();out.oo=oo;
 ok(!om.fail&&oo.on&&oo.id===om.id&&oo.sec===om.sec,'only the Overmind spire the ray hits is outlined');
 await page.evaluate(()=>__astroRush.setOpt('motion',true));await settle(om.id);await frames(3);
 out.pxSpire=await strokePx(om.id,P,[om.ex,om.ey]);
 await page.evaluate(()=>{const A=__astroRush,S=A.S;S.ship.alt=3;S.plan=3;A.refresh()});await frames(3);out.pxSpireOff=await strokePx(om.id,P,[om.ex,om.ey]);
 ok(!(await O()).on&&out.pxSpire-out.pxSpireOff>200,'bright pink stroke around the spire, gone when the ray passes over it ('+out.pxSpire+' vs '+out.pxSpireOff+')');
 if(process.env.SHOT)await page.screenshot({path:process.env.SHOT+'-spire-rm.png'});
 await page.evaluate(()=>__astroRush.setOpt('motion',false));
 out.frameErrors=await page.evaluate(()=>__astroRush.frameErrors());ok(out.frameErrors===0,'no frame errors');
 console.log(JSON.stringify({...out,fails},null,1));console.log('errors',errors);
 await browser.close();process.exit(fails.length||errors.length?1:0)})();
