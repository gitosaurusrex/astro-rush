// The boss fights without dice (v0.51.0). Every state is set directly; nothing is played to reach one. Checks the playtest
// links and settings, the rules (3 thrust and certain hits with no die rolled, shields that break, the Pylon clock, where
// rockets start, the Gatekeeper's silently rolled walk, its stomp, plasma flares, crystals and Pylon, the sector Pylons), what the panel, the scan card, the
// Rules sheet and the playtest form say, what Targeting lock and Ghost signal do in a fight, that restarting plays the same fight again, and that the bot's model
// (autopilot.js) predicts the game's response from random positions. Last, a real mission: dice in the sectors, none in
// either fight.
//   node dicefree.js [positions]     PART=rules|keeper|perks|arrival|words|bot|mission runs one part; SHOT=<prefix> saves pictures of both fights
const {open,start}=require('./lib');
const n=+(process.argv[2]||8),PART=process.env.PART,SHOT=process.env.SHOT;
const fail=[],ok=(c,m)=>{if(!c)fail.push(m)},eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),`${m}: ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
const want=p=>!PART||PART===p;
/* helpers inside the page */
const prep=()=>{const A=__astroRush;A.setOpt('motion','on');A.setOpt('speed','fast');
 window.idle=async()=>{for(let i=0;i<1500;i++){if(!A.busy&&['move','fire','over'].includes(A.S.phase))return;await new Promise(r=>setTimeout(r,20))}throw Error('stuck in '+A.S.phase)};
 window.lab=async q=>{await idle();const p=A.startArenaLab(new URLSearchParams('overmind=free&hull=4&fuel=14&'+q));await p;await idle();return A.S};
 /* end the turn from here: nothing left to shoot or fly */
 window.respond=async()=>{const S=A.S;S.shot=true;S.phase='fire';A.syncRP();A.refresh();await A.doHold();await idle();return S};
 window.put=(x,y,alt)=>{Object.assign(A.S.ship,{x,y,alt});A.S.plan=alt;A.syncRP()};
 window.pylon=()=>A.S.ents.find(e=>e.alive&&e.boss);window.rockets=()=>A.S.ents.filter(e=>e.alive&&e.type==='missile');
 window.shoot=async d=>{const S=A.S;S.phase='move';S.shot=false;S.thrust=S.left=3;A.syncRP();A.setAim(d);A.refresh();const l=A.laser();await A.doFire();await idle();return{k:l.k,need:l.need,sh:!!l.shielded}}};
const session=async(q,f)=>{const {browser,page,errors}=await open({q});await start(page,'solo');await page.evaluate(prep);
 try{await f(page)}catch(e){fail.push(e.message.slice(0,300))}
 const fe=await page.evaluate(()=>__astroRush.frameErrors());ok(!fe,'frame errors: '+fe);ok(!errors.length,'errors: '+errors.join(' | '));await browser.close()};

const rules=()=>session('?debug&overmind=free&shields=2&rockets=2',async page=>{
 const r=await page.evaluate(async()=>{const A=__astroRush,r={};let S=A.S;const D=A.DBG,Z=D.ZONE_Y;
  r.link={shields:S.df.shields,rockets:S.df.rockets,held:A.overmind.shields.length,ship:[S.ship.x,S.ship.y],thrust:S.thrust,py:S.df.py,at:[pylon().x,pylon().y],mis:rockets().length,alt:rockets()[0].alt};
  S=await lab('');r.def={shields:S.df.shields,rockets:S.df.rockets,held:A.overmind.shields.length,open:5-A.overmind.shields.length};
  /* turn 1 from the start hex: no hex reachable ends with a shot at an open spire, and the nearest spire warns though shielded */
  r.first={kill:A.options().filter(o=>{const was={...S.ship};put(o.x,o.y,o.a);const k=['N','NE','SE','S','SW','NW'].some(d=>{const l=A.laser(d);return l.k==='ent'&&l.e===A.overmind&&!l.shielded});put(was.x,was.y,was.alt);return k}).length,cf:[...new Set(S.cf.map(l=>l.sec))],sh:A.overmind.shields.includes(S.cf[0].sec)};
  /* no die: forced rolls stay in the queue, whoever fires */
  A.clearRolls();A.forceRolls(1,1,1);const om=A.overmind;
  /* a shielded spire: the shield breaks, the spire and its warned crossfire stay */
  put(4,Z+4,1);S.ents.filter(e=>e.type==='missile').forEach(e=>e.alive=false);om.shields=[2];S.df.n=1;S.cf=A.crossLines([0,1,3,4],S.ents);const cf=S.cf.length;
  r.brk={shot:await shoot('N'),hp:om.hp,sh:om.shields.slice(),n:S.df.n,cf:S.cf.length===cf&&cf>0};
  r.open={shot:await shoot('N'),hp:om.hp,down:om.down.slice(),cf:S.cf.length};
  r.queue=A.forceRolls()-0;
  /* standing on a red hex: always hit, once, at ALT 3 too */
  for(const alt of[1,3]){S=await lab('');put(4,Z+3,alt);S.ents.filter(e=>e.type==='missile').forEach(e=>e.alive=false);S.cf=A.crossLines([0,1,3,4],S.ents);S.ship.hull=4;await respond();r['red'+alt]=S.ship.hull}
  /* a rocket that reaches you hits */
  S=await lab('');put(4,Z+2,1);S.cf=[];const m=rockets()[0];Object.assign(m,{x:4,y:Z+3,alt:1});A.syncRP();await respond();r.rocket=S.ship.hull;
  /* where the next one starts: your altitude, ALT 2 at most, and from a shielded spire too */
  S=await lab('');for(const e of rockets())e.alive=false;S.cf=[];put(4,Z,3);S.df.n=3;S.df.py={at:0,t:9,next:0};pylon().alive=false;await respond();
  {const m=rockets()[0],near=A.overmind.shields.includes(2);r.launch={alt:m.alt,x:m.x,near}}
  /* the Pylon clock: 3, 2, 1, a shield, again */
  S=await lab('shields=1');r.clock=[];for(let i=0;i<4;i++){for(const e of rockets())e.alive=false;S.cf=[];S.ship.hull=4;S.ship.fuel=20;put(4,Z,0);await respond();r.clock.push([S.df.py.t,S.df.n])}
  r.held=A.overmind.shields.length;
  /* one hit from ALT 0: 2 fuel, no points, back two turns later on the far side, announced a turn ahead */
  put(1,Z,0);const f0=S.ship.fuel,sc=S.score;r.py={shot:await shoot('N'),fuel:S.ship.fuel-f0,pts:S.score-sc,gone:!pylon()};r.back=[];
  for(let i=0;i<3;i++){for(const e of rockets())e.alive=false;S.cf=[];S.ship.hull=4;put(1,Z,0);await respond();r.back.push([S.df.py.at,S.df.py.next,S.df.py.t,pylon()?[pylon().x,pylon().y]:null])}
  /* parked on the announced hex, it takes the other one */
  S.df.py={at:0,t:1,next:2};pylon().alive=false;for(const e of rockets())e.alive=false;S.cf=[];S.ship.hull=4;put(7,Z+2,1);await respond();r.parked=[pylon().x,pylon().y];
  /* two rockets: one launch a turn, never more than the setting */
  S=await lab('rockets=2');r.two=[rockets().length];for(let i=0;i<2;i++){S.cf=[];S.ship.hull=4;for(const m of rockets())Object.assign(m,{x:i?8:0,y:Z+5,alt:0,fresh:true});put(4,Z,3);await respond();r.two.push(rockets().length)}
  /* the last spire: no launch, a pulse as before; the shield can cover it */
  S=await lab('spires=1&shields=4');r.last={pulse:S.pulse,mis:rockets().length,sh:A.overmind.shields.slice()};
  /* a finished shield with every spire but one covered is wasted */
  S=await lab('spires=3&shields=4');for(const e of rockets())e.alive=false;S.cf=[];S.df.py.t=1;put(4,Z,0);r.cap=[S.df.n];await respond();r.cap.push(S.df.n);
  /* sector Pylons already destroyed */
  S=await lab('shields=2&pylons=1');r.one={n:S.df.n,py:!!pylon()};
  S=await lab('shields=2&pylons=2');r.both={n:S.df.n,py:!!pylon(),t:S.df.py.t};
  return r});
 eq(r.link,{shields:2,rockets:2,held:2,ship:[4,57],thrust:3,py:{at:1,t:3,next:0},at:[1,59],mis:1,alt:1},'the link starts the Overmind fight with its settings');
 eq(r.def,{shields:4,rockets:1,held:4,open:1},'defaults: every spire but one is shielded, 1 rocket');
 eq(r.brk,{shot:{k:'ent',need:1,sh:true},hp:5,sh:[],n:0,cf:true},'a hit on a shielded spire breaks the shield only');
 eq(r.open,{shot:{k:'ent',need:1,sh:false},hp:4,down:[2],cf:0},'a hit on an open spire knocks it out and cancels its crossfire');
 eq(r.queue,3,'no die rolled for a shot');
 eq([r.red1,r.red3],[3,3],'a red hex costs one shield, at ALT 3 too');eq(r.rocket,3,'a rocket that reaches you hits');
 eq(r.launch,{alt:2,x:5,near:true},'a rocket rises beside the nearest spire, shielded or not, at ALT 2 at most');
 eq(r.clock,[[2,1],[1,1],[3,2],[2,2]],'a standing Pylon adds a shield every 3 turns');eq(r.held,2,'both shields are up');
 eq(r.py,{shot:{k:'ent',need:1,sh:false},fuel:2,pts:0,gone:true},'one hit destroys the Pylon for 2 fuel');
 eq(r.back,[[0,0,2,null],[0,2,1,null],[2,0,3,[7,59]]],'the next Pylon: announced a turn ahead, on the far side');
 eq(r.parked,[1,59],'a Skiff on the announced hex sends it to the other');
 eq(r.two,[1,2,2],'two rockets at most');
 eq([r.last.pulse,r.last.mis,r.last.sh],[1,0,[]],'the last spire: pulse, no rocket, never a shield');
 eq(r.first,{kill:0,cf:[2],sh:true},'no spire can fall on turn 1, and a shielded spire can fire');eq(r.cap,[2,2],'one spire always stays open');
 eq(r.one,{n:1,py:true},'one sector Pylon down: one shield fewer');eq(r.both,{n:0,py:false,t:2},'both down: no shield, a late Pylon')});

const gatekeeper=()=>session('?debug&overmind=free&fight=gatekeeper',async page=>{
 const r=await page.evaluate(async()=>{const A=__astroRush,r={};let S=A.S;const D=A.DBG,Y=D.ARENA_Y0;
  r.start={ship:[S.ship.x,S.ship.y],thrust:S.thrust,sh:A.keeper.sh,kt:S.df.kp.t,at:[pylon().x,pylon().y],x:A.keeper.x,lance:S.lance.length,ahead:S.ents.some(e=>e.alive&&e.y>D.INNER_Y&&e.type==='gen')};
  const from=async(kx,n,x,y,alt=1)=>{S.ship.hull=4;S.lance=[];A.keeper.x=kx;A.keeper.step=n;put(x,y,alt);const said=A.bossAnswer({x,y,a:alt});await respond();return[A.keeper.x,said.x,said.ways.map(w=>w.x).join()]};
  /* it walks what it rolled, to the side that leaves you the worse shot, as previewed; it turns back at the ends and steps over a Skiff in its way */
  r.walk=[await from(4,1,5,Y),await from(4,1,3,Y),await from(1,4,8,Y),await from(4,2,2,D.KEEP_Y)];
  /* the length of the next walk: 1 to 6, ready before your turn, drawn with no die shown and no forced roll used up */
  {const seen=new Set();A.clearRolls();A.forceRolls(2,2);let shown=0;const w=new MutationObserver(()=>{if(document.querySelector('.die.show,#dice.show'))shown++});w.observe(document.body,{subtree:true,childList:true,attributes:true});
   for(let i=0;i<24;i++){await from(4,1,0,Y,3);seen.add(A.keeper.step)}w.disconnect();r.rolled=[[...seen].every(v=>v>=1&&v<=6),seen.size>3,shown,A.forceRolls()-0];A.clearRolls()}
  /* the user's loop from the playtest: fire, one column right, repeat. And its mirror. */
  r.loop=[];for(const d of[1,-1]){S=await lab('fight=gatekeeper');let t=0;for(;t<8&&A.keeper.alive&&S.ship.hull===4;t++){const see=['N','NE','NW'].find(q=>A.laser(q).k==='ent'&&A.laser(q).e===A.keeper);S.phase='move';if(see)await shoot(see);
    if(!A.keeper.alive)break;const o=A.options().find(o=>o.x===S.ship.x+d&&o.a===S.ship.alt&&o.cost===1&&o.y>=S.ship.y);if(o)put(o.x,o.y,o.a);await respond()}
   r.loop.push(A.keeper.alive)}
  /* the stomp: every line it marked erupts into plasma flares, for two of your turns */
  const at=l=>l.map(q=>q.x+','+q.y).sort(),hexes=ls=>[...new Set(ls.flatMap(l=>l.hexes.map(String)))].sort(),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const park=async(kx,x,y,alt,q='')=>{S=await lab('fight=gatekeeper'+q);S.ship.hull=4;S.posts=[];Object.assign(A.keeper,{x:kx,sh:0,step:1});put(x,y,alt);S.lance=A.lanceLines(kx,S.ents);A.refresh()};
  await park(4,0,Y+3,1);{const red=hexes(S.lance);await respond();const up=at(S.posts),next=hexes(S.lance);r.stomp=[same(red,up),S.posts.every(p=>p.t===2),S.ship.hull];await respond();r.stomp.push(same(at(S.posts.filter(p=>p.t===2)),next),same(at(S.posts),[...new Set([...red,...next])].sort()))}
  /* two turns, then they fall */
  r.stay=[];{await park(4,8,Y,1);const red=hexes(S.lance);S.lance=S.lance.slice();await respond();const t=S.posts.every(p=>p.t===2);S.lance=[];await respond();r.stay.push([t,same(at(S.posts),red)&&S.posts.every(p=>p.t===1)]);S.lance=[];await respond();r.stay.at(-1).push(S.posts.length)}
  /* with one crystal left it still marks its three lines, and the hex you stopped on with those round it */
  await park(4,4,Y+2,1,'&crystals=1');S.lance=[];await respond();{const m=S.lance.find(l=>l.at);r.marks=[S.lance.filter(l=>!l.at).map(l=>l.d).join(),m&&m.hexes.length,m&&String(m.hexes[0])===String([4,Y+2])]}
  /* &mark=0 leaves only the lines */
  await park(4,4,Y+2,1,'&mark=0');S.lance=[];await respond();r.marks.push(S.lance.map(l=>l.d).join())
  r.pylon=[A.rules.DiceFree.shieldTurns(S.df,'gk'),A.rules.DiceFree.shieldTurns(S.df,'om')];
  /* a red hex costs one shield when it stomps, at every altitude, however many lines cross it; the posts under you cost nothing more to leave */
  r.under=[];for(const alt of[0,3]){await park(4,4,Y+2,alt);S.lance=S.lance.concat(S.lance);await respond();r.under.push(S.ship.hull)}
  /* flying into plasma flares: one shield for each below ALT 3, and none for staying on one. The preview says so, and a Deflector absorbs the first */
  const fly=async(x,y,a)=>{const o=A.options().find(o=>o.x===x&&o.y===y&&o.a===a);if(!o)return null;const ev=(o.ev||[]).map(v=>v.k).join();await A.doMove(o);return ev};
  r.fly=[];for(const[alt,perk]of[[1,''],[3,''],[1,'&perk=deflector']]){await park(8,0,Y+1,alt,perk);for(const e of S.ents)if(e.boss)e.alive=false;S.lance=[];S.posts=[0,1,2,3,4].flatMap(q=>[1,2].map(x=>({x,y:Y+q,t:2})));S.phase='move';S.thrust=S.left=3;S.shot=true;A.refresh();
   const o=A.options().find(o=>o.x===3&&o.a===alt);r.fly.push([await fly(3,o.y,alt),S.ship.hull,!!S.perk]);await idle()}
  /* through two and onto a third: three shields. Staying there costs nothing more, until a stomp comes through it */
  await park(8,0,Y+1,1);for(const e of S.ents)if(e.boss)e.alive=false;S.lance=[];S.posts=[0,1,2,3,4].flatMap(q=>[1,2,3].map(x=>({x,y:Y+q,t:3})));S.phase='move';S.thrust=S.left=3;S.shot=true;A.refresh();
  {const o=A.options().find(o=>o.x===3&&o.a===1);A.setHover&&A.setHover(o);r.fly3=[await fly(3,o.y,1),S.ship.hull];await idle();r.fly3.push(S.ship.hull);const h=A.options().find(q=>q.cost===0);r.fly3.push(h?h.ev.length:null)}
  await park(8,4,Y,1);{const red=[[4,Y]];S.posts=[{x:4,y:Y,t:2}];S.lance=[{d:'S',x:4,hexes:red,full:red}];await respond();r.fly3.push(S.ship.hull)}
  /* over the flares at ALT 3, then down into one; and the altitudes that hit it */
  r.dive=[];await park(8,0,Y+1,3);for(const e of S.ents)if(e.boss)e.alive=false;S.lance=[];S.posts=[0,1,2,3,4].flatMap(q=>[1,2,3].map(x=>({x,y:Y+q,t:3})));S.phase='move';S.thrust=S.left=3;S.shot=true;A.refresh();
  {const o=A.options().find(o=>o.x===2&&o.a===3);r.dive.push(await fly(2,o.y,3),S.ship.hull);await idle();S.lance=[];S.phase='move';S.thrust=S.left=3;S.shot=true;A.refresh();r.dive.push(await fly(S.ship.x,S.ship.y,2),S.ship.hull);await idle()}
  r.low=[];for(const alt of[0,1,2]){await park(4,4,Y+1,alt);r.low.push(A.laser('N').k)}
  /* each crystal only from its own line: with the left one gone its line is no shot. Cutting one cancels its line, and a shield in the way doesn't */
  await park(4,4,Y+1,1);r.cut=[(await shoot('N')).k,A.keeper.gems.join(),A.keeper.hp,S.lance.map(l=>l.d).join()];A.setAim('N');S.shot=false;S.phase='move';A.refresh();r.cut.push(A.laser('N').k==='ent');
  await park(4,4,Y+1,1);A.keeper.sh=1;await shoot('N');r.cut.push(A.keeper.gems.length,S.lance.length);
  /* its own Pylon in the way: the stomp destroys it, you get its fuel, and the next one is announced as after a shot of yours */
  await park(1,8,Y,1);S.lance=A.lanceLines(1,S.ents).filter(l=>l.d==='S');{const f=S.ship.fuel,said=A.bossAnswer({x:8,y:Y,a:1});await respond();r.trod=[S.ship.fuel-f,A.keeper.sh,!!said.broke,!!pylon(),[S.df.kp.at,S.df.kp.t],A.keeper.x===said.x]}
  /* down to one side crystal, it stays clear of the side that one points at */
  r.edge=['1','3'].map(()=>null);for(const[i,l]of['1','3'].entries()){await park(4,4,Y,3,'&crystals='+l);const xs=[];for(let k=0;k<8;k++){S.ship.hull=4;S.ship.fuel=18;S.lance=[];S.posts=[];A.keeper.step=1+k%6;await respond();xs.push(A.keeper.x)}r.edge[i]=i?Math.max(...xs)<=5:Math.min(...xs)>=3}
  /* never boxed in: from every hex and altitude, among plasma flares or not, with its Pylon down or on either spot, the game's own
     two-thrust moves (Hold among them) include a hex that isn't red, and still do if the Pylon is shot before you move */
  r.boxed=[];{const ents=S.ents,k=A.keeper,g={W:9,...A.rules},rest=ents.filter(q=>q.boss!=='gk');S.phase='move';S.thrust=2;
   for(const at of[0,1,7])for(let kx=0;kx<9;kx++){k.x=kx;S.ents=at?rest.concat({type:'gen',boss:'gk',x:at,y:Y+1,zone:'K',id:-9,hp:1,alive:true}):rest;
    for(let x=0;x<9;x++)for(let y=Y;y<=D.KEEP_Y;y++)for(const alt of[0,1,2,3]){if(x===kx&&y===D.KEEP_Y||x===at&&y===Y+1&&!alt)continue;Object.assign(S.ship,{x,y,alt});
     /* every other time, posts on a third of the hexes, a different third each time */
     {const lit=!!((x+y+alt+kx)%2);S.posts=lit?[...Array(45).keys()].filter(q=>(q*7+x+kx*3+alt)%3===0).map(q=>({x:q%9,y:Y+(q/9|0),t:1})):[];
      const go=A.options().filter(o=>!o.ev.length);
      {const ls=A.rules.DiceFree.stomps(g,kx,S.ship,S.ents,S.cells,S.posts);
       for(const f of['hexes','full'])if(ls.length&&!go.some(o=>!ls.some(l=>(l[f]||l.hexes).some(([u,v])=>u===o.x&&v===o.y))))r.boxed.push([x,y,alt,kx,at,lit,f].join())}}}}
   S.ents=ents;S.posts=[];r.boxed=[r.boxed.length,r.boxed[0]]}
  /* the route that found a gap, in real turns: E31, F33, H35 at ALT 1 without firing. The sealed wall behind H35 is no way out */
  S=await lab('fight=gatekeeper');for(const[x,y]of[[5,Y+2],[7,D.KEEP_Y]]){const o=A.options().find(o=>o.x===x&&o.y===y&&o.a===1);if(!o)break;put(x,y,1);await respond()}
  S.thrust=2;r.rail={at:[S.ship.x,S.ship.y,S.ship.alt],out:A.options().some(o=>!o.ev.length&&!S.lance.some(l=>l.hexes.some(([u,v])=>u===o.x&&v===o.y)))};
  S=await lab('fight=gatekeeper');
  /* its Pylon: a shield on the third turn, and no second one on top */
  S=await lab('fight=gatekeeper');A.keeper.sh=0;r.clock=[];for(let i=0;i<3;i++){S.ship.hull=4;A.keeper.sh=0;S.lance=[];put(8,Y,3);await respond();r.clock.push([S.df.kp.t,A.keeper.sh||0])}
  /* its shield takes one hit */
  put(8,Y+1,1);A.keeper.x=8;A.syncRP();r.brk={shot:await shoot('N'),sh:A.keeper.sh,hp:A.keeper.hp};r.hit={shot:await shoot('N'),hp:A.keeper.hp};
  /* its stomp never misses */
  put(8,Y+1,3);S.ship.hull=4;S.lance=A.lanceLines(8,S.ents);await respond();r.beam=S.ship.hull;
  /* its Pylon: 2 fuel, and the next rises on the far side */
  put(1,Y,0);const f=S.ship.fuel;A.keeper.sh=1;await shoot('N');r.py=[S.ship.fuel-f,!!pylon(),A.keeper.sh];r.later=[];for(let i=0;i<3;i++){S.lance=[];S.ship.hull=4;put(0,Y,3);await respond();r.later.push([S.df.kp.next,pylon()?[pylon().x,pylon().y]:null,A.keeper.sh||0])}
  /* a sector Pylon takes the Overmind's starting shield, the next one makes its first Pylon late */
  const g=S.ents.find(e=>e.alive&&e.type==='gen');r.gens=[[S.df.gens,A.overmind.shields.length]];await A.kill(g,true);r.gens.push([S.df.gens,A.overmind.shields.length]);
  /* once it falls the arena, and its dice-free rules, are over */
  A.keeper.alive=false;S.phase='roll';A.clearRolls();A.forceRolls(5);put(4,Y,1);await A.startTurn();r.after=S.thrust;return r});
 eq(r.start,{ship:[4,30],thrust:3,sh:1,kt:1,at:[1,31],x:2,lance:4,ahead:true},'the Gatekeeper fight starts in its arena, with the mission ahead');
 ok(r.walk.every(([at,said])=>at===said),'it walks where the preview said: '+JSON.stringify(r.walk));eq(r.walk.map(w=>w[2]),['3,5','3,5','3,5','1,6'],'the two hexes it can reach');eq(r.walk.slice(0,2).map(w=>w[0]),[3,5],'it takes the side that leaves the worse shot');eq(r.rolled,[true,true,0,2],'the walk is rolled out of sight');
 eq(r.loop,[true,true],'fire, one column over, repeat: no longer beats it, either way');eq(r.clock,[[1,1],[1,1],[1,1]],'its shield is back every turn while its Pylon stands');
 eq(r.stomp,[true,true,4,true,true],'every marked hex erupts for two turns, and the next ones join them');eq(r.stay,[[true,true,0]],'two turns, then they fall');eq(r.pylon,[1,3],'its Pylon shields it every turn, the Overmind\'s every three');eq(r.marks,['SW,S,SE',1,true,'SW,S,SE'],'with one crystal left it still stomps three lines, and the hex you stopped on');
 eq(r.under,[3,3],'the stomp costs one shield, at ALT 3 too');eq(r.fly,[['burn,burn',2,false],['',4,false],['burn,burn',3,false]],'each plasma flare you fly into costs a shield, ALT 3 clears them, and a Deflector absorbs the first');eq(r.dive,['',4,'burn',3],'crossing a flare at ALT 3 is free, and dropping into one costs a shield');eq(r.low,['under','ent','ent'],'the crystals are hit from ALT 1 and 2, not ALT 0');eq(r.fly3,['burn,burn,burn',1,1,0,3],'two flares and a stop on a third cost three, staying is free, and the next stomp through it costs one');
 eq(r.cut,['ent','SW,SE',2,'SW,SE',false,3,3],'a hit destroys the crystal on that line and cancels it, and a missing crystal is no target; a shield saves both');
 eq(r.trod,[2,0,true,false,[0,3],true],'its stomp destroys its own Pylon, as previewed');eq(r.edge,[true,true],'on one side crystal it stays clear of that side');
 eq(r.boxed,[0,null],'two thrust always reach a hex that is not red');eq(r.rail,{at:[7,34,1],out:true},'and it does at H35 after E31, F33');
 eq(r.brk,{shot:{k:'ent',need:1,sh:true},sh:0,hp:3},'its shield takes one hit');eq(r.hit,{shot:{k:'ent',need:1,sh:false},hp:2},'the next hit destroys a crystal');
 eq(r.beam,3,'its stomp never misses');eq(r.py,[2,false,0],'its Pylon gives 2 fuel, and the shield drops with it');eq(r.later,[[0,null,0],[2,null,0],[0,[7,31],1]],'its next Pylon: announced a turn ahead, on the far side, and the shield is back as it rises');
 eq(r.gens,[[0,4],[1,3]],'a sector Pylon takes a starting shield');eq(r.after,5,'the thrust die is back once it falls')});

/* the two perks with an effect of their own here, started from the links */
const perks=()=>session('?debug&overmind=free&perk=lock',async page=>{
 const r=await page.evaluate(async()=>{const A=__astroRush,r={},$=s=>document.querySelector(s),D=A.DBG,Z=D.ZONE_Y,Y=D.ARENA_Y0;await idle();let S=A.S;
  const left=()=>S.perk&&[S.perk.k,S.perk.left],box=()=>[$('#perkName').textContent,$('#perkLeft').textContent,$('#perkPips').children.length];
  /* Targeting lock: an open spire doesn't use it, a shielded one falls through its shield, whatever uses were left */
  r.box=box();const om=()=>A.overmind;put(4,Z+4,1);om().shields=[0,1,3,4];S.df.n=4;S.cf=[];await shoot('N');r.open=[om().hp,left()];
  S=await lab('perk=lock');put(4,Z+4,1);S.perk.left=1;om().shields=[0,1,2,3];S.df.n=4;S.cf=[];A.setAim('N');A.refresh();r.said=[$('#roL').textContent,$('#roV').textContent];
  r.shot=[(await shoot('N')).sh,om().hp,om().down.slice(),om().shields.slice(),S.df.n,left()];put(4,Z,3);for(const e of rockets())e.alive=false;await respond();r.next=[S.df.n,om().shields.length,om().shields.includes(2)];
  S=await lab('fight=gatekeeper&perk=lock');put(8,Y+1,1);A.keeper.x=8;S.lance=[];A.syncRP();await shoot('N');r.gk=[A.keeper.hp,A.keeper.sh,left()];put(...A.lanceLines(8).find(l=>l.d==='SW').hexes[1],1);await shoot('NE');r.gk2=[A.keeper.hp,A.keeper.sh];
  /* Ghost signal: it walks as if you were still on the hex you left, as previewed; staying put costs nothing; three volleys at most */
  S=await lab('fight=gatekeeper&perk=ghost');const from=S.ship.x;r.stay=[A.bossAnswer({x:from,y:S.ship.y,a:S.ship.alt}).aim];S.lance=[];await respond();r.kept=left();
  A.keeper.x=6;A.keeper.step=2;S.df.kp.t=3;S.lance=[];put(1,Y+1,1);const said=A.bossAnswer({x:1,y:Y+1,a:1});r.note=A.answerNote();await respond();r.aimed=[said.aim&&said.aim.x===from,A.keeper.x===said.x,left()];
  for(const x of[3,5]){S.lance=[];S.ship.hull=4;put(x,Y,1);await respond()}r.gone=left();
  /* the last spire's pulse locks on the altitude you left */
  S=await lab('spires=1&perk=ghost');S.cf=[];S.pulse=null;put(S.ship.x,S.ship.y,2);await respond();r.pulse=[S.pulse,left()];
  $('#rulesBtn').click();r.rules=/Two perks change here/.test($('#modal').textContent);$('#modal [data-close]').click();return r});
 eq(r.box,['Targeting lock','1 shot left',1],'the perk row in a boss fight');eq(r.open,[4,['lock',3]],"a shot at an open spire doesn't use the lock");
 eq(r.said,['Ray pierces','shield'],'the ray readout with the lock');eq(r.shot,[true,4,[2],[0,1,3],4,null],'the lock goes through a shield, knocks out the spire and ends');eq(r.next,[3,3,false],'the shields stay with the Overmind, one spire always open');
 eq(r.gk,[2,1,null],'through the Gatekeeper\'s shield, which stays up');eq(r.gk2,[2,0],'and the next hit breaks it as usual');
 eq(r.stay,[null],'no trick if you stay put');eq(r.kept,['ghost',3],'which uses nothing');eq(r.aimed,[true,true,['ghost',2]],'the Gatekeeper aims at the hex you left');
 ok(/^Ghost signal: it aims at E31, where you started\. The Gatekeeper walks to [A-I]35/.test(r.note)&&!/stomp/.test(r.note),'the panel says so: '+r.note);eq(r.gone,null,'three volleys');
 eq(r.pulse,[1,['ghost',2]],'the pulse locks on the altitude you left');ok(r.rules,'the Rules sheet has both')});

const words=()=>session('?debug&overmind=free',async page=>{
 const r=await page.evaluate(async()=>{const A=__astroRush,r={},$=s=>document.querySelector(s),S=A.S,Z=A.DBG.ZONE_Y;
  r.guide=$('#gb').textContent;A.setSel({id:pylon().id});r.card=$('#ucard').textContent;A.setSel({id:rockets()[0].id});r.rocket=$('#ucard').textContent;A.setSel(null);
  r.plan=A.answerNote();A.S.phase='fire';A.refresh();r.stay=$('#gb').textContent;A.S.phase='move';
  A.overmind.shields=[2];put(4,Z+4,1);A.setAim('N');A.refresh();r.fire=[$('#roL').textContent,$('#roV').textContent];r.choice=A.choicesFor({id:A.overmind.id,sec:2}).map(c=>c.t);
  r.forks=A.forkHexes(1).filter(f=>f.x===4&&f.y===Z+4).map(f=>f.lines.map(l=>l.d));
  $('#rulesBtn').click();r.rules=$('#modal').textContent;document.querySelector('#modal [data-close]').click();
  /* the setup form: from the menu, prefilled, and it starts the fight it says */
  [...document.querySelectorAll('.dv-mitem')].find(b=>b.textContent==='Boss fight playtest').click();const f=$('#freeSetup');r.form=[f.fight.value,f.shields.value,f.rockets.value,f.pylons.value];
  f.fight.value='gatekeeper';f.fight.dispatchEvent(new Event('change',{bubbles:true}));r.off=[f.spires.disabled,f.pylons.querySelector('[value="2"]').disabled];f.shields.value='2';f.rockets.value='2';f.requestSubmit();
  await new Promise(r=>setTimeout(r,50));await idle();r.began=[A.S.ship.y,A.S.df.shields,A.S.df.rockets,location.search];r.guideK=$('#gb').textContent;r.planK=A.answerNote();A.setSel({id:A.keeper.id});r.cardK=$('#ucard').textContent;A.setSel(null);
  A.S.df.gens=1;$('#restartBtn').click();document.querySelector('#modal [data-restart]').click();await new Promise(r=>setTimeout(r,50));await idle();r.again=[A.S.ship.y,A.S.df.shields,A.S.df.gens];return r});
 ok(/Pylon at B60: next shield in 3 turns/.test(r.guide)&&!/\d\+/.test(r.guide),'the panel counts the Pylon down and quotes no odds: '+r.guide);
 ok(/Next shield in 3 turns/.test(r.card)&&/\+2 fuel/.test(r.card)&&/1\/1/.test(r.card),'the Pylon card: '+r.card);
 ok(/HITS YOU/.test(r.rocket)&&/YES/.test(r.rocket)&&!/\d\+/.test(r.rocket),'the rocket card says it hits: '+r.rocket);
 eq(r.fire,['Ray breaks','shield'],'the ray readout on a shielded spire');ok(r.choice[0]==='Fire at the Overmind · sure hit','the choice pop-up: '+r.choice);
 ok(/^The Overmind shields [A-I, ]+, leaving [A-I] open\.$/.test(r.plan)&&r.stay.includes(r.plan),'the panel says how the Overmind will answer: '+r.plan+' / '+r.stay);ok(r.forks.length===1&&r.forks[0].length===3,'E62 lines up with three spires');ok(/^\s*Flight manual/.test(r.rules)&&/No dice\./.test(r.rules),'the Rules sheet covers the fights');
 ok(/walks \d hex/.test(r.cardK)&&!/\d\+/.test(r.cardK),'the Gatekeeper card: '+r.cardK);ok(/walks to/.test(r.planK),'the panel says where it will walk: '+r.planK);
 eq(r.form,['overmind','4','1','0'],'the form opens on the defaults');eq(r.off,[true,true],'choices that do nothing at the Gatekeeper are off');
 eq(r.began.slice(0,3),[30,2,2],'the form starts the fight it says');eq(r.again,[30,2,0],'Restart plays the same fight again')});

/* the bot sees the same fight: its model's response, from random positions, against the game's */
const bot=()=>session('?debug&overmind=free',async page=>{
 await page.waitForFunction(()=>window.AstroAutopilot);
 const r=await page.evaluate(async n=>{const A=__astroRush,D=A.DBG,ap=AstroAutopilot.create(A.rules),R=ap.model.rng(7),pick=k=>Math.floor(R()*k),out=[],lied=[];let refused=0;
  const see=S=>{const om=S.ents.find(e=>e.type==='overmind'),k=S.ents.find(e=>e.type==='keeper');return JSON.stringify({hull:S.ship.hull,perk:S.perk?S.perk.left:0,sh:om.shields.slice().sort(),df:[S.df.n,S.df.gens,...['py','kp'].map(k=>S.df[k]&&[S.df[k].at,S.df[k].t,S.df[k].next])],k:k.alive&&[k.x,k.sh||0],pulse:S.pulse??null,
    cf:(S.cf||[]).map(l=>l.sec+l.hexes.map(h=>h.join()).join('/')).sort(),lance:(S.lance||[]).map(l=>l.d+l.hexes.join('/')),gems:k.gems,posts:(S.posts||[]).map(p=>[p.x,p.y,p.t].join()).sort(),air:S.ents.filter(e=>e.alive&&e.type==='missile').map(e=>[e.x,e.y,e.alt]).sort().join('|'),py:S.ents.filter(e=>e.alive&&e.boss).map(e=>[e.x,e.y])})};
  for(let i=0;i<n;i++){const gk=i%4===3,S=await lab(`seed=${100+i}&shields=2&rockets=${1+i%2}&spires=${1+pick(5)}&fight=${gk?'gatekeeper':'overmind'}`);
   if(!gk){S.df.n=pick(4);const at=pick(3),old=pylon();S.df.py={at,t:1+pick(3),next:0};if(!at)old.alive=false;else old.x=at===1?1:7}else{const at=pick(3),old=pylon();S.df.kp={at,t:1+pick(3),next:0};if(!at)old.alive=false;else old.x=at===1?1:7;A.keeper.sh=pick(2);{const g=A.rules.DiceFree.GEMS.filter(()=>pick(3));A.keeper.gems=g.length?g:['S'];A.keeper.hp=A.keeper.gems.length}S.posts=[...Array(45).keys()].filter(()=>!pick(6)).map(q=>({x:q%9,y:D.ARENA_Y0+(q/9|0),t:1+pick(2)}));S.lance=S.lance.filter(l=>A.keeper.gems.includes(l.d));A.keeper.x=pick(9);A.keeper.step=1+pick(6)}
   for(let k=0;k<50;k++){put(pick(9),gk?D.ARENA_Y0+pick(5):D.ZONE_Y+pick(6),pick(4));if(!S.ents.some(e=>e.alive&&e.x===S.ship.x&&e.y===S.ship.y))break}
   S.ship.fuel=20;
   /* one in two with Ghost signal: the boss answers the hex the turn started on */
   if(i%2)S.perk={k:'ghost',left:1+pick(3)};
   /* the Pylon was moved by hand, so cut the warned lines at it again, as the game does when a piece changes */
   for(const l of S.cf.concat(S.lance)){const c=A.rules.cfLive(l,S.ents);l.hexes=c.hexes;l.stop=c.stop;if(l.direct>=l.hexes.length){delete l.direct;l.full=l.hexes}}
   /* and the plan it picks is one the game accepts */
   A.refresh();const act=ap.decide(S,{level:0});if(act.type==='fire'){A.setAim(act.dir);if(!A.canFire())refused++}else if(act.type==='move'&&!A.options().some(o=>o.x===act.x&&o.y===act.y&&o.a===act.a))refused++;
   const st=ap.snapshot(S);ap.model.enemy(st,ap.model.rng(1));const from=[S.ship.x,S.ship.y,S.ship.alt],said=A.bossAnswer({x:S.ship.x,y:S.ship.y,a:S.ship.alt});await respond();
   /* and what the preview promised is what the boss did */
   if(A.S.phase!=='over'){const did=gk?String(A.keeper.x):A.overmind.shields.slice().sort().join(),want=gk?String(said.x):said.secs.slice().sort().join();if(did!==want)lied.push(`${from}: said ${want}, did ${did}`)}
   const a=see(st),b=see(A.S);if(a!==b)out.push(`${from} model ${a} game ${b}`)}
  return{out,lied,refused}},n);
 ok(!r.lied.length,`the preview was wrong in ${r.lied.length} of ${n}: ${r.lied[0]}`);
 ok(!r.out.length,`the bot's model differs from the game in ${r.out.length} of ${n}: ${r.out[0]}`);ok(!r.refused,`${r.refused} plans the game refused`);console.log('model compared with the game from',n,'positions')});

