// Flies whole missions in the real game with the autopilot bot (autopilot.js) and checks that every action it picks is
// one the game accepts: each move it asks for is among the game's own options, each shot has a target on its line.
// It also checks the bot's model against the game: before each of the Overmind's responses it predicts where every Dart
// and homing rocket will fly (their flight is fixed), and any that the game puts elsewhere is listed under drift.
//   node autopilot.js [missions] [level]      e.g. node autopilot.js 2 1
// THROTTLE=4 slows the page's CPU 4x through the DevTools protocol (roughly a mid-range phone) for the think times.
// Prints each mission's result, the bot's think time per turn, and any refused action or drift ([] means none).
const {open,start}=require('./lib');
const n=+(process.argv[2]||1),level=+(process.argv[3]||1);
(async()=>{const out=[];let allErrors=[];
 for(let m=0;m<n;m++){
  const {browser,page,errors}=await open({});
  if(process.env.THROTTLE){const c=await page.context().newCDPSession(page);await c.send('Emulation.setCPUThrottlingRate',{rate:+process.env.THROTTLE})}
  await page.waitForFunction(()=>window.AstroAutopilot&&window.__astroRush.rules,null,{timeout:15000});
  await start(page,'solo');
  const res=await page.evaluate(async(level)=>{const A=__astroRush,sleep=ms=>new Promise(r=>setTimeout(r,ms));
   /* Die rolls Off and Fast speed: the dice and the rules are the same, the pauses between them shorter */
   A.setOpt('dice','off');A.setOpt('speed','fast');
   const ap=AstroAutopilot.create(A.rules),think=[],bad=[],drift=[],acts={fire:0,move:0,hold:0,somersault:0,perk:0,end:0,keep:0,activate:0};let turnMs=0,lastTurn=A.S.turn,pred=null,checked=0,usingBank=false;
   /* the Keep or Activate now question (a second perk while one runs) pops up mid-move or on Use: answer it as the bot would */
   const asker=setInterval(()=>{const S=A.S;if(!A.perkAsk())return;
    const c=!usingBank&&S.salv.find(q=>q.kind==='perk'&&!q.bank&&q.x===S.ship.x&&q.y===S.ship.y),k=c?c.perk:S.bank&&S.bank.k;
    if(!k){bad.push(`T${S.turn}: a perk question with no new perk in sight`);A.answerPerk(false);return}
    const go=ap.choosePerk(S,k);acts[go?'activate':'keep']++;A.answerPerk(go)},30);
   for(let guard=0;guard<6000;guard++){const S=A.S;
    if(S.phase==='over')break;
    if(A.busy||S.phase==='roll'||S.phase==='anim'){await sleep(40);continue}
    if(S.turn!==lastTurn){think.push(+turnMs.toFixed(1));turnMs=0;lastTurn=S.turn;
     if(pred){for(const p of pred){const e=S.ents.find(q=>q.id===p.id);if(!e||!e.alive)continue;checked++;   // a dead one may have been shot
       if(!p.alive||e.x!==p.x||e.y!==p.y||e.alt!==p.alt)drift.push(`T${S.turn-1} ${p.type} ${p.id}: model ${p.alive?p.x+','+p.y+' ALT '+p.alt:'gone'}, game ${e.x},${e.y} ALT ${e.alt}; Skiff predicted at ${pred.at}, flew to ${S.ship.x},${S.ship.y} ALT ${S.ship.alt}`)}}
     pred=null}
    const act=ap.decide(S,{level});turnMs+=act.ms;acts[act.type]=(acts[act.type]||0)+1;
    /* the actions that end the turn: anything in the fire step, or the move once the shot is spent */
    if(S.phase==='fire')pred=ap.predictAir(S);else if(S.shot&&act.type!=='fire')pred=ap.predictAir(S,{x:act.x,y:act.y,a:act.a,loop:act.type==='somersault'});
    if(pred&&!pred.at){pred.at=S.phase==='fire'?`${S.ship.x},${S.ship.y} ALT ${S.ship.alt}`:`${act.x},${act.y} ALT ${act.a}`}
    if(act.type==='perk'){const b=S.bank;usingBank=true;await A.useBank();usingBank=false;if(S.bank===b){bad.push(`T${S.turn}: the game refused Use on the banked perk`);break}continue}   // press Use (or P)
    if(act.type==='fire'){if(A.arm(S.ship.y))A.setAim(act.dir);
     if(!A.canFire()){bad.push(`T${S.turn} ${S.phase}: no target on ${act.dir}`);if(S.phase==='fire'){await A.doHold();continue}break}
     await A.doFire();continue}
    if(S.phase==='move'&&act.type==='somersault'){const t0=S.turn,y0=S.ship.y;A.setPlanTo(S.ship.alt);await A.doHold();   // the Somersault shares the Hold position button
     if(S.phase==='move'&&S.turn===t0){bad.push(`T${S.turn}: the game refused the Somersault`);break}continue}
    if(S.phase==='move'){const o=A.options().find(o=>o.x===act.x&&o.y===act.y&&o.a===act.a);
     if(!o){bad.push(`T${S.turn}: the game has no move to ${act.x},${act.y} ALT ${act.a}`);break}
     A.setPlanTo(o.a);await A.doMove(o);continue}
    if(S.phase==='fire'){await A.doHold();continue}
    await sleep(40)}
   clearInterval(asker);const S=A.S,om=A.overmind;
   const kp=S.ents.find(e=>e.type==='keeper');
   return {won:S.won,turns:S.turn,hull:S.ship.hull,fuel:S.ship.fuel,row:S.ship.y+1,spiresLeft:om&&om.hp,gatekeeperDown:!!kp&&!kp.alive,score:S.score,acts,bad,drift,flightsChecked:checked,think}},level);
  const t=res.think.slice().sort((a,b)=>a-b);
  res.thinkMs={median:t[t.length>>1],max:t[t.length-1],mean:+(t.reduce((a,b)=>a+b,0)/Math.max(1,t.length)).toFixed(1)};delete res.think;
  out.push(res);allErrors=allErrors.concat(errors);
  console.log(JSON.stringify(res));
  await browser.close()}
 console.log('won',out.filter(r=>r.won).length,'of',out.length,'· refused actions',out.reduce((a,r)=>a+r.bad.length,0),'· flights checked',out.reduce((a,r)=>a+r.flightsChecked,0),'· drift',out.reduce((a,r)=>a+r.drift.length,0));
 console.log('errors',allErrors)})();
