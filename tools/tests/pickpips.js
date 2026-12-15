// Clicks and health pips (v0.42.1): node pickpips.js
// Jumps straight to each state (no play). Clicks: only a piece's solid, visible body takes a click, so the hexes in
// front of a piece (S, SW and SE of it, where its deck reflection shows) stay free for moving. Checked for every ground
// piece on the board, the Gatekeeper in its arena (its outline used to catch clicks about a hex away, so a lit move hex
// in front of it scanned the Gatekeeper instead) and the row in front of the Overmind's spires; a click on the piece
// itself still scans it; lines, additive light and hidden parts never count (solidHit). Pips: every enemy with more
// than 1 HP (ion tower, Pylon, Gatekeeper, Overmind) shows one pip per hit left, the pips write depth (they used to be
// painted over by the deck behind them), their red is on the canvas over the piece, and they never draw in the deck
// reflection, and the target outline goes round a lined-up piece but never its pips. SHOT=<prefix> saves the Pylon, ion tower and Gatekeeper frames.
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open(process.env.SHOT?{dpr:2,hideDebug:true}:{});
 await start(page,'solo');
 await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move');
 const out={},fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
 const sleep=ms=>page.waitForTimeout(ms);
 const park=(x,y,alt,thrust)=>page.evaluate(([x,y,alt,thrust])=>{const A=__astroRush,S=A.S,s=S.ship;s.x=x;s.y=y;s.alt=alt;S.plan=alt;s.fuel=20;
  S.phase='move';S.thrust=thrust;S.shot=false;S.cf=[];S.lance=[];A.syncRP();A.setSel(null);A.refresh()},[x,y,alt,thrust]);
 const settle=async()=>{await sleep(1800);await page.evaluate(()=>__astroRush.snapCamera());await sleep(400)};
 // what pick() and clickAction() make of the centre of hex (x,y), or of a screen point
 const at=(p)=>page.evaluate(p=>{const ev={clientX:p.x,clientY:p.y},pk=pick(ev);return{pk:pk&&(pk.id??(pk.ship?'ship':'salv')),act:clickAction(ev)}},p);
 const hexAt=(x,y)=>page.evaluate(([x,y])=>__astroRush.cellScreen(x,y),[x,y]);
 const front=(x,y)=>page.evaluate(([x,y])=>{const A=__astroRush,D=A.DBG;return['S','SW','SE'].map(d=>A.hex.hexStep(x,y,d)).filter(([a,b])=>a>=0&&a<D.W&&b>=0)},[x,y]);

 // 1. solidHit: lines, additive light and hidden parts never take a click
 out.solid=await page.evaluate(()=>{const A=__astroRush,g=new THREE.BoxGeometry(1,1,1),hid=new THREE.Group();hid.visible=false;
  const inHid=new THREE.Mesh(g,new THREE.MeshBasicMaterial());hid.add(inHid);
  return{mesh:A.solidHit(new THREE.Mesh(g,new THREE.MeshBasicMaterial())),line:A.solidHit(new THREE.LineSegments(new THREE.EdgesGeometry(g),new THREE.LineBasicMaterial())),
   light:A.solidHit(new THREE.Mesh(g,new THREE.MeshBasicMaterial({blending:THREE.AdditiveBlending,transparent:true}))),hidden:A.solidHit(inHid)}});
 ok(out.solid.mesh&&!out.solid.line&&!out.solid.light&&!out.solid.hidden,'solidHit: a mesh counts; a line, additive light and a hidden part do not');

 // 2. every ground piece: the hexes in front of it never pick it; the piece itself still does
 const ground=await page.evaluate(()=>__astroRush.S.ents.filter(e=>e.alive&&['turret','fuel','radar','flak','repair','gen'].includes(e.type)).map(e=>({id:e.id,type:e.type,x:e.x,y:e.y})));
 out.ground={pieces:ground.length,stolen:[],unpickable:[]};
 for(const e of ground){await park(e.x,Math.max(0,e.y-3),3,1);await sleep(150);await page.evaluate(()=>__astroRush.snapCamera());await sleep(150);
  for(const[x,y]of await front(e.x,e.y)){const r=await at(await hexAt(x,y));if(r.pk===e.id)out.ground.stolen.push(`${e.type}@${x},${y}`)}
  const me=await at(await page.evaluate(id=>__astroRush.screenOf(id),e.id));if(me.pk!==e.id)out.ground.unpickable.push(e.type+'#'+e.id)}
 ok(ground.length>10,'the board has ground pieces ('+ground.length+')');
 ok(!out.ground.stolen.length,'no ground piece takes a click on a hex in front of it ('+out.ground.stolen.join(' ')+')');
 ok(!out.ground.unpickable.length,'a click on each ground piece still scans it ('+out.ground.unpickable.join(' ')+')');

 // 3. the Gatekeeper in its arena: the lit move hexes in front of it fly, its body scans
 const k=await page.evaluate(()=>{const A=__astroRush,k=A.keeper;for(const q of A.S.ents)if(q.type==='fighter'||q.type==='missile')q.alive=false;return{id:k.id,x:k.x,y:k.y,A0:A.DBG.ARENA_Y0}});
 await park(k.x-1,k.A0,1,6);await settle();
 out.keeper={hexes:[]};
 for(const[x,y]of[...await front(k.x,k.y),[k.x,k.y-2]]){const p=await hexAt(x,y),r=await at(p),opt=await page.evaluate(([x,y])=>!!__astroRush.options().find(o=>o.x===x&&o.y===y),[x,y]);
  out.keeper.hexes.push({x,y,opt,...r});ok(r.pk!==k.id,`the hex ${x},${y} in front of the Gatekeeper doesn't pick it`);if(opt)ok(r.act==='fly',`the lit move hex ${x},${y} in front of the Gatekeeper flies (${r.act})`)}
 ok(out.keeper.hexes.some(h=>h.opt),'a lit move hex in front of the Gatekeeper was tested');
 out.keeper.body=await at(await page.evaluate(id=>__astroRush.screenOf(id),k.id));ok(out.keeper.body.pk===k.id,'a click on the Gatekeeper still scans it');
 if(process.env.SHOT){const p=await hexAt(k.x,k.y-1);await page.mouse.move(p.x+30,p.y+20);await page.mouse.move(p.x,p.y,{steps:3});await sleep(300);
  await page.screenshot({path:process.env.SHOT+'keeper.png',clip:{x:p.x-220,y:p.y-330,width:440,height:420}});await page.mouse.move(5,5)}

 // 4. the row in front of the Overmind's spires never picks the Overmind
 const om=await page.evaluate(()=>{const A=__astroRush,D=A.DBG,o=A.overmind;return{id:o.id,y:D.SPIRE_Y,W:D.W}});
 await park(4,om.y-4,1,1);await settle();out.overmind=[];
 for(let x=0;x<om.W;x++){const r=await at(await hexAt(x,om.y-1));if(r.pk===om.id)out.overmind.push(x)}
 ok(!out.overmind.length,'the row in front of the spires never picks the Overmind (columns '+out.overmind.join(',')+')');

 // 5. health pips: every enemy with more than 1 HP shows one per hit left, writes depth, is on the canvas and not in the deck
 out.gl=await page.evaluate(()=>__astroRush.gl().mirror);ok(!!out.gl,'Full graphics (deck reflections) for the pip checks');
 const multi=await page.evaluate(()=>{const A=__astroRush,S=A.S;const t=new Set(Object.entries(A.DBG.SPEC).filter(([k,v])=>v.hp>1).map(([k])=>k));
  return{types:[...t].sort(),ents:S.ents.filter(e=>e.alive&&t.has(e.type)).map(e=>({id:e.id,type:e.type,x:e.x,y:e.y,hp:e.hp}))}});
 out.multiTypes=multi.types;ok(multi.types.join()==='flak,gen,keeper,overmind','enemies with more than 1 HP: '+multi.types.join());
 out.pips={};
 const redPx=async(pts)=>{if(!pts.length)return[];const buf=await page.screenshot();
  return page.evaluate(([b64,pts])=>new Promise(res=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),dpr=im.width/innerWidth;c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);
   res(pts.map(p=>{const R=Math.round(6*dpr),d=x.getImageData(Math.round(p.x*dpr)-R,Math.round(p.y*dpr)-R,2*R+1,2*R+1).data;let n=0;
    for(let i=0;i<d.length;i+=4)if(d[i]>190&&d[i+1]<130&&d[i+2]<140&&d[i]-d[i+2]>90)n++;return n}))};im.src='data:image/png;base64,'+b64}),[buf.toString('base64'),pts])};
 for(const type of['gen','flak','keeper','overmind']){const e=multi.ents.filter(q=>q.type===type).sort((a,b)=>a.y-b.y)[0];if(!e){fails.push('no '+type+' on the board');continue}
  // a lone, quiet view: the Skiff two rows in front, no warnings, nothing selected
  if(type==='overmind')await park(4,om.y-4,1,1);else if(type==='keeper')await park(e.x-1,k.A0,1,1);else await park(e.x,Math.max(0,e.y-2),3,1);
  await settle();
  // count the pips' draws, on screen and into the deck reflection, over a few frames
  await page.evaluate(id=>{window.__pipDraws={main:0,mirror:0};for(const m of __astroRush.pipMeshes(id))m.onBeforeRender=r=>{r.getRenderTarget()?window.__pipDraws.mirror++:window.__pipDraws.main++}},e.id);
  await page.evaluate(()=>__astroRush.snapCamera());await sleep(500);
  const info=await page.evaluate(id=>__astroRush.pipInfo(id),e.id),draws=await page.evaluate(()=>window.__pipDraws);
  await page.evaluate(id=>{for(const m of __astroRush.pipMeshes(id))m.onBeforeRender=()=>{}},e.id);
  const px=type==='flak'||type==='gen'?await redPx(info.at.map(a=>a.pip)):null;
  out.pips[type]={hp:e.hp,shown:info.shown,depthWrite:info.depthWrite,transparent:info.transparent,draws,px};
  ok(info.shown===e.hp,`${type}: one pip per hit left (${info.shown}/${e.hp})`);
  ok(info.depthWrite&&!info.transparent,`${type}: the pips are solid and write depth`);
  ok(draws.main>0,`${type}: the pips draw on screen`);ok(draws.mirror===0,`${type}: the pips never draw in the deck reflection (${draws.mirror})`);
  if(px)ok(px.every(n=>n>=4),`${type}: each pip's red is on the canvas over the piece (${px.join(',')})`);
  if(process.env.SHOT&&(type==='gen'||type==='flak')){const c=await page.evaluate(([x,y])=>__astroRush.cellScreen(x,y),[e.x,e.y]);
   await page.screenshot({path:process.env.SHOT+type+'.png',clip:{x:c.x-160,y:c.y-230,width:320,height:330}})}}
 // the target outline goes round the piece, never its pips (v0.42.1)
 out.outline={};
 for(const type of['flak','gen','keeper']){const r=await page.evaluate(type=>{const A=__astroRush,S=A.S,D=A.DBG,s=S.ship;S.lance=[];S.cf=[];S.shot=false;
   const e=S.ents.filter(q=>q.alive&&q.type===type).sort((a,b)=>a.y-b.y)[0];if(!e)return{fail:'no '+type};
   for(const d of[2,3,1])for(const a of[0,1,2,3]){s.x=e.x;s.y=e.y-d;s.alt=a;S.plan=a;S.aim='N';S.phase='fire';const lz=A.laser('N');
    if(lz.k==='ent'&&lz.e.id===e.id){A.syncRP();A.refresh();return{id:e.id}}}return{fail:'no line on '+type}},type);
  if(r.fail){fails.push(r.fail);continue}
  await page.evaluate(()=>new Promise(r=>{let k=0;const f=()=>++k>=3?r():requestAnimationFrame(f);requestAnimationFrame(f)}));
  const o=await page.evaluate(()=>__astroRush.outline()),pi=await page.evaluate(id=>__astroRush.pipInfo(id),r.id);
  out.outline[type]={on:o.on&&o.id===r.id,meshes:o.meshes,pipsOutlined:pi.outlined,pips:pi.shown};
  ok(o.on&&o.id===r.id&&o.meshes>0,`${type}: lined up, it is outlined`);ok(pi.shown>0&&pi.outlined===0,`${type}: its pips are not outlined (${pi.outlined} of ${pi.shown})`)}
 // a hit takes a pip away
 const fl=multi.ents.find(q=>q.type==='flak');
 if(fl){out.afterHit=await page.evaluate(id=>{const e=__astroRush.S.ents.find(q=>q.id===id);e.hp=1;return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(__astroRush.pipInfo(id).shown))))},fl.id);
  ok(out.afterHit===1,'an ion tower hit once shows one pip ('+out.afterHit+')')}
 out.frameErrors=await page.evaluate(()=>__astroRush.frameErrors());ok(out.frameErrors===0,'no frame errors');
 console.log(JSON.stringify({...out,fails},null,1));console.log('errors',errors);
 await browser.close();process.exit(fails.length||errors.length?1:0)})();