/* a real mission, not a playtest link: the sector's dice, then each fight without them */
const mission=()=>session('?debug',async page=>{
 const r=await page.evaluate(async()=>{const A=__astroRush,S=A.S,D=A.DBG,r={};await idle();
  r.df=[S.df.shields,S.df.rockets,S.df.gens];document.querySelector('#rulesBtn').click();r.rules=document.querySelector('#modal').textContent.trim().slice(0,13);document.querySelector('#modal [data-close]').click();
  const roll=async(y,n)=>{for(const e of S.ents)if(e.type==='missile')e.alive=false;put(4,y,1);S.cf=[];S.lance=[];S.phase='roll';A.clearRolls();A.forceRolls(n);await A.startTurn();return S.thrust};
  r.sector=await roll(3,6);r.gate=await roll(D.ARENA_Y0,6);A.keeper.alive=false;r.past=await roll(D.ARENA_Y0,6);
  await A.kill(S.ents.find(e=>e.type==='gen'&&e.alive),true);r.gens=[S.df.gens,A.overmind.shields.length];
  for(const e of S.ents)if(e.type!=='overmind')e.alive=false;r.om=await roll(D.ZONE_Y,6);put(4,D.ZONE_Y+4,1);A.overmind.shields=[1];r.need=A.laser('N').need;return r});
 eq(r,{df:[4,1,0],rules:'Flight manual',sector:6,gate:3,past:6,gens:[1,3],om:3,need:1},'a real mission: dice in the sectors, none in either fight')});

