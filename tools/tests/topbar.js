// The top bar (v0.20.0): level, game type, turn and thrust-remaining pips, the three-step phase tracker, and the
// menu (Settings, Rules, Restart level, New game), the sliding pill and the View button. Also checks that the old HUD pieces are gone from the side panel.
// node topbar.js
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open();const out={},fail=[];const ok=(c,m)=>{if(!c)fail.push(m)};
 await start(page,'solo');await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move',null,{timeout:20000});
 const bar=()=>page.evaluate(()=>({lvl:document.getElementById('lvlV').textContent,mode:document.getElementById('modeLbl').textContent,turn:document.getElementById('turn').textContent,
  pips:[...document.querySelectorAll('#tBar i')].map(i=>i.className.trim()||'-').join(' '),val:document.getElementById('tVal').textContent,
  steps:[...document.querySelectorAll('#steps .step')].map(s=>s.dataset.s+(s.classList.contains('on')?':on':s.classList.contains('done')?':done':'')).join(' ')}));
 await page.evaluate(()=>{const A=__astroRush,S=A.S;S.thrust=S.left=4;S.roll=4;A.refresh()});
 out.move=await bar();
 ok(out.move.lvl==='01'&&out.move.mode==='Solo mission'&&out.move.turn==='1','level, mode and turn');
 ok(out.move.pips==='on on on on - -'&&out.move.val==='4/4','four lit pips of six, 4/4');
 ok(out.move.steps==='move:on fire enemy','move step lit');
 /* a move spends the thrust: the pips go to spent and the tracker moves on to Shoot with Move done */
 await page.evaluate(async()=>{const A=__astroRush,o=A.options().filter(o=>o.cost===2)[0];await A.doMove(o)});
 await page.waitForFunction(()=>!__astroRush.busy,null,{timeout:20000});
 out.afterMove=await bar();
 ok(/^spent spent spent spent - -$/.test(out.afterMove.pips)&&out.afterMove.val==='0/4','pips spent after the move');
 ok(out.afterMove.steps==='move:done fire:on enemy'||out.afterMove.steps==='move:done fire:done enemy:on','tracker after the move');
 /* the old side-panel readouts are gone */
 out.panel=await page.evaluate(()=>({turn:!!document.querySelector('#panel #turn'),thrust:!!document.getElementById('tDie'),om:!!document.getElementById('omRow'),steps:!!document.querySelector('#panel .step'),title:!!document.querySelector('.top h1:not(.sr)')}));
 ok(!Object.values(out.panel).some(Boolean),'old HUD pieces removed');
 /* the menu: opens, Escape closes it, Restart level asks first and then restarts the same fortress */
 await page.click('#menuBtn');out.menu=await page.evaluate(()=>[...document.querySelectorAll('#menuList button')].map(b=>b.textContent.trim()));
 ok(out.menu.join('|')==='Settings|Rules|Debug view`|Restart level|New game','menu items (Debug view only with ?debug)');
 await page.keyboard.press('Escape');out.closed=await page.evaluate(()=>document.getElementById('menuList').hidden);ok(out.closed,'Escape closes the menu');
 const seed=await page.evaluate(()=>{const S=__astroRush.S;S.score=999;S.ship.fuel=3;return S.seed});
 await page.click('#menuBtn');await page.click('#restartBtn');out.ask=await page.evaluate(()=>document.querySelector('#modal h2').textContent);ok(out.ask==='Restart Level 1?','restart asks first');
 await page.click('#modal [data-restart]');await page.waitForFunction(()=>__astroRush.S.phase==='move'&&!__astroRush.busy,null,{timeout:20000});
 out.restarted=await page.evaluate(()=>{const S=__astroRush.S;return{same:S.seed,score:S.score,fuel:S.ship.fuel,turn:S.turn,y:S.ship.y}});
 ok(out.restarted.same===seed&&out.restarted.score===0&&out.restarted.fuel>3&&out.restarted.turn===1,'restart: same fortress from the start');
 /* the View button: the zoom, center and free-look buttons hide behind it, slide out when it's pressed, and it becomes a back button */
 const vis=()=>page.evaluate(()=>['zIn','zOut','zC','zF'].map(id=>getComputedStyle(document.getElementById(id)).visibility).join(' '));
 out.viewClosed=await vis();await page.click('#zV');await page.waitForTimeout(700);out.viewOpen=await vis();
 out.viewLabel=await page.evaluate(()=>document.getElementById('zV').getAttribute('aria-label'));await page.click('#zC');await page.click('#zV');await page.waitForTimeout(700);out.viewClosedAgain=await vis();
 ok(out.viewClosed==='hidden hidden hidden hidden'&&out.viewOpen==='visible visible visible visible'&&out.viewClosedAgain==='hidden hidden hidden hidden'&&out.viewLabel==='Hide view controls','View button shows and hides the view controls');
 /* the sliding pill sits under the current step */
 out.pill=await page.evaluate(()=>{const p=document.getElementById('pslide'),on=document.querySelector('.step.on');return on?Math.abs(p.offsetLeft-on.offsetLeft)<=1&&Math.abs(p.offsetWidth-on.offsetWidth)<=1:null});
 ok(out.pill!==false,'pill under the current step');
 /* two pilots and the cadet run name themselves in the bar */
 await page.evaluate(()=>__astroRush.newGame(2));await page.waitForFunction(()=>__astroRush.S.phase==='move',null,{timeout:20000});out.duo=(await bar()).mode;ok(out.duo==='Pilot 1 of 2','duo label');
 await page.evaluate(()=>__astroRush.newTraining());await page.waitForFunction(()=>__astroRush.S.phase==='move',null,{timeout:20000});const t=await bar();out.train=t.lvl+' '+t.mode;ok(out.train==='00 Cadet run','cadet label');
 out.pass=!fail.length;out.fail=fail;console.log(JSON.stringify(out,null,1));console.log('errors',errors);await browser.close()})();
