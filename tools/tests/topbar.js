// The top bar (v0.20.0): level (just LEVEL since v0.30.0, no game type), turn and thrust-remaining pips, the three-step phase tracker, and the
// menu (Settings, Rules, About, Restart level, New game), the sliding pill and the View button. Also checks that the old HUD pieces are gone from the side panel,
// that (v0.40.2) the Overmind step stays lit for the whole enemy turn after Fire, End turn or a move made after firing,
// and (v0.30.0) the About dialog: the story, INSPO AND VIBES, the version and its release date matching CHANGELOG.md, and no inspiration line left in Rules.
// node topbar.js
const {open,start,ROOT}=require('./lib');const fs=require('fs'),path=require('path');
(async()=>{const {browser,page,errors}=await open();const out={},fail=[];const ok=(c,m)=>{if(!c)fail.push(m)};
 await start(page,'solo');await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move',null,{timeout:20000});
 const bar=()=>page.evaluate(()=>({lvl:document.getElementById('lvlV').textContent,label:document.querySelector('[data-tip=level] .tl').textContent,score:document.getElementById('pilotName').textContent,turn:document.getElementById('turn').textContent,
  pips:[...document.querySelectorAll('#tBar i')].map(i=>i.className.trim()||'-').join(' '),val:document.getElementById('tVal').textContent,
  steps:[...document.querySelectorAll('#steps .step')].map(s=>s.dataset.s+(s.classList.contains('on')?':on':s.classList.contains('done')?':done':'')).join(' ')}));
 await page.evaluate(()=>{const A=__astroRush,S=A.S;S.thrust=S.left=4;S.roll=4;A.refresh()});
 out.move=await bar();
 ok(out.move.lvl==='01'&&out.move.label==='Level'&&out.move.turn==='1','level (label just LEVEL) and turn');
 ok(out.move.pips==='on on on on - -'&&out.move.val==='4/4','four lit pips of six, 4/4');
 ok(out.move.steps==='move:on fire enemy','move step lit');
 /* a move spends the thrust: the pips go to spent and the tracker moves on to Attack with Move done */
 await page.evaluate(async()=>{const A=__astroRush,o=A.options().filter(o=>o.cost===2)[0];await A.doMove(o)});
 await page.waitForFunction(()=>!__astroRush.busy,null,{timeout:20000});
 out.afterMove=await bar();
 ok(/^spent spent spent spent - -$/.test(out.afterMove.pips)&&out.afterMove.val==='0/4','pips spent after the move');
 ok(out.afterMove.steps==='move:done fire:on enemy'||out.afterMove.steps==='move:done fire:done enemy:on','tracker after the move');
 /* v0.40.2: the Overmind step lights for the whole enemy turn, however the turn ends. Jumps straight to the fire step two hexes in
    front of an ion tower (no gameplay), with a forced miss and a forced hit back; each line the game logs records where the tracker
    and the pill were at that moment, so the tower's shot must be logged with Overmind lit. Before the fix the pill stayed on Attack (then called Shoot)
    after Fire, and slid back to Move on End turn and on a move made after firing. */
 await page.waitForFunction(()=>!__astroRush.busy,null,{timeout:20000});
 out.enemyTurn=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship;
  const idle=async()=>{while(A.busy||S.phase!=='move'&&S.phase!=='fire')await new Promise(r=>setTimeout(r,40))};
  const watch=()=>{const seen=[],Lg=S.log,u=Lg.unshift;Lg.unshift=function(e){const on=document.querySelector('#steps .step.on'),p=document.getElementById('pslide');
    seen.push({of:S.phase==='anim'?S.animOf:S.phase,on:on?on.dataset.s:'-',pill:!!on&&parseFloat(p.style.left)===on.offsetLeft,m:e.m});return u.apply(this,arguments)};
   return()=>{delete Lg.unshift;return seen}};
  const tw=S.ents.find(e=>e.type==='flak'&&e.alive&&e.y>=4);
  const setup=(ph,after)=>{S.ents.forEach(o=>{if(o!==tw&&o.alive&&o.x===tw.x&&o.y<tw.y&&o.y>=tw.y-3&&o.type!=='overmind')o.alive=false});
   s.x=tw.x;s.y=tw.y-2;s.alt=1;s.hull=4;s.fuel=16;S.shot=false;S.phase=ph;S.animOf=after;S.cf=[];S.plan=1;S.thrust=S.left=S.roll=2;A.refresh();A.setAim('N');A.clearRolls()};
  const r={};let w;
  /* Fire in the shoot step: the ray misses, then the tower fires back */
  await idle();setup('fire','fire');A.forceRolls(1,6);w=watch();await A.doFire();await idle();r.fire=w();
  /* End turn in the shoot step, after a move (the move left animOf at 'move') */
  await idle();setup('fire','move');A.forceRolls(6);w=watch();await A.doHold();await idle();r.endTurn=w();
  /* fire first in the move step, then move: the turn ends after the move */
  await idle();setup('move','move');A.forceRolls(1,6);w=watch();await A.doFire();
  await A.doMove(A.options().find(o=>o.cost===1&&o.a===s.alt)||A.options().find(o=>o.cost===1));await idle();r.shotThenMove=w();
  return r});
 for(const [k,seen] of Object.entries(out.enemyTurn)){const tower=seen.find(e=>/^Ion tower .* hits you/.test(e.m)),en=seen.filter(e=>e.of==='enemy');
  ok(tower&&tower.of==='enemy','enemy turn ('+k+'): the ion tower fires in the enemy turn');
  ok(en.length&&en.every(e=>e.on==='enemy'&&e.pill),'enemy turn ('+k+'): Overmind lit with the pill under it for every enemy action');
  ok(seen.filter(e=>e.of==='fire').every(e=>e.on==='fire'),'enemy turn ('+k+'): Attack lit while the ray fires')}
 out.enemyTurn=Object.fromEntries(Object.entries(out.enemyTurn).map(([k,v])=>[k,v.map(e=>`${e.of}>${e.on}${e.pill?'':' (pill off)'} | ${e.m}`)]));
 /* the old side-panel readouts are gone */
 out.panel=await page.evaluate(()=>({turn:!!document.querySelector('#panel #turn'),thrust:!!document.getElementById('tDie'),om:!!document.getElementById('omRow'),steps:!!document.querySelector('#panel .step'),title:!!document.querySelector('.top h1:not(.sr)')}));
 ok(!Object.values(out.panel).some(Boolean),'old HUD pieces removed');
 /* the menu: opens, Escape closes it, Restart level asks first and then restarts the same fortress */
 await page.click('#menuBtn');out.menu=await page.evaluate(()=>[...document.querySelectorAll('#menuList button:not([hidden])')].map(b=>b.textContent.trim()));
 ok(out.menu.join('|')==='Settings|Rules|About|Debug view`|Overmind playtest|Boss fight playtest|Restart level|New game','menu items (Debug view only with ?debug)');
 /* About: the story, the inspirations (Metroid included), and the version with its release date in the bottom-right corner */
 await page.click('#aboutItem');out.about=await page.evaluate(()=>{const m=document.getElementById('modal'),c=m.querySelector('p.credit.about'),v=c&&c.lastElementChild,r=v&&v.getBoundingClientRect(),mr=m.getBoundingClientRect();
  return{open:!document.getElementById('ovl').hidden,menuShut:document.getElementById('menuList').hidden,h:[...m.querySelectorAll('h2,h3')].map(h=>h.textContent),
   metroid:/Metroid/.test(m.textContent),nods:['StarCraft','Quake II','Star Fox 64','Tron','Vex Network'].every(n=>m.textContent.includes(n)),
   foot:v&&v.textContent,right:r?Math.round(mr.right-r.right):null,after:[...m.children].indexOf(c)===m.children.length-2}});
 const ver=fs.readFileSync(path.join(ROOT,'index.html'),'utf8').match(/const VERSION='([\d.]+)',RELEASED='(\d{4}-\d\d-\d\d)'/);
 const cl=fs.readFileSync(path.join(ROOT,'CHANGELOG.md'),'utf8');out.changelog=!!ver&&cl.includes(`## [${ver[1]}] - ${ver[2]}`);
 ok(out.about.open&&out.about.menuShut&&out.about.h.join('|')==='About|THE STORY SO FAR|INSPO AND VIBES','About opens with its sections');
 ok(out.about.metroid&&out.about.nods,'About lists every nod, Metroid included');
 ok(ver&&out.about.foot===`v${ver[1]} · ${new Date(ver[2]+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}`,'version and release date in the footer');
 ok(out.about.after&&out.about.right!==null&&out.about.right<60,'version sits at the bottom right, above the button');
 ok(out.changelog,'RELEASED matches the CHANGELOG heading for VERSION');
 await page.click('#modal [data-close]');await page.click('#rulesBtn');
 out.rules=await page.evaluate(()=>{const m=document.getElementById('modal');return{credit:!!m.querySelector('p.credit'),inspo:/Zaxxon|StarCraft|Quake|Star Fox|Tron/.test(m.textContent),codexLast:[...m.children].at(-2).classList.contains('codex')}});
 ok(!out.rules.credit&&!out.rules.inspo&&out.rules.codexLast,'Rules ends with Full codex, no inspiration line');
 await page.click('#modal [data-close]');
 await page.keyboard.press('Escape');out.closed=await page.evaluate(()=>document.getElementById('menuList').hidden);ok(out.closed,'Escape closes the menu');
 const seed=await page.evaluate(()=>{const S=__astroRush.S;S.score=999;S.ship.fuel=3;return S.seed});
 await page.click('#menuBtn');await page.click('#restartBtn');out.ask=await page.evaluate(()=>document.querySelector('#modal h2').textContent);ok(out.ask==='Restart Level 1?','restart asks first');
 await page.click('#modal [data-restart]');await page.waitForFunction(()=>__astroRush.S.phase==='move'&&!__astroRush.busy,null,{timeout:20000});
 out.restarted=await page.evaluate(()=>{const S=__astroRush.S;return{same:S.seed,score:S.score,fuel:S.ship.fuel,turn:S.turn,y:S.ship.y}});
 ok(out.restarted.same===seed&&out.restarted.score===0&&out.restarted.fuel>3&&out.restarted.turn===1,'restart: same fortress from the start');
 /* the View button: the zoom, center and free-look buttons hide behind it, slide out when it's pressed, and it becomes a back button */
 const vis=()=>page.evaluate(()=>['zIn','zOut','zC','zF'].map(id=>getComputedStyle(document.getElementById(id)).visibility).join(' '));
 const toggleView=async()=>{
  await page.click('#zV');
  await page.waitForFunction(()=>!document.getElementById('zbox').getAnimations({subtree:true}).length,null,{timeout:10000});
  return vis()};
 out.viewClosed=await vis();out.viewOpen=await toggleView();
 out.viewLabel=await page.evaluate(()=>document.getElementById('zV').getAttribute('aria-label'));await page.click('#zC');out.viewClosedAgain=await toggleView();
 ok(out.viewClosed==='hidden hidden hidden hidden'&&out.viewOpen==='visible visible visible visible'&&out.viewClosedAgain==='hidden hidden hidden hidden'&&out.viewLabel==='Hide view controls','View button shows and hides the view controls');
 /* the sliding pill sits under the current step */
 out.pill=await page.evaluate(()=>{const p=document.getElementById('pslide'),on=document.querySelector('.step.on');return on?Math.abs(p.offsetLeft-on.offsetLeft)<=1&&Math.abs(p.offsetWidth-on.offsetWidth)<=1:null});
 ok(out.pill!==false,'pill under the current step');
 /* the level readout stays just LEVEL for two pilots and the cadet run; the Score label still names the pilot */
 await page.evaluate(()=>__astroRush.newGame(2));await page.waitForFunction(()=>__astroRush.S.phase==='move',null,{timeout:20000});const d=await bar();out.duo=d.label+' / '+d.score;ok(out.duo==='Level / Pilot 1 score','duo label');
 await page.evaluate(()=>__astroRush.newTraining());await page.waitForFunction(()=>__astroRush.S.phase==='move',null,{timeout:20000});const t=await bar();out.train=t.lvl+' '+t.label;ok(out.train==='00 Level','cadet label');
 out.pass=!fail.length;out.fail=fail;console.log(JSON.stringify(out,null,1));console.log('errors',errors);await browser.close();if(fail.length||errors.length)process.exitCode=1})();