/* flying in from outside: the Overmind's reveal (v0.48.1) plays, and the first Pylon arrives with the solid floor */
const arrival=()=>session('?debug&overmind=entry',async page=>{
 const r=await page.evaluate(async()=>{const A=__astroRush,S=A.S,I=A.domainInfo,till=async f=>{for(let i=0;i<1500;i++){if(f())return;await new Promise(r=>setTimeout(r,20))}throw Error('the arrival is stuck')};await idle();A.setOpt('motion',false);
  S.df=A.rules.DiceFree.create({shields:4,rockets:1,gens:0});A.doMove(A.options().find(o=>o.x===4&&o.y===A.DBG.ZONE_Y&&o.a===1));
  await till(()=>I().entry&&I().dawn.eye>0&&!I().opening);await new Promise(r=>setTimeout(r,300));const dark=[!!pylon(),I().pylon];
  dispatchEvent(new KeyboardEvent('keydown',{key:' ',code:'Space',bubbles:true}));await till(()=>!I().entry);await idle();await new Promise(r=>setTimeout(r,300));return{dark,after:I().pylon,ship:[S.ship.x,S.ship.y]}});
 eq(r,{dark:[true,false],after:true,ship:[4,57]},"the Overmind's reveal hides its Pylon until the floor is there")});

(async()=>{const jobs=[];if(want('rules'))jobs.push(rules);if(want('keeper'))jobs.push(gatekeeper);if(want('perks'))jobs.push(perks);if(want('arrival'))jobs.push(arrival);if(want('words'))jobs.push(words);if(want('bot'))jobs.push(bot);if(want('mission'))jobs.push(mission);
 /* two at a time */
 await Promise.all([0,1].map(async()=>{while(jobs.length)await jobs.shift()()}));
 if(SHOT)for(const[f,q]of[['overmind',''],['gatekeeper','&fight=gatekeeper']]){const {browser,page}=await open({q:'?debug&overmind=free'+q,dpr:2,hideDebug:true});await start(page,'solo');await page.waitForTimeout(1500);await page.screenshot({path:`${SHOT}-${f}.png`});await browser.close()}
 console.log(fail.length?'FAIL\n- '+fail.join('\n- '):'ok: the boss fights without dice');process.exitCode=fail.length?1:0})();
