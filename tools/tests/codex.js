// The codex (manual/): keeps its pages in step with the game, and renders its pictures from the game itself.
//
//   node codex.js            pages, then every picture (a few minutes)
//   node codex.js pages      pages only: chapter list, prev/next links, version, rule numbers, image sizes
//   node codex.js <names>    pages, then only the named pictures (see SHOTS below, e.g. "units title")
//   node codex.js check      changes nothing; exits 1 if a page is out of step with the game or a picture or link is missing
//
// Rule numbers: a page writes <span data-n="TUNE.startFuel">30</span>, and this script replaces what is inside the span
// with the value read from the running game (see facts() for every key). Change a number in the game, run this, and
// every page that quotes it follows. Uses lib.js, so ASTRO_VENDOR / ASTRO_NO_AUDIO work as for the other checks.
const fs=require('fs'),path=require('path');
const {open,start,ROOT}=require('./lib');
const MAN=path.join(ROOT,'manual'),IMG=path.join(MAN,'img');
const CHAPTERS=[['index.html','Contents'],['interface.html','Interface'],['board.html','The Bastion'],['flight.html','Flight and altitude'],
 ['combat.html','Combat'],['units.html','Units'],['salvage.html','Salvage and perks'],['hazards.html','Hazards'],['gatekeeper.html','The Gatekeeper'],
 ['overmind.html','The Overmind'],['missions.html','Missions and scoring'],['controls.html','Controls and settings']];
const args=process.argv.slice(2),CHECK=args.includes('check'),PAGES=args.includes('pages')||CHECK;
const want=args.filter(a=>a!=='check'&&a!=='pages');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

/* ---- the numbers the pages quote, read from the running game (?debug exposes DBG) ---- */
async function facts(page){return page.evaluate(()=>{const A=__astroRush,D=A.DBG,T=A.TUNE,r=y=>y+1,span=(a,b)=>a===b?String(a):a+'–'+b;
 const f={version:D.VERSION,TUNE:T,SPEC:D.SPEC,SALVAGE:D.SALVAGE,PERKS:D.PERKS,ship:{shields:4},boss:{thrust:A.rules.DiceFree.THRUST,every:A.rules.DiceFree.EVERY,fuel:A.rules.DiceFree.FUEL,stride:T.keeperStride},
  board:{cols:D.W,rows:D.L,zoneRows:D.MAXROW-D.ZONE_Y+1},darts:{l1:D.dartsFor(1),max:D.dartsFor(99)},
  sectorA:{turrets:3,flak:1},sectorB:{turrets:4,flak:2}};
 /* salvage's d20 (v0.36.0): the roll a kill needs at its base chance, and what a dry kill or running low takes off */
 f.d20={pity:D.SALVAGE.pityStep/5,low:D.SALVAGE.lowBonus/5};for(const k in D.SALVAGE.base)f.d20[k]=21-D.SALVAGE.base[k]/5;
 /* the board's regions, as board rows (internal row + 1) */
 f.rows={space:span(1,D.OUTER_Y),outer:r(D.OUTER_Y),inner:r(D.INNER_Y),sectorB:span(r(D.INNER_Y+1),r(D.ZONE_Y-1)),zone:span(r(D.ZONE_Y),r(D.MAXROW)),
  maxRow:r(D.MAXROW),spire:r(D.SPIRE_Y),armour:span(r(D.WALL_Y),D.L),overmind:span(r(D.SPIRE_Y),D.L),wake:r(D.OM_WAKE_Y),rocket:r(D.ROCKET_Y)};
 /* the Gatekeeper's arena (v0.28.0): the last rows of Sector A, with its track on the last of them, then the trench (v0.50.0)
    and the inner wall. omPylon and gkPylon: the row each boss's Pylons rise on */
 if(D.KEEP_Y!=null){f.rows.sectorA=span(r(D.OUTER_Y+1),r(D.ARENA_Y0-1));f.rows.arena=span(r(D.ARENA_Y0),r(D.KEEP_Y));f.rows.arenaFirst=r(D.ARENA_Y0);
  f.rows.rail=r(D.KEEP_Y);f.rows.trench=r(D.PIT_Y);f.rows.gkPylon=r(D.ARENA_Y0+1);f.rows.omPylon=r(D.ZONE_Y+2);f.rows.keeperWake=r(D.KEEP_WAKE);f.keeper={fuel:T.keeperFuel,alt:'0–2'}}
 else f.rows.sectorA=span(r(D.OUTER_Y+1),r(D.INNER_Y-1));
 return f})}
const pick=(o,k)=>k.split('.').reduce((v,p)=>v==null?v:v[p],o);

/* ---- image sizes, for the width/height attributes (no layout shift while pictures load) ---- */
function imgSize(file){const b=fs.readFileSync(file);
 if(b[0]===0x89&&b[1]===0x50)return{w:b.readUInt32BE(16),h:b.readUInt32BE(20)};
 if(b[0]===0xff&&b[1]===0xd8){let i=2;while(i<b.length){if(b[i]!==0xff){i++;continue}const m=b[i+1],len=b.readUInt16BE(i+2);
  if(m>=0xc0&&m<=0xcf&&m!==0xc4&&m!==0xc8&&m!==0xcc)return{h:b.readUInt16BE(i+5),w:b.readUInt16BE(i+7)};i+=2+len}}
 return null}

