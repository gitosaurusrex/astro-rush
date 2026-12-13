// Perks count uses, not turns (v0.37.0). Jumps straight to each state (no gameplay): the board in front of the Skiff is
// cleared, pieces are placed where a check needs them and every roll is forced. Checks: flying through a perk canister
// starts Overcharge with 3 shots and the Perk row says "3 shots left"; turns with nothing to shoot don't use it; each
// shot (hit or miss) uses one and the last says "used up"; Targeting lock the same; Ghost signal uses one per turn that
// turrets fire at you (two turrets in one turn = one) and none on a quiet turn; Cold burn uses one per thrust roll and
// none on the turn you pick it up; Deflector waits any number of turns, then absorbs a hit; the banked perk starts with
// its full uses. Since v0.40.0: a different perk met mid-move asks Keep / Activate in the ACTION pop-up (Escape keeps and
// leaves the canister, a stray click or key doesn't answer), the same perk tops up, and Use on the bank asks too.
// SHOT=<prefix> saves the Perk row. node perks.js
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open();await start(page,'solo');const fail=[];const ok=(c,m)=>{if(!c)fail.push(m)};
 const out=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,r={},$=id=>document.getElementById(id);
  const idle=async()=>{while(A.busy||(S.phase!=='move'&&S.phase!=='fire')){if(S.phase==='over')return;await new Promise(q=>setTimeout(q,30))}};
  const row=()=>({hidden:$('perkRow').hidden,name:$('perkName').textContent,left:$('perkLeft').textContent,pips:$('perkPips').children.length,lit:[...$('perkPips').children].filter(i=>!i.className).length});
  const perk=()=>S.perk&&{k:S.perk.k,left:S.perk.left};
  /* a quiet board: nothing alive but the bosses; pieces are moved in where a check wants them */
  const spare=S.ents.filter(e=>e.type==='turret');
  const quiet=()=>{for(const e of S.ents)if(e.type!=='overmind'&&e.type!=='keeper')e.alive=false;S.cf=[];S.salv=[];A.syncRP();A.refresh()};
  const put=(i,x,y)=>{const e=spare[i];e.x=x;e.y=y;e.hp=1;e.alive=true;A.syncRP();return e};
  const place=(x,y,alt)=>{s.x=x;s.y=y;s.alt=alt;s.hull=4;s.fuel=20;S.plan=alt};
  /* end the turn from either step: Hold fire / End turn runs the enemy phase and the next thrust roll */
  const endTurn=async(...rolls)=>{await idle();A.clearRolls();A.forceRolls(...rolls,3);if(S.phase==='move'){S.phase='fire';A.refresh()}await A.doHold();await idle()};
  const fire=async(v,...more)=>{await idle();S.phase='fire';S.shot=false;A.refresh();A.setAim('N');A.clearRolls();A.forceRolls(v,...more,3);await A.doFire();await idle()};
  await idle();quiet();place(4,4,0);
  /* 1. Overcharge from a canister in the hex in front */
  A.dropAt(4,5,'perk','overcharge');A.refresh();S.phase='move';S.thrust=S.left=2;A.refresh();
  const mv=A.options().find(o=>o.x===4&&o.y===5&&o.a===0);await A.doMove(mv);await idle();
  r.pick={perk:perk(),row:row()};
  /* three quiet turns: nothing to shoot, nothing used */
  await endTurn();await endTurn();await endTurn();r.quiet3={perk:perk(),turn:S.turn};
  /* three shots at a turret 5 rows out (only Overcharge reaches it): hit, miss, hit */
  const t=put(0,s.x,s.y+5);r.lz=A.laser().e===t;
  await fire(6);r.shot1={perk:perk(),row:row(),dead:!t.alive};
  put(0,s.x,s.y+5);await fire(1);r.shot2={perk:perk(),row:row()};
  put(0,s.x,s.y+5);await fire(6);r.shot3={perk:perk(),hidden:$('perkRow').hidden,log:/Overcharge used up/.test(document.body.textContent)};
  /* 2. Targeting lock: a miss still uses a shot */
  quiet();place(4,6,0);S.perk={k:'lock',left:A.SALVAGE.perkUses.lock};A.refresh();
  put(0,4,8);await fire(1);r.lock={perk:perk(),row:row()};
  /* 3. Ghost signal: two turrets in reach fire in one enemy turn = one use; a quiet turn uses none */
  quiet();place(4,8,1);S.perk={k:'ghost',left:A.SALVAGE.perkUses.ghost};A.refresh();
  put(0,3,9);put(1,5,9);await endTurn(1,1);r.ghost1={perk:perk(),row:row(),hull:s.hull};
  spare[0].alive=spare[1].alive=false;A.syncRP();await endTurn();r.ghost2={perk:perk()};
  /* 4. Cold burn: none on the turn it's picked up (the roll came first), then one per roll, +1 on each */
  quiet();place(4,10,0);S.perk={k:'coldburn',left:A.SALVAGE.perkUses.coldburn};A.refresh();
  await endTurn(2);r.cb1={perk:perk(),thrust:S.thrust,roll:S.roll,bonusPip:!!document.querySelector('#tBar .bonus')};
  await endTurn(4);r.cb2={perk:perk(),thrust:S.thrust,roll:S.roll};
  /* 5. Deflector: waits out quiet turns, then absorbs a turret's hit */
  quiet();place(4,12,1);S.perk={k:'deflector',left:A.SALVAGE.perkUses.deflector};A.refresh();r.defRow=row();
  await endTurn();await endTurn();await endTurn();await endTurn();r.def4={perk:perk()};
  put(0,4,13);await endTurn(6);r.defHit={perk:perk(),hull:s.hull};
  /* 6. the banked perk starts with its full uses */
  quiet();S.perk=null;S.bank={k:'lock'};A.refresh();await idle();A.useBank();r.bankLock={perk:perk(),row:row()};
  S.perk=null;S.bank={k:'deflector'};A.refresh();A.useBank();r.bankDef={perk:perk(),row:row()};
  /* 7. a different perk running asks Keep / Activate (v0.40.0): the move waits on the canister's hex until you pick */
  const ask=async()=>{for(let i=0;i<200&&!A.perkAsk;i++)await new Promise(q=>setTimeout(q,20));const el=$('choice');
   return{ask:A.perkAsk,open:!el.hidden,head:el.querySelector('small').textContent,lines:[...el.querySelectorAll('button')].map(b=>b.textContent),cls:[...el.querySelectorAll('button')].map(b=>b.className),phase:S.phase,at:[s.x,s.y]}};
  const esc=()=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  const fly=(x,y)=>{S.phase='move';S.thrust=S.left=2;A.refresh();return A.doMove(A.options().find(o=>o.x===x&&o.y===y&&o.a===s.alt))};
  quiet();S.bank=null;place(4,14,0);S.perk={k:'overcharge',left:2};const cid=A.dropAt(4,15,'perk','lock');A.refresh();
  let mv7=fly(4,15);r.ask1=await ask();r.dump=(A.debugDump?A.debugDump():'').split('\n').find(l=>/ASKING|phase /.test(l))||'';
  /* a click elsewhere on the board doesn't close it, game keys don't act; Escape keeps */
  document.querySelector('canvas').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));r.ask1b=!!A.perkAsk;
  document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'f',bubbles:true}));r.ask1f={ask:!!A.perkAsk,shot:S.shot};
  esc();await mv7;await idle();r.keep={perk:perk(),can:S.salv.some(c=>c.id===cid),open:!$('choice').hidden,log:/Kept Overcharge; the Targeting lock canister stays at/.test(document.body.textContent)};
  /* back behind it (as All Range Mode allows) and Activate: the new perk starts with its full uses, the canister is gone */
  place(4,14,0);mv7=fly(4,15);r.ask2=await ask();$("choice").querySelectorAll("button")[1].click();await mv7;await idle();
  r.take={perk:perk(),can:S.salv.some(c=>c.id===cid),row:row(),log:/Targeting lock, 3 shots \(replaces Overcharge\)/.test(document.body.textContent)};
  /* the same perk asks nothing and tops it up */
  S.perk.left=1;place(4,16,0);A.dropAt(4,17,'perk','lock');await fly(4,17);await idle();r.same={perk:perk(),ask:A.perkAsk,row:row()};
  /* the banked perk: Use with another perk running asks too; Keep leaves it in the bank */
  S.perk={k:'ghost',left:2};S.bank={k:'deflector'};S.phase='move';A.refresh();let ub=A.useBank();r.bank1=await ask();
  A.answerPerk(false);await ub;r.bankKeep={perk:perk(),bank:S.bank&&S.bank.k,busy:A.busy};
  ub=A.useBank();await ask();A.answerPerk(true);await ub;r.bankTake={perk:perk(),bank:S.bank,row:row()};
  return r});
 const U={overcharge:3,lock:3,ghost:3,coldburn:3,deflector:1};
 ok(out.pick.perk&&out.pick.perk.k==='overcharge'&&out.pick.perk.left===3,'a perk canister starts Overcharge with 3 shots');
 ok(!out.pick.row.hidden&&out.pick.row.left==='3 shots left'&&out.pick.row.pips===3&&out.pick.row.lit===3,'the Perk row shows 3 pips and "3 shots left"');
 ok(out.quiet3.perk&&out.quiet3.perk.left===3,'three turns with nothing to shoot use none of it');
 ok(out.lz,'Overcharge reaches the turret 5 rows out');
 ok(out.shot1.perk.left===2&&out.shot1.row.left==='2 shots left'&&out.shot1.row.lit===2&&out.shot1.dead,'a hit uses one shot');
 ok(out.shot2.perk&&out.shot2.perk.left===1&&out.shot2.row.left==='1 shot left','a miss uses one shot too');
 ok(!out.shot3.perk&&out.shot3.hidden&&out.shot3.log,'the third shot uses it up: the row hides and the log says so');
 ok(out.lock.perk&&out.lock.perk.left===2,'Targeting lock: a missed shot uses one');
 ok(out.ghost1.perk&&out.ghost1.perk.left===2&&out.ghost1.row.left==='2 volleys left','Ghost signal: two turrets firing in one turn use one volley');
 ok(out.ghost2.perk&&out.ghost2.perk.left===2,'Ghost signal: a turn with no turret fire uses none');
 ok(out.cb1.perk&&out.cb1.perk.left===3&&out.cb1.thrust===out.cb1.roll+1&&out.cb1.bonusPip,'Cold burn: +1 on the next roll, and the pick-up turn used none');
 ok(out.cb2.perk&&out.cb2.perk.left===2&&out.cb2.thrust===out.cb2.roll+1,'Cold burn: each roll uses one');
 ok(out.defRow.left==='until hit'&&out.defRow.pips===1,'Deflector shows one pip and "until hit"');
 ok(out.def4.perk&&out.def4.perk.k==='deflector','Deflector lasts through four quiet turns');
 ok(!out.defHit.perk&&out.defHit.hull===4,'Deflector absorbs the turret hit and ends');
 ok(out.bankLock.perk&&out.bankLock.perk.left===U.lock&&out.bankLock.row.left==='3 shots left','the banked perk starts with 3 shots');
 ok(out.bankDef.perk&&out.bankDef.perk.left===U.deflector&&out.bankDef.row.left==='until hit','a banked Deflector waits for a hit');
 const K=out.ask1;
 ok(K.open&&K.head==='Action'&&K.phase==='anim'&&K.at[0]===4&&K.at[1]===15,'flying into a different perk opens the ACTION pop-up with the Skiff on the canister, mid-move');
 ok(K.lines[0]==='Keep Overcharge2 shots left · leave the canister'&&K.lines[1]==='Activate Targeting lock now3 shots · Overcharge ends'&&K.cls[1]==='pk','its options read Keep Overcharge (2 shots left) and Activate Targeting lock now (3 shots, Overcharge ends)');
 ok(/ASKING Keep Overcharge or Activate Targeting lock now/.test(out.dump),'the debug view header says what the game is asking: '+out.dump.slice(-80));
 ok(out.ask1b&&out.ask1f.ask&&!out.ask1f.shot,'a click elsewhere or a game key leaves it open');
 ok(out.keep.perk.k==='overcharge'&&out.keep.perk.left===2&&out.keep.can&&!out.keep.open&&out.keep.log,'Escape keeps Overcharge, the canister stays on its hex and the log says so');
 ok(out.ask2.open&&out.take.perk.k==='lock'&&out.take.perk.left===3&&!out.take.can&&out.take.row.name==='Targeting lock'&&out.take.log,'Activate starts Targeting lock with 3 shots and takes the canister');
 ok(out.same.perk.k==='lock'&&out.same.perk.left===3&&!out.same.ask,'the same perk asks nothing and tops up to 3 shots');
 ok(out.bank1.open&&out.bank1.lines[0]==='Keep Ghost signal2 volleys left · Deflector stays banked'&&out.bank1.lines[1]==='Activate Deflector nowuntil it absorbs a hit · Ghost signal ends','Use on the banked perk asks while another perk runs');
 ok(out.bankKeep.perk.k==='ghost'&&out.bankKeep.bank==='deflector'&&!out.bankKeep.busy,'Keep leaves the banked perk in the bank');
 ok(out.bankTake.perk.k==='deflector'&&!out.bankTake.bank,'Activate starts the banked perk');
 if(process.env.SHOT){await page.evaluate(()=>{const A=__astroRush,S=A.S;S.bank=null;S.perk={k:'overcharge',left:2};A.refresh()});
  const el=await page.$('#perkRow');await el.screenshot({path:process.env.SHOT+'perk-row.png'})}
 console.log(JSON.stringify({...out,fail},null,1));console.log('errors',JSON.stringify(errors));
 await browser.close();process.exit(fail.length||errors.length?1:0)})();
