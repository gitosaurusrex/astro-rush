// The Skiff banks and pitches in flight (v0.30.0): node attitude.js
// A column change banks the Skiff into the turn (right wing down to the right), steeper the more columns in a row; a
// climb pitches the nose up and a dive down, steeper for more levels; it is level again once the move is over. The
// Somersault keeps its own loop, Reduce motion keeps the Skiff level, free look freezes the attitude with the move, and
// on Fast the bank still builds within the shorter steps. Uses a paused page clock so each sample lands at a set time.
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open({clock:true});
 await start(page,'solo');
 await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move');
 const out={},fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
 // the plan, without the board
 out.plan=await page.evaluate(()=>{const P=__astroRush.attPlan,r=v=>+v.toFixed(2),f=t=>t.map(q=>[r(q.b),r(q.p),r(q.y)]);
  return{one:f(P([[2,9,1]],1,1)),three:f(P([[3,9,1],[4,10,1],[5,10,1]],2,1)),left:f(P([[1,9,1]],2,1)),
   climb2:f(P([[5,10,2],[5,10,3],[5,11,3]],5,1)),dive:f(P([[4,12,3],[3,12,3],[3,12,2],[3,12,1],[3,12,0]],5,3)),
   zig:f(P([[3,9,1],[2,10,1]],2,1)),gap:f(P([[3,9,1],[3,10,1],[3,11,1],[4,12,1]],2,1))}});
 const P=out.plan;
 ok(P.one[0][0]<-.4&&P.one[0][2]<0,'one column right banks right (negative roll) with a little yaw');
 ok(P.left[0][0]>.4,'one column left banks left');
 ok(P.three.every(q=>q[0]<P.one[0][0]-.3),'three columns in a row bank steeper and hold it');
 ok(P.climb2[0][1]>0&&P.climb2[1][1]===P.climb2[0][1]&&P.climb2[2][1]===0,'a 2-level climb pitches up over both levels, level on the next hex');
 ok(P.dive[2][1]<-.5&&P.dive[0][1]===0,'a 3-level dive pitches down steeper');
 ok(P.zig[0][0]<0&&P.zig[1][0]>0,'a zigzag rolls from one side to the other');
 ok(P.gap[0][0]===P.one[0][0]&&P.gap[1][0]===0&&P.gap[3][0]===P.one[0][0],'two straight hexes between column changes level out');
 // in the game
 const park=()=>page.evaluate(()=>{const A=__astroRush,S=A.S,s=S.ship;
  for(const q of S.ents)if(['missile','fighter','turret','flak','fuel','repair','radar'].includes(q.type))q.alive=false;
  for(let yy=7;yy<22;yy++)for(let xx=0;xx<A.DBG.W;xx++){S.cells[yy][xx].w=0;S.cells[yy][xx].f=0}
  s.x=2;s.y=8;s.alt=1;s.fuel=30;s.hull=4;S.shot=false;S.phase='move';S.thrust=S.left=6;S.plan=1;A.syncRP();A.refresh()});
 await page.clock.pauseAt(Date.now()+1000);
 const att=()=>page.evaluate(()=>{const a=__astroRush.att;return{bank:+a.bank.toFixed(2),pitch:+a.pitch.toFixed(2),yaw:+a.yaw.toFixed(2)}});
 const go=(x,y,a,pp)=>page.evaluate(([x,y,a,pp])=>{const A=__astroRush,S=A.S;S.plan=a;let o=A.options().find(o=>o.x===x&&o.y===y&&o.a===a);if(pp)o={...o,path:pp,cost:pp.length};A.doMove(o)},[x,y,a,pp||null]);
 const run=ms=>page.clock.runFor(ms);
 const settle=async()=>{for(let i=0;i<60;i++){await run(250);if(await page.evaluate(()=>!__astroRush.busy&&['move','fire'].includes(__astroRush.S.phase)))break}await run(600)};
 await park();await go(5,10,1,[[3,9,1],[4,10,1],[5,10,1]]);
 await run(150);out.three1=await att();await run(250);out.three2=await att();
 await settle();out.threeAfter=await att();
 ok(out.three1.bank<-.4&&out.three2.bank<-.7,'banks right during a 3-column move');ok(Math.abs(out.threeAfter.bank)<.02&&Math.abs(out.threeAfter.yaw)<.02,'level after the move');
 await park();await go(2,8,3);await run(220);out.climb=await att();await settle();out.climbAfter=await att();
 ok(out.climb.pitch>.3&&Math.abs(out.climb.bank)<.02,'climbing in place pitches the nose up, no bank');ok(Math.abs(out.climbAfter.pitch)<.02,'level after the climb');
 // free look mid-move: the attitude holds still while paused
 await park();await go(5,10,1,[[3,9,1],[4,10,1],[5,10,1]]);await run(100);
 const fl=await page.evaluate(()=>{document.getElementById('zF').click();return __astroRush.freeLook().on});
 if(fl){const b0=(await att()).bank;await run(400);const b1=(await att()).bank;out.flHold=[b0,b1];ok(b0===b1&&b0<-.2,'the bank holds still in free look');await page.evaluate(()=>document.getElementById('zF').click());await run(800);out.flAfter=await page.evaluate(()=>__astroRush.freeLook().on);ok(!out.flAfter,'Reset view leaves free look')}
 else out.flHold='free look not available mid-move';
 await settle();
 // the Somersault keeps its loop, level otherwise
 await park();await page.evaluate(()=>{__astroRush.doHold()});await run(300);out.loop=await att();
 ok(Math.abs(out.loop.bank)<.01&&Math.abs(out.loop.pitch)<.01,'the Somersault adds no bank or pitch');await settle();
 // Reduce motion: level the whole way
 await page.evaluate(()=>__astroRush.setOpt('motion',true));
 await park();await go(5,10,1,[[3,9,1],[4,10,1],[5,10,1]]);await run(300);out.rm=await att();
 ok(out.rm.bank===0&&out.rm.yaw===0,'Reduce motion keeps the Skiff level');await settle();
 await page.evaluate(()=>__astroRush.setOpt('motion',false));
 // Fast: the bank still builds within the shorter steps
 await page.evaluate(()=>__astroRush.setOpt('speed','fast'));
 await park();await go(5,10,1,[[3,9,1],[4,10,1],[5,10,1]]);await run(150);out.fast=await att();
 ok(out.fast.bank<-.7,'on Fast the bank builds as quickly');await settle();out.fastAfter=await att();ok(Math.abs(out.fastAfter.bank)<.02,'level after a Fast move');
 await page.evaluate(()=>__astroRush.setOpt('speed','normal'));
 out.pass=!fails.length;out.fails=fails;console.log(JSON.stringify(out,null,1));console.log('errors',errors);await browser.close();process.exit(fails.length||errors.length?1:0)})();