/* the sections of a page: its h2s with ids, as [id, text] */
const subsOf=html=>[...html.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map(m=>[m[1],m[2].replace(/<[^>]+>/g,'').trim()]);

/* ---- the shared parts of every page: top bar, chapter list (with every chapter's sections), prev/next ---- */
function chrome(file,html,F){const i=CHAPTERS.findIndex(c=>c[0]===file);
 const top=`<!-- codex:top --><header class="top"><button class="navbtn" type="button" aria-expanded="false" aria-controls="toc">Chapters</button><a class="brand" href="./"><b>ASTRO RUSH</b><span>Codex</span></a><span class="grow"></span><span class="ver">v${esc(F.version)}</span><a class="play" href="../">Play the game ▸</a></header><!-- /codex:top -->`;
 /* every chapter carries its sections. Desktop shows only the open page's; on a phone each chapter is a button that opens its
    sections in place, led by a link to the chapter itself (NN/g: one tap, one job; no link that also expands) */
 const nav=`<!-- codex:nav --><nav class="toc" id="toc" aria-label="Chapters"><h2>Chapters</h2><ol>\n`+CHAPTERS.map(([f,t],j)=>{
   const cur=j===i,home=f==='index.html',url=home?'./':f,subs=subsOf(cur?html:fs.readFileSync(path.join(MAN,f),'utf8')),id='sub-'+f.replace('.html','');
   const a=`<a class="chap" href="${url}"${cur?' aria-current="page"':''}>${esc(t)}</a>`;
   const btn=`<button class="exp" type="button" aria-expanded="${cur}" aria-controls="${id}">${esc(t)}</button>`;
   const first=`<li class="start"><a href="${cur?'#main':url}">${home?'Top of Contents':'Start of chapter'}</a></li>`;
   const sub=`<ul class="sub" id="${id}">${first}${subs.map(([sid,tx])=>`<li><a href="${cur?'':url}#${sid}">${tx}</a></li>`).join('')}</ul>`;
   const cls=[home?'home':'',cur?'cur open':''].filter(Boolean).join(' ');
   return ` <li${cls?` class="${cls}"`:''}>${a}${btn}${sub}</li>`}).join('\n')+`\n</ol></nav><!-- /codex:nav -->`;
 const prev=CHAPTERS[i-1],next=CHAPTERS[i+1],href=f=>f==='index.html'?'./':f;
 const pager=`<!-- codex:pager --><nav class="pager" aria-label="Previous and next chapter">${prev?`<a class="prev" href="${href(prev[0])}"><span>◂ Previous</span>${esc(prev[1])}</a>`:''}${next?`<a class="next" href="${href(next[0])}"><span>Next ▸</span>${esc(next[1])}</a>`:''}</nav>`+
  `<p class="page-foot">Astro Rush codex · version ${esc(F.version)} · Every screenshot here is rendered by the game itself. <a href="https://github.com/gitosaurusrex/astro-rush">Source on GitHub</a></p><!-- /codex:pager -->`;
 return html.replace(/<!-- codex:top -->[\s\S]*?<!-- \/codex:top -->/,top).replace(/<!-- codex:nav -->[\s\S]*?<!-- \/codex:nav -->/,nav).replace(/<!-- codex:pager -->[\s\S]*?<!-- \/codex:pager -->/,pager)}

function pages(F){const problems=[];let changed=0;
 for(const[file]of CHAPTERS){const p=path.join(MAN,file);if(!fs.existsSync(p)){problems.push(`missing page ${file}`);continue}
  const html0=fs.readFileSync(p,'utf8');let html=chrome(file,html0,F);
  html=html.replace(/<span data-n="([^"]+)">([^<]*)<\/span>/g,(m,k,old)=>{const v=pick(F,k);if(v==null){problems.push(`${file}: no value for data-n="${k}" (kept "${old}")`);return m}return `<span data-n="${k}">${esc(typeof v==='number'?v.toLocaleString('en-US'):v)}</span>`});
  html=html.replace(/<img src="([^"]+)" width="\d+" height="\d+"/g,(m,src)=>{const f=path.join(MAN,src);if(!fs.existsSync(f)){problems.push(`${file}: missing picture ${src}`);return m}const s=imgSize(f);return s?`<img src="${src}" width="${s.w}" height="${s.h}"`:m});
  for(const m of html.matchAll(/<img src="([^"]+)"(?![^>]*width=)/g))problems.push(`${file}: picture without width/height ${m[1]}`);
  for(const m of html.matchAll(/href="([^"#:]+\.html)(#[^"]*)?"/g)){const t=path.join(MAN,m[1]);if(!fs.existsSync(t)){problems.push(`${file}: broken link ${m[1]}`);continue}
   if(m[2]){const id=m[2].slice(1),th=fs.readFileSync(t,'utf8');if(!th.includes(`id="${id}"`))problems.push(`${file}: broken anchor ${m[1]}${m[2]}`)}}
  for(const m of html.matchAll(/href="(#[^"]+)"/g))if(!html.includes(`id="${m[1].slice(1)}"`))problems.push(`${file}: broken anchor ${m[1]}`);
  if(/\bWarden\b|Zaxxon|spinner/i.test(html.replace(/<!--[\s\S]*?-->/g,'')))problems.push(`${file}: uses a name the game text avoids (Warden, Zaxxon, spinner)`);
  if(html!==html0){changed++;if(!CHECK)fs.writeFileSync(p,html);else problems.push(`${file}: out of step with the game (run node codex.js pages)`)}}
 return{problems,changed}}

/* ---- the pictures ---- */
async function shot(page,name,clip,opts={}){const file=path.join(IMG,name);fs.mkdirSync(IMG,{recursive:true});
 const o={path:file,...(clip?{clip}:{}),...(opts.css?{scale:'css'}:{})};if(name.endsWith('.jpg')){o.type='jpeg';o.quality=opts.quality||84}
 await page.screenshot(o);console.log('  wrote',name)}
const around=(p,w,h,vw=1400,vh=900)=>({x:Math.max(0,Math.min(vw-w,Math.round(p.x-w/2))),y:Math.max(0,Math.min(vh-h,Math.round(p.y-h/2))),width:w,height:h});
async function settle(page,id='ship'){await page.evaluate(()=>__astroRush.snapCamera());let p=null;for(let i=0;i<80;i++){await sleep(200);const q=await page.evaluate(id=>__astroRush.screenOf(id),id);if(p&&q&&Math.hypot(q.x-p.x,q.y-p.y)<.3)return q;p=q}return p}
const rect=(page,sel)=>page.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}},sel);
/* a game on the board, ready to stage: hideDebug keeps the ?debug-only menu item out of the pictures */
async function game(opts={}){const g=await open({hideDebug:true,...opts});await start(g.page,'solo');return g}
/* move the Skiff somewhere without a turn passing */
const place=(page,x,y,alt,extra)=>page.evaluate(([x,y,alt,extra])=>{const A=__astroRush,S=A.S;S.ship.x=x;S.ship.y=y;S.ship.alt=alt;S.plan=alt;S.cf=[];if(extra)Object.assign(S,extra);A.syncRP();A.refresh()},[x,y,alt,extra||null]);
/* pieces of a type in a zone, nearest the middle columns first */
const find=(page,type,zone)=>page.evaluate(([type,zone])=>__astroRush.S.ents.filter(e=>e.alive&&e.type===type&&(!zone||e.zone===zone)).sort((a,b)=>Math.abs(a.x-4)-Math.abs(b.x-4)).map(e=>({id:e.id,x:e.x,y:e.y,alt:e.alt,zone:e.zone})),[type,zone]);

const SHOTS={
 /* the whole screen, numbered to match interface.html's list */
 async overview(){const {browser,page}=await game();await sleep(3500);
  await page.evaluate(()=>{const A=__astroRush,s=A.S.ship,q=s=>document.querySelector(s).getBoundingClientRect(),sp=A.cellScreen(s.x,s.y);
   const bk=q('#bkey'),tb=q('#lvlV');const marks=[[{x:tb.x-20,y:tb.y+18},0,0],[q('#steps'),-8,-8],[q('#rulesBtn'),-10,-6],[{x:bk.x+bk.width+6,y:bk.y+2},0,0],[{x:sp.x-75,y:sp.y-55},0,0],
    [q('#panel .status'),-8,-8],[q('#panel .controls'),-8,-8],[q('#info'),-8,-8],[q('#zV'),-10,-10]];
   marks.forEach(([r,dx,dy],i)=>{const b=document.createElement('div');b.textContent=i+1;b.className='cxmark';
    b.style.cssText=`position:fixed;z-index:99;left:${r.x+dx}px;top:${r.y+dy}px;width:26px;height:26px;display:grid;place-items:center;border-radius:50%!important;background:#ff4fd8;color:#140428;font:700 15px "Chakra Petch",sans-serif;box-shadow:0 0 0 2px #140428,0 0 14px rgba(255,79,216,.8);pointer-events:none`;
    document.body.appendChild(b)})});
  await shot(page,'ui-overview.jpg');await browser.close()},
 /* the top bar and the side panel, crisp */
 async panel(){const {browser,page}=await game({dpr:2});await sleep(3000);
  /* a roll of 4, whatever the die gave, so the thrust pips read the same in every render */
  await page.evaluate(()=>{const A=__astroRush,S=A.S;S.thrust=S.left=S.roll=4;A.refresh()});await sleep(400);
  await shot(page,'ui-topbar.png',{x:0,y:0,width:1400,height:72});
  await shot(page,'ui-panel.png',await rect(page,'#panel'));
  await page.evaluate(()=>{const A=__astroRush;A.S.perk={k:'overcharge',left:3};A.refresh()});await sleep(400);
  const r=await rect(page,'#panel .status');await shot(page,'perk-row.png',{x:r.x-2,y:r.y-12,width:r.width+4,height:r.height+14});
  await browser.close()},
 /* a move preview in Sector A */
 async move(){const {browser,page}=await game();
  await page.evaluate(()=>{const A=__astroRush,S=A.S;S.ship.x=4;S.ship.y=A.DBG.OUTER_Y+3;S.ship.alt=0;for(const q of S.ents)if(q.x===4&&q.y===S.ship.y)q.alive=false;S.plan=0;S.thrust=S.left=4;S.roll=4;A.syncRP();A.refresh()});
  await settle(page);const o=await page.evaluate(()=>{const o=__astroRush.options().filter(q=>q.a===0&&q.cost>=3).sort((a,b)=>b.y-a.y)[0];return o&&[o.x,o.y]});
  if(o){const p=await page.evaluate(([x,y])=>__astroRush.cellScreen(x,y),o);await page.mouse.move(p.x,p.y);await sleep(1600)}
  await shot(page,'flight-move.jpg',{x:0,y:0,width:1040,height:900});await browser.close()},
 /* the title screen: the box above the menu and its footer links */
 async title(){const {browser,page}=await open({hideDebug:true});await page.keyboard.press('Enter');await sleep(4500);await shot(page,'ui-title.jpg');await browser.close()},
 /* the Rules sheet's foot, and Settings */
 async dialogs(){const {browser,page}=await game({dpr:2,viewport:{width:1400,height:900},dice:'normal'});await sleep(1500);
  await page.click('#rulesBtn');await sleep(500);await page.evaluate(()=>{const m=document.getElementById('modal');m.scrollTop=m.scrollHeight});await sleep(300);
  const m=await rect(page,'#modal');const h=Math.min(m.height,360);await shot(page,'ui-rules.png',{x:m.x,y:m.y+m.height-h,width:m.width,height:h});
  await page.keyboard.press('Escape');await sleep(300);
  await page.click('#menuBtn');await sleep(300);await page.evaluate(()=>[...document.querySelectorAll('#menuList button')].find(b=>/Settings/.test(b.textContent)).click());await sleep(700);
  await shot(page,'ui-settings.png',await rect(page,'#pmodal'));
  /* picking another graphics mode asks before it reloads */
  await page.evaluate(()=>[...document.querySelectorAll('#pmodal button')].find(b=>/Lite/.test(b.textContent)).click());await page.waitForFunction(()=>document.getElementById('gfxNote').open,null,{timeout:5000});await sleep(400);
  await shot(page,'ui-graphics.png',await rect(page,'#gfxNote'));await browser.close()},
 /* the Overmind's arena: aim lines to three spires at once, then the crossfire with all five spires standing (one fan of three) */
 async zone(){const {browser,page}=await game();
  const stage=(x,dy,fan)=>page.evaluate(([x,dy,fan])=>{const A=__astroRush,S=A.S;S.ship.x=x;S.ship.y=A.DBG.ZONE_Y+dy;S.ship.alt=1;S.plan=1;S.thrust=S.left=3;S.roll=3;const om=A.overmind;om.shields=fan?[1,3]:[0,4];om.down=[];
   for(const q of S.ents)if(q.type==='fighter')q.alive=false;S.cf=fan?A.crossLines(A.closedSecs(om),S.ents).filter(l=>l.sec===2):[];S.phase='fire';S.shot=!!fan;A.syncRP();if(!fan)A.setAim('NE');A.refresh()},[x,dy,fan]);
  await stage(4,5,0);let p=await settle(page);await page.mouse.move(5,300);await sleep(1200);await shot(page,'ui-aim.jpg',around({x:p.x+20,y:p.y-60},900,600));
  /* the warned crossfire on its own: shot spent, so no aim line crosses it */
  await stage(3,1,1);p=await settle(page);await sleep(1200);
  await shot(page,'om-crossfire.jpg',around({x:p.x+120,y:p.y-120},900,600));await browser.close()},
 /* the later phases, staged by the Overmind playtest (startArenaLab, a fixed seed): every live spire firing, the mirrors,
    and the last spire's altitude pulse. No turn is played */
 async phases(){const {browser,page}=await game();
  const lab=async q=>{await page.evaluate(q=>__astroRush.startArenaLab(new URLSearchParams(q)),q);
   await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move',null,{timeout:60000});const p=await settle(page);await page.mouse.move(5,300);await sleep(2500);return p};
  const wide=p=>around({x:520,y:p.y-150},1040,660);
  await shot(page,'om-volley.jpg',wide(await lab('spires=4&shields=2&seed=10101')));
  await shot(page,'om-mirrors.jpg',wide(await lab('spires=2&shields=1&seed=10101')));
  await lab('spires=1&shields=0&seed=10101');await shot(page,'om-pulse.jpg',{x:0,y:0,width:1400,height:900});await browser.close()},
 /* the Overmind's answer (v0.51.0), from the boss fight playtest: a move previewed, gold frames round the spires it would
    leave open, its Pylon counting down and the hexes that line up with two spires. No turn is played */
 async answer(){const {browser,page}=await game();
  await page.evaluate(()=>__astroRush.startArenaLab(new URLSearchParams('fight=overmind&pylons=1&hull=4&seed=10101')));
  await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move',null,{timeout:60000});let p=await settle(page);
  const o=await page.evaluate(()=>{const A=__astroRush;A.S.plan=1;A.refresh();const f=A.forkHexes(1).map(h=>h.x+','+h.y),red=new Set(A.S.cf.flatMap(l=>l.hexes.map(h=>h+''))),o=A.options().filter(q=>q.a===1&&q.cost>1&&!q.ev.length&&!red.has(q.x+','+q.y));return(o.find(q=>f.includes(q.x+','+q.y))||o[0])});
  const h=await page.evaluate(([x,y])=>__astroRush.cellScreen(x,y),[o.x,o.y]);await page.mouse.move(h.x,h.y);await sleep(2500);
  await shot(page,'om-answer.jpg',around({x:520,y:p.y-190},1040,660));await browser.close()},
 /* a die roll in the void (v0.36.0): the Skiff's shot at a turret, held just after HIT flashes */
 async roll(){const {browser,page}=await game({dice:'normal'});
  /* a turret with a clear line from 2 hexes below it, so the ray lands on the turret itself */
  const t=await page.evaluate(()=>{const A=__astroRush,S=A.S;for(const q of S.ents)if(q.type==='fighter')q.alive=false;
   for(const t of S.ents.filter(e=>e.alive&&e.type==='turret'&&e.zone!=='C')){S.ship.x=t.x;S.ship.y=t.y-2;S.ship.alt=0;S.plan=0;S.shot=false;S.phase='move';S.thrust=S.left=3;S.roll=3;S.cf=[];
    const l=A.laser('N');if(l.k==='ent'&&l.e===t){A.syncRP();A.refresh();return{x:t.x,y:t.y}}}return null});
  if(!t){console.log('  no clear turret');await browser.close();return}
  const p=await settle(page);await page.mouse.move(5,300);
  await page.evaluate(()=>{const A=__astroRush;A.clearRolls();A.forceRolls(6);A.doFire()});
  await page.waitForFunction(()=>__astroRush.void.on,null,{timeout:15000});await page.evaluate(()=>__astroRush.voidAt(Number(window.ROLL_MS||1450)));await sleep(600);
  /* the void opens in the stage's top-left space on a desktop (v0.40.1): frame it from the top left, with the board beside it */
  const r=await rect(page,'#stage');await shot(page,'combat-roll.jpg',{x:Math.round(r.x),y:Math.round(r.y),width:900,height:600});await page.evaluate(()=>__astroRush.voidAt(null));await browser.close()},
 /* every piece's unit card, scanned on the board (its portrait is the portraits shot) */
 async units(){const {browser,page}=await game({dpr:2});
  const shoot=async(type,sel)=>{await page.evaluate(()=>__astroRush.setSel(null));
   await page.evaluate(s=>__astroRush.setSel(s),sel);await sleep(400);await page.evaluate(()=>document.getElementById('uport').click());
   await settle(page,sel.ship?'ship':sel.id);await sleep(1400)};
  /* zoom in two steps, as for a close look, and keep the move step's lit hexes off the board (shot spent, shoot step) */
  await page.click('#zV');await sleep(400);await page.click('#zIn');await page.click('#zIn');await page.click('#zV');await sleep(300);
  const stage=async(type,zone,dx=1,dy=-3,alt=2)=>{const e=(await find(page,type,zone))[0];if(!e){console.log('  no',type);return null}await place(page,Math.max(0,Math.min(8,e.x+dx)),Math.max(0,e.y+dy),alt,{phase:'fire',shot:true});return e};
  for(const [type,zone,alt] of [['turret','A',2],['flak','A',0],['radar','A',2],['fuel','A',2],['repair','A',2],['gen','A',2]]){const e=await stage(type,zone,1,-3,alt);if(!e)continue;await shoot(type,{id:e.id});
   await cardShot(page,`card-${type}.png`)}
  /* a Dart waiting in deep space */
  {await place(page,4,1,2,{phase:'fire',shot:true});const d=(await find(page,'fighter')).sort((a,b)=>a.y-b.y)[0];await shoot('fighter',{id:d.id});await cardShot(page,'card-fighter.png')}
  /* the Skiff itself */
  {await place(page,4,3,2,{phase:'fire',shot:true});await shoot('ship',{ship:true});await cardShot(page,'card-skiff.png')}
  /* a homing rocket closing in near the Overmind */
  {const id=await page.evaluate(()=>{const A=__astroRush,S=A.S,Z=A.DBG.ZONE_Y;for(const q of S.ents)if(q.type==='fighter')q.alive=false;S.ship.x=4;S.ship.y=Z;S.ship.alt=1;S.plan=1;
    const m={type:'missile',fresh:true,x:4,y:Z+4,alt:2,id:S.nextId++,hp:1,alive:true,zone:'C'};S.ents.push(m);A.syncRP();A.refresh();return m.id});
   await shoot('missile',{id});await cardShot(page,'card-missile.png')}
  /* the Overmind's card */
  {const om=await page.evaluate(()=>{const A=__astroRush,o=A.overmind;o.shields=[1,3];o.down=[];return o.id});await page.evaluate(id=>__astroRush.setSel({id}),om);await sleep(1500);await cardShot(page,'card-overmind.png')}
  await browser.close()},
 /* a homing rocket closing in on the Skiff in the Overmind's arena, its course dotted. Its own shot at 1x since v0.36.2,
    when the 2x screenshot timed out on swiftshader */
 async rocket(){const {browser,page}=await game();
  await page.click('#zV');await sleep(400);await page.click('#zIn');await page.click('#zIn');await page.click('#zV');await sleep(300);
  await page.evaluate(()=>{const A=__astroRush,S=A.S,Z=A.DBG.ZONE_Y;for(const q of S.ents)if(q.type==='fighter')q.alive=false;S.ship.x=4;S.ship.y=Z;S.ship.alt=1;S.plan=1;S.phase='move';S.thrust=S.left=S.roll=2;S.cf=[];
   S.ents.push({type:'missile',x:4,y:Z+3,alt:2,id:S.nextId++,hp:1,alive:true,zone:'C'});A.syncRP();A.refresh()});
  const p=await settle(page);await page.mouse.move(5,300);await sleep(1500);
  await shot(page,'om-rocket.jpg',around(p,900,600));await browser.close()},
 /* salvage canisters of all three kinds */
 async salvage(){const {browser,page}=await game({dpr:2});
  const ids=await page.evaluate(()=>{const A=__astroRush,S=A.S,y=A.DBG.OUTER_Y+4;for(const q of S.ents)if(q.type==='fighter')q.alive=false;S.ship.x=4;S.ship.y=y;S.ship.alt=1;S.plan=1;
   /* clear the hexes the canisters float over, so nothing stands in the picture's way */
   const hx=[[3,y+2],[4,y+3],[5,y+2]];for(const q of S.ents)if(q.alive&&hx.some(([x,yy])=>Math.abs(q.x-x)<=1&&Math.abs(q.y-yy)<=1))q.alive=false;
   const k=[['shield',null],['perk','overcharge'],['fuel',null]];const out=hx.map(([x,yy],i)=>{const c={id:S.nextId++,x,y:yy,kind:k[i][0],perk:k[i][1],src:'turret',born:S.turn,left:2};S.salv.push(c);return c.id});
   A.syncRP();A.refresh();return out});
  const p=await settle(page);await sleep(1500);
  await shot(page,'salvage-board.jpg',around({x:p.x+40,y:p.y-110},1000,600),{css:true});
  await page.evaluate(id=>__astroRush.setSel({salv:id}),ids[1]);await sleep(1500);await cardShot(page,'card-salvage.png');await browser.close()},
 /* an amber hex beyond the outer wall's force field */
 async field(){const {browser,page}=await game();
  await page.evaluate(()=>{const A=__astroRush,S=A.S,Y=A.DBG.OUTER_Y;const gate=[...Array(9).keys()].filter(x=>!S.cells[Y][x].w);for(const q of S.ents)if(q.type==='fighter')q.alive=false;
   /* the spot in front of the gate with the most lit hexes past a force field, all at the Skiff's own altitude, so they
      stand clear of the wall */
   const past=()=>A.options().filter(q=>q.a===S.plan&&q.status==='zap'&&q.y>Y).length;let best=[-1];
   S.thrust=S.left=3;S.roll=3;
   for(const x of gate)for(const y of[Y-1,Y-2])for(const a of[1,2]){S.ship.x=x;S.ship.y=y;S.ship.alt=S.plan=a;const n=past();if(n>best[0])best=[n,x,y,a]}
   [,S.ship.x,S.ship.y,S.ship.alt]=best;S.plan=S.ship.alt;A.syncRP();A.refresh()});
  const p=await settle(page);const o=await page.evaluate(()=>{const o=__astroRush.options().filter(q=>q.a===__astroRush.S.plan&&q.status==='zap'&&q.y>__astroRush.DBG.OUTER_Y).sort((a,b)=>b.y-a.y)[0];return o&&[o.x,o.y]});
  if(o){const h=await page.evaluate(([x,y])=>__astroRush.cellScreen(x,y),o);await page.mouse.move(h.x,h.y);await sleep(1500)}
  await shot(page,'hazard-field.jpg',around({x:p.x+40,y:p.y-60},900,600));await browser.close()},
 /* the Somersault, caught at the top of its loop: animation frames run at a tenth of their speed while the loop plays
    and stops once the loop is half way round (upside down over the hex), for the shot */
 async somersault(){const {browser,page}=await game();
  await page.evaluate(()=>{const A=__astroRush,S=A.S;for(const q of S.ents)if(q.type==='fighter'&&q.y>4)q.alive=false;S.ship.x=4;S.ship.y=3;S.ship.alt=1;S.plan=1;S.phase='move';S.thrust=S.left=3;S.roll=3;A.syncRP();A.refresh()});
  const p=await settle(page);await page.mouse.move(5,300);
  const ok=await page.evaluate(()=>{const A=__astroRush,o=A.loopOpt();if(!o||!o.ok)return false;
   const raf=window.requestAnimationFrame.bind(window);let last=null,v=0;window.__cxRate=.1;window.requestAnimationFrame=cb=>raf(ts=>{if(last==null){last=ts;v=ts}v+=(ts-last)*window.__cxRate;last=ts;cb(v)});A.doMove(o);return true});
  if(!ok)throw new Error('no Somersault on offer');
  await page.waitForFunction(()=>{if(__astroRush.loopFx.k<.46)return false;window.__cxRate=0;return true},null,{timeout:20000,polling:'raf'});
  await shot(page,'flight-somersault.jpg',around({x:p.x,y:p.y-70},900,600));await browser.close()},
 /* the regions as you see them in play: the Skiff parked in each, the usual camera, no lit hexes (shot spent) */
 async board(){const {browser,page}=await game();const Z=await page.evaluate(()=>__astroRush.DBG);
  const view=async(name,x,y,alt,dy=-90,kill)=>{await page.evaluate(([x,y,alt,kill])=>{const A=__astroRush,S=A.S;if(kill)for(const q of S.ents)if(q.type==='fighter'&&q.y>A.DBG.OUTER_Y-2)q.alive=false;
    S.ship.x=x;S.ship.y=y;S.ship.alt=alt;S.plan=alt;S.cf=[];S.lance=[];S.phase='fire';S.shot=true;A.setSel(null);A.syncRP();A.refresh()},[x,y,alt,!!kill]);
   const p=await settle(page);await page.mouse.move(5,300);await sleep(900);await shot(page,name,around({x:p.x+60,y:p.y+dy},900,600))};
  await view('board-space.jpg',4,2,2,-120);
  await view('board-outer.jpg',4,Z.OUTER_Y-3,1,-110,true);
  await view('board-sector-a.jpg',4,Z.OUTER_Y+5,2,-120);
  await view('board-sector-b.jpg',4,Z.INNER_Y+5,2,-120);
  /* the Overmind's front at deck level (the Skiff must be in its arena: from outside, gas hides it), and the whole
     fortress from behind the launch pad, in free look */
  const park=(x,y)=>page.evaluate(([x,y])=>{const A=__astroRush,S=A.S;S.ship.x=x;S.ship.y=y;S.ship.alt=2;S.plan=2;A.syncRP();A.refresh()},[x,y]);
  await park(4,Z.ZONE_Y);await settle(page);
  await page.click('#zV');await sleep(400);await page.click('#zF');await sleep(600);await page.click('#ovl [data-close]').catch(()=>{});await sleep(300);await page.mouse.move(5,300);
  const look=async(name,t,az,el,d,clip)=>{await page.evaluate(F=>__astroRush.freeLook({t:[F[0],0,F[1]],az:F[2],el:F[3],d:F[4]}),[t[0],-t[1],az,el,d]);await sleep(2200);await shot(page,name,clip)};
  const wide={x:0,y:56,width:1400,height:788};
  await look('om-front.jpg',[4.5,Z.SPIRE_Y-1.2],.25,.3,7.5,wide);
  await park(4,1);
  await look('board-overview.jpg',[4.5,Z.L/2],1.2,.5,46,wide);
  await browser.close()},
};
/* the Gatekeeper: its arena with plasma flares up and its next lines marked, a close-up and card, its fall, and the banked perk */
SHOTS.gatekeeper=async()=>{const {browser,page}=await game({dpr:2});
 const D=await page.evaluate(()=>{const D=__astroRush.DBG;return{A0:D.ARENA_Y0,KY:D.KEEP_Y}});
 const park=(x,y,alt)=>page.evaluate(([x,y,alt])=>{const A=__astroRush,S=A.S,s=S.ship;for(const q of S.ents)if(['missile','fighter'].includes(q.type))q.alive=false;
  s.x=x;s.y=y;s.alt=alt;s.fuel=20;s.hull=4;S.shot=false;S.phase='move';S.thrust=S.left=3;S.roll=3;S.plan=alt;S.cf=[];A.syncRP();A.refresh()},[x,y,alt]);
 await park(3,D.A0+1,1);
 /* inside the arena: its edge force field stands behind the Skiff (v0.33.1) */
 await page.evaluate(A0=>__astroRush.raiseEdge(A0),D.A0);
 /* its turn: stomp, walk to near the middle of its row, then mark its next lines (v0.54.0) */
 await page.evaluate(async()=>{const A=__astroRush;A.S.posts=[];A.S.lance=A.lanceLines(2);Object.assign(A.keeper,{x:2,step:2});await A.keeperPhase();A.S.ship.hull=4;A.setAim('N');A.refresh()});
 let p=await settle(page);await page.mouse.move(5,300);await sleep(1500);
 const k=await page.evaluate(()=>__astroRush.screenOf(__astroRush.keeper.id));
 await shot(page,'gk-arena.jpg',around({x:(p.x+k.x)/2,y:(p.y+k.y)/2+20},1040,585),{css:true});
 /* its right crystal destroyed: two lines left, and flares that burn two turns (v0.54.0) */
 await page.evaluate(async()=>{const A=__astroRush;A.S.posts=[];A.S.lance=A.lanceLines(3).filter(l=>l.d!=='SE');Object.assign(A.keeper,{x:3,step:3,gems:['SW','S'],hp:2,sh:0});await A.keeperPhase();A.S.ship.hull=4;A.setAim('N');A.refresh()});
 await settle(page);await sleep(1500);await page.evaluate(()=>{document.getElementById('zV').style.visibility='hidden'});{const c=await page.evaluate(()=>__astroRush.cellScreen(4,__astroRush.DBG.KEEP_Y-2));await shot(page,'gk-wounded.jpg',around(c,1040,585),{css:true})}await page.evaluate(()=>{document.getElementById('zV').style.visibility=''});
 await page.evaluate(()=>{Object.assign(__astroRush.keeper,{gems:['SW','S','SE'],hp:3});__astroRush.S.lance=[];__astroRush.S.posts=[];__astroRush.refresh()});await sleep(900);
 /* its card (the close-up is the portraits shot) */
 await page.evaluate(()=>{const A=__astroRush;A.S.shot=true;A.S.phase='fire';A.refresh();A.setSel({id:A.keeper.id})});await sleep(400);
 await page.evaluate(()=>document.getElementById('uport').click());await settle(page,await page.evaluate(()=>__astroRush.keeper.id));await sleep(1400);
 await cardShot(page,'card-keeper.png');
 await page.evaluate(()=>__astroRush.setSel(null));
 /* one crystal left, shot from straight below it: the fall; catch the wall sinking */
 await park(await page.evaluate(()=>__astroRush.keeper.x),D.A0+1,1);await page.evaluate(()=>{__astroRush.S.lance=[];Object.assign(__astroRush.keeper,{gems:['S'],hp:1,sh:0})});await settle(page);
 {await page.evaluate(()=>{const A=__astroRush;A.S.shot=false;A.S.phase='move';A.setAim('N');A.clearRolls();A.forceRolls(6);A.refresh()});
  const f=page.evaluate(()=>__astroRush.doFire());
  await page.waitForFunction(()=>__astroRush.cine.on,null,{timeout:15000});await sleep(Number(process.env.SINK_MS||4400));
  await shot(page,'gk-fall.jpg',{x:0,y:110,width:1040,height:585},{css:true});
  await page.keyboard.press('Space');await f}
 await page.waitForFunction(()=>!__astroRush.busy&&!__astroRush.cine.on,null,{timeout:60000});
 /* the banked perk in the Perk row */
 await page.evaluate(()=>{const A=__astroRush;A.S.bank={k:'deflector'};A.S.perk=null;A.S.phase='move';A.refresh()});await sleep(500);
 const r=await rect(page,'#panel .status');await shot(page,'gk-banked.png',{x:r.x-2,y:r.y-12,width:r.width+4,height:r.height+14});
 await browser.close()};
/* the checkpoint after the Gatekeeper (v0.44.0): a forced hit on a Gatekeeper with one crystal left, then the Skiff downed in Sector B,
   so the DEFEAT banner leads with Continue (as tools/tests/checkpoint.js stages it; no gameplay) */
SHOTS.checkpoint=async()=>{const {browser,page}=await game();
 await page.evaluate(()=>__astroRush.setOpt('motion',true));
 await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG;
  for(const q of S.ents)if(['missile','fighter','turret','flak'].includes(q.type)&&q.y<D.INNER_Y)q.alive=false;
  s.x=4;s.y=D.ARENA_Y0+1;s.alt=1;s.fuel=9;s.hull=2;S.shot=false;S.phase='move';S.thrust=3;S.plan=1;S.cf=[];S.lance=[];A.syncRP();
  Object.assign(A.keeper,{gems:['S'],hp:1});A.setAim('N');A.clearRolls();A.forceRolls(6);A.refresh();await A.doFire()});
 await page.waitForFunction(()=>__astroRush.S.phase==='move'&&!__astroRush.busy,null,{timeout:20000});
 await page.evaluate(()=>__astroRush.setOpt('motion',false));
 await page.evaluate(()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG;s.x=4;s.y=D.INNER_Y+6;s.alt=1;A.syncRP();s.hull=0;A.refresh();
  endVoyage(false,'Your Skiff was blasted out of the sky.')});
 await page.waitForFunction(()=>!document.querySelector('#defeat').hidden,null,{timeout:15000});await sleep(9000);await page.mouse.move(5,300);
 const g=await rect(page,'#dftGo');
 await shot(page,'missions-continue.jpg',around({x:g.x+g.width/2,y:g.y+g.height/2-170},1040,585),{css:true});await browser.close()};
/* every piece alone on the box art's backdrop (the sunset, the neon hex deck), so it's clear what a page is about:
   rendered by the game (__astroRush.unitArt), not staged on a busy board */
SHOTS.portraits=async()=>{const {browser,page}=await open({});
 for(const[type,name]of[['ship','unit-skiff.jpg'],['fighter','unit-fighter.jpg'],['turret','unit-turret.jpg'],['flak','unit-flak.jpg'],['radar','unit-radar.jpg'],
  ['fuel','unit-fuel.jpg'],['repair','unit-repair.jpg'],['gen','unit-gen.jpg'],['missile','unit-missile.jpg'],['keeper','gk-unit.jpg']]){
  const url=await page.evaluate(t=>__astroRush.unitArt(t,800,600,{quality:.88}),type);
  fs.writeFileSync(path.join(IMG,name),Buffer.from(url.split(',')[1],'base64'));console.log('  wrote',name)}
 await browser.close()};
/* the unit card, at the page's own pixel ratio (the units and salvage shots open at 2x, so cards are crisp) */
async function cardShot(page,name){await sleep(300);const r=await rect(page,'#ucard');if(!r.width){console.log('  no unit card for',name);return}
 await shot(page,name,{x:r.x-2,y:r.y-2,width:r.width+4,height:r.height+4})}

(async()=>{
 const {browser,page,errors}=await open({});const F=await facts(page);await browser.close();
 console.log('codex: game version',F.version);
 let {problems,changed}=pages(F);
 if(!PAGES){const names=want.length?want:Object.keys(SHOTS);for(const n of names){if(!SHOTS[n]){console.log('no shot named',n);continue}console.log('shot',n);await SHOTS[n]()}
  ({problems,changed}=pages(F))}
 console.log(CHECK?`checked ${CHAPTERS.length} pages: ${problems.length?'problems below':'all in step'}`:'pages updated:',CHECK?'':changed);
 if(problems.length){console.log(problems.join('\n'));if(CHECK)process.exit(1)}
 console.log('errors',errors);
})();
