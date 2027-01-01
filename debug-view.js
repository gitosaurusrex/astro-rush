/* Astro Rush debug view: a flat, top-down "runway" of the whole board plus every piece in play, laid out so a
   screenshot of it is easy to read, for people and for AI assistants alike. It only loads with ?debug in the address.
   Toggle it with the ` key (backquote) or Debug view in the top bar's menu. It is read-only: game keys are
   ignored while it is open.

   - Forward runs left to right (rows 1 to L), columns A-I run top to bottom, and every hex prints its own name.
   - The board is a strip that scrolls sideways on its own (wheel, drag, its scroll bar, or the overview above it) and
     follows the Skiff; the header, the bar and the panels below stay where they are. Row counts come from the game.
   - Pieces are text chips with an ID (TU28 = ray turret #28; RK33@0 = homing rocket #33 flying at ALT 0) that match
     the rows of the entity table below the board.
   - History: the view records the state at the start of every turn of the current level. The Skiff's path is drawn on
     the board with turn numbers, ←/→ (or the slider) step back through earlier turns, and the event list shows the
     ship's log by turn. Copy state copies all of it as plain text, ready to paste into a chat.
   - Export replay saves the level's history as a .json file. tools/replay.html opens such a file on its own, without
     the game: there this script runs in file mode (window.__dvReplay holds the file) and draws only recorded turns.
   In the game, everything here reads the game through window.__astroRush; nothing in it changes the game. */
(()=>{
'use strict';
const A=window.__astroRush,FILE=window.__dvReplay||null,GAME=!FILE&&!!(A&&A.DBG);if(!GAME&&!FILE)return;
/* the rules the drawing needs: from the game, or from the replay file, which carries its own copy */
/* Format 5 carries the Gatekeeper's stomp (v0.54.0): gems on its piece (the crystals it has left: SW left, S middle, SE right),
   S.posts, the light posts standing now ({x,y,t}, t the player's turns they still stand for), S.df.hard, its harder setting,
   and KEEP_EDGE, the columns a wounded one keeps clear of the side its last side crystal points at. S.lance holds the lines it stomps
   when the turn ends, and {at:true}, the mark round where the Skiff stopped. A file without S.posts is from before that, and draws the laser beams and the rail. */
/* Format 4 carries the boss fights' own state: S.df (settings, the Pylon clock), boss on the Pylons that rise in a fight, sh
   on a shielded Gatekeeper and step, the hexes it walks next. Boss fights have no dice from v0.51.0 on. A file without
   S.df is from before that, and draws the dice rules. S.was is the hex and altitude the turn started on, which a boss aims
   at while Ghost signal runs. */
/* Format 3 records missile.fresh. Absent in older snapshots means full speed.
   Dimensions and wake rows always come from the file. */
/* format 2 files from v0.44.0 on may also carry the checkpoint: S.cp is true once it is set (the game keeps a whole copy
   of the state there; a recorded turn keeps only the flag) and S.start.conts counts continues */
/* files from v0.48.0 on also carry FIGHT_START, the hex the Overmind fight starts on; without it nothing is marked */
/* files from v0.49.0 and v0.50.0 carry the Gatekeeper's heading (dir on its piece, -1 left or 1 right) and KEEP_STRIDE, the
   hexes a 6 walks it; without them it slid 1 hex on a d6 */
/* replay format 2 (v0.37.1) adds the Gatekeeper's wake row, the Overmind's crossfire and rocket rows, the sealed wall's
   height, the to-hit rolls of the warned laser lines, the approach zone's floor and which pieces can drop salvage */
const RULES=GAME?(D=>({FIGHT_START:D.FIGHT_START,SPEC:D.SPEC,VERSION:D.VERSION,SECT_NAME:D.SECT_NAME,ZONE_Y:D.ZONE_Y,WALL_Y:D.WALL_Y,SPIRE_Y:D.SPIRE_Y,SPIRES:D.SPIRES,MAXROW:D.MAXROW,W:D.W,L:D.L,COLS:D.COLS,
 OUTER_Y:D.OUTER_Y,INNER_Y:D.INNER_Y,ARENA_Y0:D.ARENA_Y0,KEEP_Y:D.KEEP_Y,SECTIONS:A.SECTIONS,ghostPenalty:D.SALVAGE.ghostPenalty,
 KEEP_WAKE:D.KEEP_WAKE,KEEP_STRIDE:A.TUNE.keeperStride,KEEP_EDGE:DiceFree.EDGE,OM_WAKE_Y:D.OM_WAKE_Y,ROCKET_Y:D.ROCKET_Y,FIRST_FLIGHT:A.TUNE.firstRocketFlight,SEAL_W:D.SEAL_W,ZONE_FLOOR:true,SALV_TYPES:Object.keys(D.SALVAGE.base)}))(A.DBG):FILE.data.rules;
/* replays from before v0.21 carry no spires: they draw with today's layout */
const {SPEC,SECT_NAME,ZONE_Y,WALL_Y,W,L,COLS,SECTIONS}=RULES,SPIRE_Y=RULES.SPIRE_Y??WALL_Y-1,SPIRES=RULES.SPIRES||[0,2,4,6,8],VERSION=GAME?RULES.VERSION:FILE.data.game;
/* hex geometry, the same as the game's (flat-topped hexes in offset columns; tools/tests/debugview.js compares them) */
const cube=(x,y)=>{const z=y-(x-(x&1))/2;return[x,-x-z,z]};
const hexDist=(ax,ay,bx,by)=>{const p=cube(ax,ay),q=cube(bx,by);return Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]),Math.abs(p[2]-q[2]))};
const hy=(x,y)=>y+.5+(x&1)*.5;
const cn=(x,y)=>COLS[x]+(y+1);
const CODE={fighter:'DA',missile:'RK',turret:'TU',flak:'IO',radar:'SC',fuel:'FU',repair:'RE',gen:'PY',keeper:'GK',overmind:'OM'};
const COL={fighter:'#ff6bd6',missile:'#ff4d6d',turret:'#ff5a5a',flak:'#ff9a3c',radar:'#b48cff',fuel:'#4fd18b',repair:'#47c8ff',gen:'#f5e04a',keeper:'#ffc94a',overmind:'#ff3355',salv:'#d9f7ff'};
const code=e=>CODE[e.type]+e.id;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ffList=f=>[0,1,2,3].filter(a=>f>>a&1);
const span=l=>l.length>1&&l[l.length-1]-l[0]===l.length-1?l[0]+'–'+l[l.length-1]:l.join(',');
/* the outer and inner wall rows (replay files from before v0.24.0 carry neither: their board had them on rows 8 and 18) */
const OUTER_Y=RULES.OUTER_Y??8,INNER_Y=RULES.INNER_Y??18,ARENA_Y0=RULES.ARENA_Y0??null,KEEP_Y=RULES.KEEP_Y??null;
/* v0.28.0: the Gatekeeper's arena, the last rows of Sector A in front of the sealed inner wall (older replay files have none) */
const inArena=y=>ARENA_Y0!=null&&y>=ARENA_Y0&&y<=KEEP_Y;
const zoneOf=y=>y<=OUTER_Y?'Space':inArena(y)?'Arena':y<=INNER_Y?'Sector A':y<ZONE_Y?'Sector B':'Approach zone';
/* format 2: the rows the Gatekeeper wakes, the Overmind's crossfire starts and its rockets launch (older files: unknown) */
const MAXROW=RULES.MAXROW??SPIRE_Y-1,KEEP_WAKE=RULES.KEEP_WAKE??null,OM_WAKE_Y=RULES.OM_WAKE_Y??null,ROCKET_Y=RULES.ROCKET_Y??null,NEED=RULES.NEED||null,ZONE_FLOOR=!!RULES.ZONE_FLOOR,FIGHT_START=RULES.FIGHT_START||null;
/* All Range Mode, as the game has it: the approach zone, and the arena while the Gatekeeper stands (v0.31.0) */
const keeperOf=S=>S.ents.find(e=>e.type==='keeper');
const arenaLive=S=>{const k=keeperOf(S);return!k||k.alive};
const armRow=(S,y)=>S.mode!=='train'&&(y>=ZONE_Y||inArena(y)&&arenaLive(S));
/* the edge force field: in All Range Mode no step goes back below the first row of the arena (v0.33.1) or of the approach
   zone (v0.35.1); the game raises a field along that row's back edge */
const edgeRow=S=>{const y=S.ship.y;return!armRow(S,y)?null:inArena(y)?ARENA_Y0:y>=ZONE_Y&&ZONE_FLOOR?ZONE_Y:null};
const keeperAwake=(S,k)=>!!k&&k.alive&&KEEP_WAKE!=null&&S.ship.y>=KEEP_WAKE&&S.ship.y<=KEEP_Y;
/* the boss fights without dice: on while the Skiff is in All Range Mode. pyIn: enemy turns until a fight's Pylon adds a shield;
   pyNext: the hex the next one is announced on, in the fight you're in. Playtest files from v0.49.0 kept the Gatekeeper's count as
   a number, kt. */
const freeOn=S=>!!S.df&&armRow(S,S.ship.y);
const pyIn=(S,e)=>e.boss==='gk'?S.df.kp?S.df.kp.t:S.df.kt:S.df.py.t;
const pyClock=S=>S.df?S.ship.y>=ZONE_Y?S.df.py:S.df.kp:null;
const pyNext=S=>{const p=pyClock(S);return p&&p.next?[p.next===1?1:W-2,(S.ship.y>=ZONE_Y?ZONE_Y:ARENA_Y0-1)+2]:null};
const odds=n=>n===1?'always':n+'+';
/* a warned line's to-hit roll on the Skiff in files from before v0.51.0 (1 more at ALT 3); since then 1, it always hits */
const needOn=(k,S)=>freeOn(S)?1:NEED&&NEED[k]!=null?NEED[k]+(S.ship.alt>=3?1:0):null;
/* the Gatekeeper's gems, by the way each one's line runs; stomps: whether this state has the stomp (format 5) */
const GEM={SW:'left crystal',S:'middle crystal',SE:'right crystal'},stomps=S=>!!S.posts;
/* the warned laser lines: the Overmind's crossfire (one shared roll across all warned spires) and the Gatekeeper's laser
   beams (its fan of three since v0.33.0; S.lance in the game's state) */
const onLine=(l,x,y)=>l.hexes.some(([a,b])=>a===x&&b===y);
/* the same for the Skiff: in a boss fight, relay beams and the reflected part of a beam pass beneath ALT 3 (DiceFree.strikes) */
const onSkiff=(l,S)=>{const{x,y,alt}=S.ship,i=l.hexes.findIndex(([a,b])=>a===x&&b===y);return i>=0&&!(freeOn(S)&&alt>2&&(l.relay||l.direct&&i>=l.direct))};
function warned(S){return[...(S.cf||[]).map(l=>({l,k:'crossfire',nm:`XF ${SECT_NAME[l.sec]}-${l.d}${l.direct?' ↳ '+cn(...l.hexes[l.direct-1]):''}`,from:`spire ${SECT_NAME[l.sec]}`})),
 ...(S.lance||[]).map(l=>stomps(S)?l.at?{l,k:'stomp',nm:'ST MARK',from:'the Gatekeeper, round where the Skiff stopped'}:{l,k:'stomp',nm:`ST ${l.d}`,from:`the Gatekeeper's ${GEM[l.d]} at ${cn(l.x,KEEP_Y)}`}:({l,k:'laser',nm:`${l.relay?'GR':'GL'} ${l.d}${l.direct?' ↳ '+cn(...l.hexes[l.direct-1]):''}`,from:`the Gatekeeper${l.relay?"'s relay":''} at ${cn(l.x,KEEP_Y)}`}))]}
/* the board's stretches, first and last row of each (0-based), for the zone band and the overview strip */
const ZONES=[['SPACE',0,OUTER_Y],...(ARENA_Y0!=null?[['SECTOR A',OUTER_Y+1,ARENA_Y0-1],['ARENA',ARENA_Y0,INNER_Y]]:[['SECTOR A',OUTER_Y+1,INNER_Y]]),['SECTOR B',INNER_Y+1,ZONE_Y-1],['APPROACH ZONE',ZONE_Y,SPIRE_Y-1],['OVERMIND',SPIRE_Y,L-1]];
const HURT=/−\d+ shield|hits you|rams you|you lose|crash/i;

/* ---------------- history: one snapshot at the start of every turn of the current level ---------------- */
const H={key:'',snaps:[],events:new Map(),view:-1}; // view -1 = live
function sumLaser(l){return l?{k:l.k,x:l.x,y:l.y,d:l.d,id:l.e?l.e.id:null,need:l.need||null,sec:l.sec,...(l.shielded?{shielded:true}:{}),...(l.pierce?{pierce:true}:{})}:null}
function sumOpts(){try{return A.options().map(o=>({x:o.x,y:o.y,a:o.a,cost:o.cost,haz:o.ev.length}))}catch(e){return[]}}
/* what the guns can do, worked out with the game's own rule so recorded turns need no game to draw:
   threat = the easiest hit any ray turret or ion tower has on each hex at the Skiff's ALT, needs = each gun's roll on the Skiff */
function guns(S){const s=S.ship,ghost=S.perk&&S.perk.k==='ghost'?RULES.ghostPenalty:0,threat={},needs={};
 const gs=S.ents.filter(e=>e.alive&&(e.type==='turret'||e.type==='flak')),pen=e=>(S.radar[e.zone]?1:0)+ghost;
 for(const g of gs){const n=A.DBG.gunNeed(g,s.x,s.y,s.alt,pen(g));if(n)needs[g.id]=n}
 for(let y=0;y<WALL_Y;y++)for(let x=0;x<W;x++){let best=0;for(const g of gs){const n=A.DBG.gunNeed(g,x,y,s.alt,pen(g));if(n&&(!best||n<best))best=n}if(best)threat[x+','+y]=best}
 return{threat,needs}}
/* the d20 each piece that can drop salvage needs on a kill (it moves with low shields or fuel and the pity bonus) */
function salvNeeds(){const o={};for(const t of RULES.SALV_TYPES||[])try{o[t]=A.salvNeed(t)}catch(e){}return o}
const extras=()=>({sneed:salvNeeds(),dice:A.opt&&A.opt.dice});
/* the checkpoint (v0.44.0) is a whole copy of the state as a string: a recorded turn keeps only that one is set */
function capture(S,final){const c=JSON.parse(JSON.stringify(S));delete c.log;if(c.cp)c.cp=true;return Object.assign({turn:S.turn,phase:S.phase,final:!!final,S:c,opts:S.phase==='move'&&!final?sumOpts():[],laser:S.phase!=='over'?(()=>{try{return sumLaser(A.laser())}catch(e){return null}})():null},guns(S),extras())}
function record(){if(!GAME)return false;const S=A.S;if(!S)return false;
 const key=[S.lab?.run,S.mode,S.seed,S.level,S.pilot,S.start&&S.start.tries].join('|');
 const last=H.snaps[H.snaps.length-1];
 if(key!==H.key||(last&&S.turn<last.turn)){H.key=key;H.snaps=[];H.events=new Map();H.view=-1}
 /* the ship's log is newest first and keeps 80 lines: regroup what it holds by turn, older turns stay as recorded */
 const by=new Map();for(const l of S.log){if(!by.has(l.t))by.set(l.t,[]);by.get(l.t).unshift({m:l.m,c:l.c})}
 for(const[t,v]of by)H.events.set(t,v);
 if(S.phase==='move'&&!A.busy&&!H.snaps.some(s=>s.turn===S.turn)){H.snaps.push(capture(S));return true}
 return false}

/* ---------------- the state being shown: live, or a recorded turn ---------------- */
function current(){if(!GAME&&H.view<0)H.view=H.snaps.length-1;if(H.view>=0&&H.snaps[H.view])return Object.assign({replay:true},H.snaps[H.view]);
 const S=A.S;return Object.assign({replay:false,turn:S.turn,phase:S.phase,S,opts:S.phase==='move'&&!A.busy?sumOpts():[],laser:(()=>{try{return S.phase!=='over'?sumLaser(A.laser()):null}catch(e){return null}})()},guns(S),extras())}
function derive(V){const S=V.S,s=S.ship,live=S.ents.filter(e=>e.alive),dead=S.ents.filter(e=>!e.alive);
 const need=e=>V.needs[e.id]||0,threatAt=(x,y)=>({best:V.threat[x+','+y]||0,n:V.threat[x+','+y]?1:0});
 const om=live.find(e=>e.type==='overmind')||S.ents.find(e=>e.type==='overmind');
 const down=om&&om.down||[],shOpen=om?[0,1,2,3,4].filter(i=>!om.shields.includes(i)&&!down.includes(i)).map(i=>SECT_NAME[i]):[];
 const dist=e=>e.type==='overmind'?Math.max(0,SPIRE_Y-s.y):hexDist(e.x,e.y,s.x,s.y);
 const sorted=live.slice().sort((a,b)=>dist(a)-dist(b)||a.id-b.id);
 const moves=new Map();for(const o of V.opts){const k=o.x+','+o.y;if(!moves.has(k))moves.set(k,[]);moves.get(k).push(o.a)}
 const lines=warned(S),cf=new Map();lines.forEach(w=>w.l.hexes.forEach(([x,y])=>{const k=x+','+y;cf.set(k,(cf.get(k)||[]).concat(w.nm))}));
 const on=lines.filter(w=>onSkiff(w.l,S)),keeper=keeperOf(S);
 return{S,s,live,dead,need,threatAt,om,shOpen,dist,sorted,moves,cf,lines,on,keeper,arm:y=>armRow(S,y),edge:edgeRow(S)}}

/* ---------------- text: the header lines, the entity notes and the Copy state dump ---------------- */
/* the shields the Overmind can hold and the Pylon clock of the fight you're in */
function freeText(S){const f=S.df,p=pyClock(S);return` · holds ${f.n} shield${f.n===1?'':'s'} (starts with ${f.shields}, ${f.gens} sector Pylon${f.gens===1?'':'s'} down), ${f.rockets} rocket${f.rockets===1?'':'s'} at once${p?p.at?p===f.kp&&stomps(S)?', Pylon up: shielded every turn':`, Pylon shield in ${p.t}`:`, next Pylon in ${p.t}${p.next?' at '+cn(...pyNext(S)):''}`:''}`}
function headLines(V,D){const{S,s,om,shOpen}=D;
 /* since v0.37.0 a perk counts uses, not turns: shots, thrust rolls or volleys of turret fire; a Deflector waits for a hit */
 const PU={overcharge:'shot',lock:'shot',coldburn:'roll',ghost:'volley'},pl=p=>p.k==='deflector'?'until hit':p.k==='lock'&&freeOn(S)?'until it goes through a shield':PU[p.k]?`${p.left} ${PU[p.k]}${p.left===1?'':'s'} left`:`${p.left} left`;
 const perk=(S.perk?` · perk ${S.perk.k} (${pl(S.perk)})`:'')+(S.bank?` · banked ${S.bank.k}`:'')+
  /* live only (v0.38.0): a perk swap the game is waiting on, Keep or Activate */
  (GAME&&!V.replay&&A.perkAsk?` · ASKING ${A.perkAsk.join(' or ')}`:'');
 const radar=Object.keys(S.radar||{}).filter(k=>S.radar[k]),k=D.keeper;
 /* live only: the die roll on screen now (the void, v0.36.0) */
 const vd=GAME&&!V.replay&&A.void&&A.void.on?A.void:null;
 const zone=zoneOf(s.y)+(D.arm(s.y)?' (All Range Mode)':inArena(s.y)?' (powered down: forward moves only)':'')+(D.edge!=null?` · edge field behind row ${D.edge+1}: no step back past it`:'');
 return[`v${VERSION} · seed ${S.seed} · Level ${S.level} · ${S.mode==='train'?'cadet run':S.pilots>1?`2 pilots (pilot ${S.pilot+1})`:'solo'} · turn ${S.turn} · phase ${S.phase==='fire'?'fire (Attack step)':S.phase} · ${freeOn(S)?`NO DICE · thrust ${S.thrust}`:`thrust die ${S.roll} → ${S.thrust} left`} · shot ${S.shot?'used':'ready'} · aim ${S.aim}${perk}${V.dice?` · die rolls ${V.dice}`:''}${vd?` · ROLLING NOW ${vd.tag||''} ${vd.die||''} → ${vd.v??'?'}${vd.word?' '+vd.word:''}`:''}`,
  `SKIFF ${cn(s.x,s.y)} ALT ${s.alt} · shields ${s.hull}/4 · fuel ${s.fuel} · score ${S.score} · ${zone}`+
  (S.pulse!=null?` · PULSE ALT ${S.pulse} · one shield, no roll`:'')+
  (D.on.length?` · ON WARNED LINE ${D.on.map(w=>w.nm+(needOn(w.k,S)?` (hits ${odds(needOn(w.k,S))})`:'')).join(', ')}`:'')+
  (radar.length?` · scanner dish down in ${radar.join(', ')}`:''),
  [k?`GATEKEEPER ${k.alive?`${cn(k.x,k.y)} · ${k.hp}/${SPEC.keeper.hp} ${stomps(S)?`crystals (${(k.gems||[]).join(' ')})${S.df&&S.df.hard?' · HARDER setting':''}`:'HP'} · ${k.sh?'SHIELDED (breaks on a hit) · ':''}${keeperAwake(S,k)?'awake':KEEP_WAKE!=null?`asleep until row ${KEEP_WAKE+1}`:'on its rail'}${walks(S,k)?' · '+walks(S,k):''} · wall ${S.cells[INNER_Y].some(c=>c.seal)?`row ${INNER_Y+1} sealed`:'open'}`:`down · wall open · arena powered down${S.cp?` · CHECKPOINT set: Continue flies on from row ${ARENA_Y0+1}${S.start&&S.start.conts?` (continues so far: ${S.start.conts})`:''}`:''}`}`:'',
   om?`OVERMIND spires down ${SPEC.overmind.hp-om.hp}/${SPEC.overmind.hp}${(om.down||[]).length?' ('+om.down.map(i=>SECT_NAME[i]).join(' ')+')':''} · shielded ${om.shields.map(i=>SECT_NAME[i]).join(' ')||'none'} · open ${shOpen.join(' ')||'none'}${S.df?freeText(S):''}${OM_WAKE_Y!=null?` · crossfire from row ${OM_WAKE_Y+1}, rockets from row ${ROCKET_Y+1}`:''}`:''].filter(Boolean).join(' · ')]}
/* the warned lines on one line of text: names, then each kind's to-hit roll */
function linesText(D){if(!D.lines.length)return'';const ks=[...new Set(D.lines.map(w=>w.k))];
 return D.lines.map(w=>w.nm).join(', ')+(D.lines.some(w=>w.l.direct)?' · ↳ mirror':'')+(freeOn(D.S)?' · always hit, one shield':(ks.includes('crossfire')?' · one shared XF roll':'')+ks.map(k=>NEED&&NEED[k]!=null?` · ${k==='laser'?'GL':'XF'} hits ${NEED[k]}+ (${NEED[k]+1}+ at ALT 3)`:'').join(''))}
/* salvage: the d20 a kill needs to drop a canister (format 2) */
function note(e,V,D){let n=note0(e,V,D);const sn=V.sneed&&V.sneed[e.type],ray=V.laser&&V.laser.id===e.id&&V.laser.k==='ent';
 const parts=[ray?`in ray line ${odds(V.laser.need)}`:'',n.t&&n.t!=='—'?n.t:'',sn==null?'':sn<=1?'salvage sure':`salvage ${sn}+`].filter(Boolean);
 return Object.assign({},n,{t:parts.join(' · ')||'—',ray:ray&&!n.hot})}
/* the Gatekeeper's next walk: the hexes it can stop on, one each way (keeperWalk in the game); before v0.51.0, its heading */
function walkTo(S,k,d){let x=k.x;const g=k.gems||['SW','SE'],l=g.includes('SW'),r=g.includes('SE'),e=RULES.KEEP_EDGE||0,lo=l&&!r?e:0,hi=W-1-(r&&!l?e:0);
 const on=()=>{if(x+d<lo||x+d>hi)d=x<lo?1:x>hi?-1:-d;x+=d};for(let n=k.step;n>0;n--)on();if(S.ship.y===k.y&&S.ship.x===x)on();return x}
const walks=(S,k)=>S.df&&k.step?`walks ${k.step} to ${[...new Set([-1,1].map(d=>cn(walkTo(S,k,d),k.y)))].join(' or ')}`
 :k.dir&&RULES.KEEP_STRIDE?`heads ${k.dir<0?'left (to A)':`right (to ${COLS[W-1]})`}, walks ${RULES.KEEP_STRIDE===6?'d6':`up to ${RULES.KEEP_STRIDE}`} hexes`:'';
function note0(e,V,D){const{S,s}=D;
 if(e.type==='turret'||e.type==='flak'){const n=D.need(e);return{t:n?`HITS SKIFF ${n}+`:e.type==='flak'?'ALT 1+ only':'—',hot:!!n}}
 if(e.type==='fighter')return{t:e.wait?'waits to launch':e.hunt>0?`hunts (${e.hunt} more)`:'breaks off'};
 if(e.type==='missile')return{t:'homing · '+(e.fresh?(RULES.FIRST_FLIGHT??2):3)+' hexes next'};
 if(e.boss)return{t:`${e.boss==='gk'&&stomps(D.S)?'shields the Gatekeeper while it stands':`shield in ${pyIn(D.S,e)}`} · kill: +2 fuel, back 2 turns later`};
 if(e.type==='gen')return{t:D.S.df?`kill: ${D.S.df.gens?'OM Pylon comes late':'−1 OM starting shield'}`:'kill: −1 OM shield'};
 if(e.type==='fuel')return{t:'+4 fuel'};
 if(e.type==='repair')return{t:'+1 shield'};
 if(e.type==='radar')return{t:`kill: ${e.zone} guns −1`};
 if(e.type==='overmind'){const xf=D.lines.filter(w=>w.k==='crossfire');return{t:`open ${D.shOpen.join(' ')||'none'}${xf.length?` · crossfire ${xf.map(w=>w.nm.slice(3)).join(' ')}`:''}${xf.some(w=>onSkiff(w.l,S))?' · SKIFF ON IT':''}`,hot:xf.some(w=>onSkiff(w.l,S))}}
 if(e.type==='keeper'){const gl=D.lines.filter(w=>w.k==='laser'||w.k==='stomp'),nm=w=>w.nm.replace(/^(GL|ST) /,''),on=gl.filter(w=>onSkiff(w.l,S));
  return{t:`${keeperAwake(D.S,e)?'awake':KEEP_WAKE!=null?`asleep until row ${KEEP_WAKE+1}`:'on its rail'} · ${stomps(S)?`crystals ${(e.gems||[]).join(' ')||'none'} · stomps`:'beams'} ${gl.length?gl.map(nm).join(' ')+(NEED?` ${odds(needOn('laser',D.S))}`:''):'none warned'}${on.length?' · SKIFF ON '+on.map(nm).join(' '):''} · ${walks(D.S,e)||'walks on a d6'}`,hot:on.length>0}}
 return{t:''}}
const salvText=c=>`${c.kind}${c.perk?' '+c.perk:''}${c.bank?' (banks: Use or P starts it)':''} · ${c.left} moves left`;
const hpOf=e=>e.boss?1:SPEC[e.type].hp;
const altOf=e=>SPEC[e.type].air?String(e.alt):'h'+SPEC[e.type].h;
const hexOf=e=>e.type==='overmind'?`A${SPIRE_Y+1}–I${WALL_Y+2}`:cn(e.x,e.y);
function rayText(V,S){const l=V.laser;if(!l)return'none';const t=l.k==='ent'?(()=>{const e=S.ents.find(q=>q.id===l.id);return(e?code(e):'?')+(e&&e.type==='overmind'?' '+SECT_NAME[l.sec]:'')+(l.need===1?l.pierce?' goes through its shield':l.shielded?' breaks its shield':' always hits':' needs '+l.need+'+')})():{wall:'wall',fence:'force field',shield:'shield ('+SECT_NAME[l.sec]+')',dead:'dead spire ('+SECT_NAME[l.sec]+')',armour:'OVERMIND armour',over:'passes over OVERMIND',none:'nothing'}[l.k]||l.k;return`${l.d} → ${t} at ${cn(l.x,l.y)}`}
function dump(){const V=current(),D=derive(V),{S,s}=D,pad=(v,n)=>String(v).padEnd(n),out=[];
 out.push(`ASTRO RUSH DEBUG ${V.replay?`REPLAY of turn ${V.turn} (${V.final?'end of game':'start of turn'})`:'LIVE'}${FILE?' from file '+FILE.name:''}`);
 for(const l of headLines(V,D))if(l)out.push(l);
 if(GAME&&!V.replay&&A.void&&A.void.on)out.push(`(a die roll is on screen: the state is mid-turn)`);
 out.push(`MOVES ${V.opts.length}: `+[...D.moves].map(([k,a])=>{const[x,y]=k.split(',').map(Number);return cn(x,y)+'@'+a.sort().join('/')}).join(' '));
 out.push(`RAY ${rayText(V,S)}`);
 /* All Range Mode rows and the edge field */
 const armRows=[];for(let y=0;y<=MAXROW;y++)if(D.arm(y))armRows.push(y+1);
 const runs=[];for(const r of armRows){const l=runs[runs.length-1];if(l&&l[1]===r-1)l[1]=r;else runs.push([r,r])}
 out.push(`ALL RANGE MODE rows ${runs.map(([a,b])=>a===b?a:a+'–'+b).join(', ')||'none'}${ARENA_Y0!=null&&!arenaLive(S)?' (the arena powered down when the Gatekeeper fell)':''} · EDGE FIELD ${D.edge!=null?`behind row ${D.edge+1}: no step back past it`:'none'}${FIGHT_START&&S.mode!=='train'&&S.ship.y<ZONE_Y?` · OVERMIND FIGHT starts on ${cn(FIGHT_START.x,FIGHT_START.y)}`:''}`);
 const pos=(GAME&&!V.replay&&A.edge)?A.edge:null;if(pos&&pos.on&&pos.y0!==D.edge)out.push(`  (the 3D field stands behind row ${pos.y0+1})`);
 for(const w of D.lines){const n=needOn(w.k,S);out.push(`${w.k==='stomp'?'STOMP LINE':w.k==='laser'?'LASER BEAM':'CROSSFIRE'} ${w.nm} from ${w.from}${w.l.at?'':` going ${w.l.d}`}${n?n===1?', always hits':`, hits the Skiff on ${n}+`:''}${onSkiff(w.l,S)?' · SKIFF ON IT':''}: ${w.l.hexes.map(([x,y])=>cn(x,y)).join(' ')}${w.l.stop?` · STOPS before the ${(SPEC[w.l.stop.type]||{name:w.l.stop.type}).name}${w.l.stop.x!=null?' on '+cn(w.l.stop.x,w.l.stop.y):''} (v0.42.2: a ground piece stops it; its hex and the hexes behind are safe)`:''}`)}
 if((S.posts||[]).length)out.push(`LIGHT POSTS (one shield to fly into, once a move, at any ALT): ${S.posts.map(q=>`${cn(q.x,q.y)} ${q.t} turn${q.t===1?'':'s'}`).join(', ')}`);
 const sealed=S.cells[INNER_Y]?S.cells[INNER_Y].map((c,x)=>c.seal&&c.w?x:-1).filter(x=>x>=0):[];
 if(sealed.length)out.push(`SEALED WALL row ${INNER_Y+1} ${sealed.length===W?COLS[0]+'–'+COLS[W-1]:sealed.map(x=>COLS[x]).join(',')} W${S.cells[INNER_Y][sealed[0]].w}: nothing passes until the Gatekeeper falls, then it sinks${KEEP_Y!=null&&S.cells[INNER_Y-1][0].pit?` (row ${INNER_Y}, the trench behind its track, is closed with it)`:''}`);
 if(GAME&&!V.replay){const sb=A.shb||{},ks=Object.keys(sb).filter(k=>sb[k]>0&&sb[k]<1);if(ks.length)out.push(`SHIELDS BUILDING ${ks.map(k=>SECT_NAME[k]+' '+sb[k]).join(', ')} (0 = gone, 1 = whole)`)}
 const walls=[];for(let y=0;y<L;y++){const r=[];for(let x=0;x<W;x++){const c=S.cells[y][x];if(c.w||c.f)r.push(cn(x,y)+':'+(c.w?'W'+c.w+(c.seal?' sealed':''):'')+(c.f?'F'+span(ffList(c.f)):''))}if(r.length)walls.push(`row ${y+1}: ${r.join(' ')}`)}
 out.push('WALLS (W = wall height, F = force field at those ALTs)');walls.forEach(w=>out.push('  '+w));
 out.push('');out.push('ID     TYPE           HEX       ALT HP   DIST NOTE');
 out.push(pad('SK',7)+pad('Skiff',15)+pad(cn(s.x,s.y),10)+pad(s.alt,4)+pad(s.hull+'/4',5)+pad(0,5)+`fuel ${s.fuel}`);
 for(const e of D.sorted)out.push(pad(code(e),7)+pad(SPEC[e.type].name,15)+pad(hexOf(e),10)+pad(altOf(e),4)+pad(e.hp+'/'+hpOf(e),5)+pad(D.dist(e),5)+note(e,V,D).t);
 for(const c of S.salv||[])out.push(pad('SV'+c.id,7)+pad('Salvage',15)+pad(cn(c.x,c.y),10)+pad('0',4)+pad('-',5)+pad(hexDist(c.x,c.y,s.x,s.y),5)+salvText(c));
 out.push(`destroyed: ${D.dead.map(e=>code(e)+' '+cn(e.x,e.y)).join(', ')||'none'}`);
 out.push('');out.push('HISTORY (Skiff at the start of each turn, then that turn\'s log)');
 const turns=new Set([...H.snaps.map(h=>h.turn),...H.events.keys()]);
 for(const t of[...turns].sort((a,b)=>a-b)){const h=H.snaps.find(q=>q.turn===t);const p=h?`${cn(h.S.ship.x,h.S.ship.y)}@${h.S.ship.alt} sh${h.S.ship.hull} fu${h.S.ship.fuel}`:'(not recorded)';
  out.push(`T${t} ${p}: `+(H.events.get(t)||[]).map(e=>e.m).join(' | '))}
 return out.join('\n')}

/* ---------------- the board ---------------- */
/* The board is a strip that scrolls sideways on its own: GX is the room left at each end for the column letters, which
   sit in gutters pinned to both edges of the strip; TOP holds the zone band and the row numbers. */
const GX=30,TOP=44;
const px=(x,y,dim)=>[GX+hy(x,y)*dim.h,TOP+x*.75*dim.w+dim.w/2];
function board(V,D,dim){const{S,s}=D,{w,h,fs}=dim,BW=(L+.5)*h,BH=7*w;
 const P=(x,y)=>px(x,y,dim);
 const poly=(cx,cy,k=1)=>{const a=w/2*k,b=h/2*k,q=w/4*k;return[[0,a],[b,q],[b,-q],[0,-a],[-b,-q],[-b,q]].map(([dx,dy])=>(cx+dx).toFixed(1)+','+(cy+dy).toFixed(1)).join(' ')};
 let g='',t='';const next=pyNext(S);
 const chip=(cx,cy,label,bg,fg='#0f1117',ring)=>{const bw=Math.max(h*.6,label.length*fs*.64+6);return`<rect x="${(cx-bw/2).toFixed(1)}" y="${(cy-fs*.66).toFixed(1)}" width="${bw.toFixed(1)}" height="${(fs*1.3).toFixed(1)}" rx="3" fill="${bg}"${ring?` stroke="${ring}" stroke-width="2"`:''}/><text x="${cx.toFixed(1)}" y="${(cy+fs*.38).toFixed(1)}" font-size="${fs}" font-weight="700" fill="${fg}" text-anchor="middle">${esc(label)}</text>`};
 for(let y=0;y<L;y++)for(let x=0;x<W;x++){const[cx,cy]=P(x,y),c=S.cells[y][x],k=x+','+y;
  if(y>=WALL_Y){g+=`<polygon points="${poly(cx,cy)}" fill="#24242e" stroke="#3a3d4c" stroke-width="1"/>`;continue}
  const spi=y===SPIRE_Y?SPIRES.indexOf(x):-1;
  if(spi>=0){const sh=D.om&&D.om.shields.includes(spi),dn=!D.om||!D.om.alive||(D.om.down||[]).includes(spi);g+=`<polygon points="${poly(cx,cy)}" fill="${dn?'#2a2a33':sh?'#1d3550':'#5a1424'}" stroke="${dn?'#55576a':sh?'#7ad7ff':'#ff3355'}" stroke-width="1.5"/>`;continue}
  /* purple floor: All Range Mode (the approach zone; the arena while the Gatekeeper stands); violet: the sealed wall */
  let fill=D.arm(y)?'#241d48':'#191c28';const th=D.threatAt(x,y);if(th.n)fill=th.best<=4?'#4d1c24':th.best===5?'#3b1b24':'#2e1b24';if(c.w)fill=c.seal?'#3d2a66':'#4b4f5e';
  g+=`<polygon points="${poly(cx,cy)}" fill="${fill}" stroke="${c.w&&c.seal?'#9a6bff':'#383d52'}" stroke-width="${c.w&&c.seal?1.5:1}"/>`;
  /* a light post, and the turns it still stands for */
  const lit=(S.posts||[]).find(q=>q.x===x&&q.y===y);
  if(lit){g+=`<polygon class="dv-post" points="${poly(cx,cy,.9)}" fill="#ffb02e44" stroke="#ffb02e" stroke-width="1.5"/>`;t+=`<text x="${cx.toFixed(1)}" y="${(cy-w*.3).toFixed(1)}" font-size="${(fs*.78).toFixed(1)}" font-weight="700" fill="#ffd27a" text-anchor="middle">LP ${lit.t}</text>`}
  if(D.cf.has(k))g+=`<polygon points="${poly(cx,cy,.9)}" fill="url(#dvxf)" stroke="#ff3355" stroke-width="1.5"/>`;
  /* where the Overmind fight starts, wherever the Skiff crosses into the approach zone: marked until it does */
  if(FIGHT_START&&S.mode!=='train'&&s.y<ZONE_Y&&x===FIGHT_START.x&&y===FIGHT_START.y)g+=`<polygon class="dv-start" points="${poly(cx,cy,.8)}" fill="none" stroke="#ffc94a" stroke-width="2" stroke-dasharray="4 3"/>`;
  if(D.moves.has(k))g+=`<polygon points="${poly(cx,cy,.84)}" fill="none" stroke="#3dffa8" stroke-width="2"/>`;
  if(c.f&&!c.w)g+=`<polygon points="${poly(cx,cy,.72)}" fill="none" stroke="#7ad7ff" stroke-width="1.2" stroke-dasharray="3 2"/>`;
  /* boss fights: where the next Pylon rises */
  if(next&&x===next[0]&&y===next[1])g+=`<polygon class="dv-next" points="${poly(cx,cy,.8)}" fill="none" stroke="#f5e04a" stroke-width="2" stroke-dasharray="4 3"/>`;
  const here=D.live.filter(e=>e.type!=='overmind'&&e.x===x&&e.y===y),salv=(S.salv||[]).filter(q=>q.x===x&&q.y===y),ship=s.x===x&&s.y===y;
  const busyHex=here.length||salv.length||ship;
  t+=`<text x="${cx.toFixed(1)}" y="${(cy+(busyHex||c.w||c.f?-w*.2:fs*.35)).toFixed(1)}" font-size="${(busyHex||c.w||c.f?fs*.82:fs*.9).toFixed(1)}" fill="${busyHex?'#d3d8e6':'#838ba0'}" text-anchor="middle">${cn(x,y)}</text>`;
  if((c.w||c.f)&&!busyHex)t+=`<text x="${cx.toFixed(1)}" y="${(cy+w*.24).toFixed(1)}" font-size="${(fs*.82).toFixed(1)}" font-weight="700" fill="${c.w&&c.seal?'#d9c6ff':c.w?'#f0f0f0':'#7ad7ff'}" text-anchor="middle">${(c.w?(c.pit?'PIT ':c.seal?'SEAL ':'')+'W'+c.w:'')+(c.f?(c.w?' ':'')+'F'+span(ffList(c.f)):'')}</text>`;
  const chips=[];if(ship)chips.push(['SK@'+s.alt,'#ffffff','#0b2a80','#3d7bff']);
  for(const e of here)chips.push([code(e)+(SPEC[e.type].air?'@'+e.alt:e.boss?e.boss==='gk'&&stomps(S)?'':' in '+pyIn(S,e):e.type==='keeper'&&e.dir?(e.dir<0?'◀':'▶'):''),COL[e.type],undefined,e.sh?'#7ad7ff':undefined]);
  for(const q of salv)chips.push(['SV'+q.id,COL.salv]);
  chips.forEach((ch,i)=>{t+=chip(cx,cy+w*.06+(i-(chips.length-1)/2)*fs*1.35,...ch)})}
 /* the Gatekeeper's rail: gold dashes along its row while it stands (files from before v0.54.0) */
 if(!stomps(S)&&D.keeper&&D.keeper.alive&&KEEP_Y!=null)g+=`<polyline points="${[...Array(W).keys()].map(x=>P(x,KEEP_Y).map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#ffc94a" stroke-width="3" stroke-dasharray="7 5" stroke-opacity=".75"/>`;
 /* the edge force field: a cyan bar along the back edges of the row no step goes back past. A hex's back edges face the
    row behind; on even columns its two back corners' edges do too (odd columns sit half a row higher) */
 if(D.edge!=null){const y=D.edge;let d='';for(let x=0;x<W;x++){const[cx,cy]=P(x,y),a=w/2,b=h/2,q=w/4;
   const pts=x&1?[[-b,-q],[-b,q]]:[[0,-a],[-b,-q],[-b,q],[0,a]];d+='M'+pts.map(([dx,dy])=>(cx+dx).toFixed(1)+','+(cy+dy).toFixed(1)).join('L')}
  g+=`<path d="${d}" fill="none" stroke="#7ae8ff" stroke-opacity=".25" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#bff6ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;}
 /* the Skiff's path: one dot per recorded turn start, numbered, red where that turn hurt the ship. A continue from the
    checkpoint (v0.44.0) starts a new stretch of line back in the arena, its first dot ringed (C1 = the first continue) */
 const conts=q=>q.start&&q.start.conts||0;
 const upto=V.replay?H.view:H.snaps.length-1,pts=H.snaps.slice(0,upto+1).map(q=>({t:q.turn,x:q.S.ship.x,y:q.S.ship.y,a:q.S.ship.alt,c:conts(q.S)}));
 if(!V.replay&&(!pts.length||pts[pts.length-1].x!==s.x||pts[pts.length-1].y!==s.y||pts[pts.length-1].a!==s.alt))pts.push({t:S.turn,x:s.x,y:s.y,a:s.alt,c:conts(S),now:true});
 for(const c of new Set(pts.map(p=>p.c))){const run=pts.filter(p=>p.c===c);
  if(run.length>1)g+=`<polyline points="${run.map(p=>P(p.x,p.y).map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#fff36b" stroke-width="1.5" stroke-opacity=".5"/>`;
  if(c){const[cx,cy]=P(run[0].x,run[0].y);g+=`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="7" fill="none" stroke="#fff36b" stroke-width="1.5"/><text x="${(cx+h*.3).toFixed(1)}" y="${(cy-w*.3).toFixed(1)}" font-size="${(fs*.78).toFixed(1)}" font-weight="700" fill="#fff36b">C${c}</text>`}}
 const tags=[];pts.forEach((p,i)=>{const[cx,cy]=P(p.x,p.y),hurt=(H.events.get(p.t)||[]).some(e=>HURT.test(e.m));
  g+=`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.2" fill="${hurt?'#ff3355':'#fff36b'}"/>`;
  if(i<pts.length-1||V.replay)tags.push(`<text x="${(cx-h*.42).toFixed(1)}" y="${(cy+w*.42).toFixed(1)}" font-size="${(fs*.78).toFixed(1)}" font-weight="700" fill="${hurt?'#ff6b80':'#fff36b'}">T${p.t}</text>`)});
 /* the Overmind's armour rows: OVERMIND in large letters, top to bottom across their blank hexes (the user's ask, v0.37.1) */
 /* half a hex clear above and below; a 2 px black outline (a 4 px stroke painted under the fill shows 2 px outside it) */
 {const n=8,pad=w/2,slot=(BH-2*pad)/n,fz=Math.min(slot*.86,(L-WALL_Y)*h*.8),ax0=GX+(WALL_Y+(L-WALL_Y+.5)/2)*h;
  t+=`<g font-size="${fz.toFixed(1)}" font-weight="900" fill="#ff3355" stroke="#000" stroke-width="4" stroke-linejoin="round" paint-order="stroke" text-anchor="middle" dominant-baseline="central" style="pointer-events:none">${[...'OVERMIND'].map((c,i)=>`<text x="${ax0.toFixed(1)}" y="${(TOP+pad+slot*(i+.5)).toFixed(1)}">${c}</text>`).join('')}</g>`}
 /* OVERMIND spire labels, on the spires */
 if(D.om)SPIRES.forEach((x,i)=>{const sh=D.om.shields.includes(i),dn=!D.om.alive||(D.om.down||[]).includes(i);const[cx,cy]=P(x,SPIRE_Y);
  t+=`<text x="${cx.toFixed(1)}" y="${(cy-fs*.15).toFixed(1)}" font-size="${fs}" font-weight="700" fill="#fff" text-anchor="middle">OM ${SECT_NAME[i]}</text><text x="${cx.toFixed(1)}" y="${(cy+fs*.95).toFixed(1)}" font-size="${(fs*.85).toFixed(1)}" fill="${dn?'#9aa3b5':sh?'#7ad7ff':'#ff8a9c'}" text-anchor="middle">${dn?'DOWN':sh?'SHIELD':'OPEN'}</text>`});
 /* warned line names (XF = a spire's crossfire, ST = the lines the Gatekeeper stomps, GL = its laser beams before v0.54.0) with their roll on the Skiff, at the far end of each line */
 const ends=new Map();
 for(const w of D.lines){
  const last=w.l.hexes.at(-1);if(!last)continue;
  const key=last.join(',');
  if(!ends.has(key))ends.set(key,[]);
  ends.get(key).push(w)
 }
 for(const group of ends.values()){
  const {l,k,nm}=group[0],[x,y]=l.hexes.at(-1),[cx,cy]=P(x,y),n=needOn(k,S);
  const label=group.length===1?nm:k==='stomp'?'ST':k==='laser'?'GL':'XF '+[...new Set(group.map(w=>SECT_NAME[w.l.sec]))].join('/');
  t+=`<text x="${cx.toFixed(1)}" y="${(cy+w*.44).toFixed(1)}" font-size="${(fs*.8).toFixed(1)}" font-weight="700" fill="${k!=='crossfire'?'#ffb14a':'#ff5c7a'}" text-anchor="middle" paint-order="stroke" stroke="#0f1117" stroke-width="3">${esc(label)}${n?' '+odds(n):''}</text>`
 }
 /* the ray: from the Skiff to where it stops */
 if(V.laser&&(V.laser.x!==s.x||V.laser.y!==s.y)){const[a,b]=P(s.x,s.y),[c,d]=P(V.laser.x,V.laser.y);g+=`<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" stroke="#fff36b" stroke-width="2" stroke-dasharray="5 3"/>`}
 /* row numbers along the top and bottom (the column letters are in the pinned gutters), and the zone band above them */
 const nfs=Math.min(14,fs+1.5);let ax='';
 for(let y=0;y<L;y++){ax+=`<text x="${(GX+(y+.5)*h).toFixed(1)}" y="${TOP-6}" font-size="${nfs.toFixed(1)}" font-weight="600" fill="#f5c542" text-anchor="middle">${y+1}</text><text x="${(GX+(y+1)*h).toFixed(1)}" y="${(TOP+BH+17).toFixed(1)}" font-size="${nfs.toFixed(1)}" font-weight="600" fill="#f5c542" text-anchor="middle">${y+1}</text>`}
 ZONES.forEach(([n,a,b],i)=>{const x0=GX+(a+(a?.25:0))*h,x1=GX+(b+(b===L-1?1.5:1.25))*h;
  /* the longest label that fits the band; syncWin() slides it along so it stays in sight while the band is */
  const fit=[`${n} · rows ${a+1}–${b+1}${i===ZONES.length-1?` · spires ${SPIRE_Y+1}, armour ${WALL_Y+1}–${L}`:''}${i===0?' · forward ▶':''}`,`${n} · rows ${a+1}–${b+1}`,`${n} ${a+1}–${b+1}`,`${n.replace(' ZONE','')} ${a+1}–${b+1}`].find(l=>l.length*7.6+12<x1-x0)||n.replace(' ZONE','');
  ax+=`<rect x="${x0.toFixed(1)}" y="3" width="${(x1-x0-2).toFixed(1)}" height="17" rx="3" fill="${i%2?'#1b2030':'#232840'}"/><text class="dv-band" data-a="${x0.toFixed(1)}" data-b="${(x1-2).toFixed(1)}" x="${(x0+6).toFixed(1)}" y="15.5" font-size="11.5" font-weight="700" fill="#c3c8d6" letter-spacing=".06em">${fit}</text>`});
 return`<svg class="dv-board" width="${(GX*2+BW).toFixed(0)}" height="${(TOP+BH+24).toFixed(0)}" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="dvxf" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="6" fill="#ff335566"/></pattern></defs>${g}${t}${tags.join('')}${ax}</svg>`}
/* the column letters, in a gutter pinned to each edge of the strip so they stay in sight however far it scrolls */
function gutter(dim){const H2=TOP+7*dim.w+24;let t='';for(let x=0;x<W;x++)t+=`<text x="${GX/2}" y="${(px(x,0,dim)[1]+5).toFixed(1)}" font-size="15" font-weight="700" fill="#f5c542" text-anchor="middle">${COLS[x]}</text>`;
 return`<svg width="${GX}" height="${H2.toFixed(0)}" xmlns="http://www.w3.org/2000/svg">${t}</svg>`}
/* the overview: the whole board at a glance, one cell per hex, with the stretch the strip shows outlined; click or drag to go there */
function overview(V,D){const{S,s}=D;let r='';
 for(let y=0;y<L;y++)for(let x=0;x<W;x++){const c=S.cells[y][x],X=(y+(x&1)*.5).toFixed(1);
  const fill=y>=WALL_Y?'#2c2c38':y===SPIRE_Y&&SPIRES.includes(x)?'#7a2a44':c.w?(c.seal?'#6b4fb0':'#6a6f82'):D.threatAt(x,y).n?'#4d1c24':D.cf.has(x+','+y)?'#5a1a30':D.arm(y)?'#2a2350':(ZONES.findIndex(z=>y>=z[1]&&y<=z[2])%2?'#1b2030':'#232840');
  r+=`<rect x="${X}" y="${x}" width="1" height="1" fill="${fill}"/>`;
  const e=D.live.find(q=>q.type!=='overmind'&&q.x===x&&q.y===y);if(e)r+=`<rect x="${X}" y="${x}" width="1" height="1" fill="${COL[e.type]}"/>`}
 for(const[,a]of ZONES)if(a)r+=`<line x1="${a+.25}" y1="0" x2="${a+.25}" y2="${W}" stroke="#f5c542" stroke-width="1" vector-effect="non-scaling-stroke" stroke-opacity=".6"/>`;
 r+=`<rect x="${s.y+(s.x&1)*.5-.1}" y="${s.x-.35}" width="1.2" height="1.7" fill="#fff" stroke="#3d7bff" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
 return`<svg viewBox="0 0 ${L+.5} ${W}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${r}</svg>`+
  ZONES.map(([n,a])=>`<span class="dv-zl" style="left:${((a+(a?.25:0))/(L+.5)*100).toFixed(2)}%">${n.replace(' ZONE','')}</span>`).join('')+'<div class="dv-win"></div>'}

/* ---------------- the entity table ---------------- */
function rows(V,D){const{S,s}=D,r=[];
 r.push(`<tr><td><span class="dv-chip" style="background:#fff;color:#0b2a80;box-shadow:inset 0 0 0 2px #3d7bff">SK</span></td><td>Skiff</td><td>${cn(s.x,s.y)}</td><td>${s.alt}</td><td>${s.hull}/4</td><td>0</td><td>fuel ${s.fuel} · ${V.opts.length} moves</td></tr>`);
 for(const e of D.sorted){const n=note(e,V,D);r.push(`<tr><td><span class="dv-chip" style="background:${COL[e.type]}">${code(e)}</span></td><td>${esc(SPEC[e.type].name)}</td><td>${hexOf(e)}</td><td>${altOf(e)}</td><td>${e.hp}/${hpOf(e)}</td><td>${D.dist(e)}</td><td${n.hot?' class="dv-hot"':n.ray?' class="dv-ray"':''}>${esc(n.t)}</td></tr>`)}
 for(const c of S.salv||[])r.push(`<tr><td><span class="dv-chip" style="background:${COL.salv}">SV${c.id}</span></td><td>Salvage</td><td>${cn(c.x,c.y)}</td><td>0</td><td>–</td><td>${hexDist(c.x,c.y,s.x,s.y)}</td><td>${esc(salvText(c))}</td></tr>`);
 return r}
function tables(V,D,split){const head='<tr><th>ID</th><th>Type</th><th>Hex</th><th>ALT</th><th>HP</th><th>Dist</th><th>Note</th></tr>',r=rows(V,D);
 const parts=split?[r.slice(0,Math.ceil(r.length/2)),r.slice(Math.ceil(r.length/2))]:[r];
 return`<div class="dv-tables">${parts.map(p=>`<table>${head}${p.join('')}</table>`).join('')}</div><div class="dv-dead">destroyed (${D.dead.length}): ${D.dead.map(e=>code(e)+' '+cn(e.x,e.y)).join(' · ')||'none'}</div>`}
function events(V){const upto=V.turn,ts=[...H.events.keys()].filter(t=>t<=upto).sort((a,b)=>b-a).slice(0,10);
 return ts.map(t=>{const h=H.snaps.find(q=>q.turn===t),ev=H.events.get(t)||[];
  return`<div class="dv-ev${t===upto?' dv-now':''}"><b>T${t}</b> ${h?`<i>${cn(h.S.ship.x,h.S.ship.y)}@${h.S.ship.alt}</i> `:''}${ev.map(e=>`<span class="${e.c==='bad'?'dv-bad':e.c==='sys'?'dv-sys':''}">${esc(e.m)}</span>`).join(' · ')}</div>`}).join('')||'<div class="dv-ev">No events yet.</div>'}
const KEY=`<div class="dv-key"><span><i class="sw" style="background:#fff;box-shadow:inset 0 0 0 2px #3d7bff"></i>SK Skiff @ALT</span>${['turret','flak','radar','fuel','repair','gen','fighter','missile','keeper'].map(k=>`<span><i class="sw" style="background:${COL[k]}"></i>${CODE[k]} ${k==='flak'?'ion tower':k==='gen'?'Pylon':k==='fighter'?'Dart':k==='missile'?'rocket':k==='turret'?'turret':k==='radar'?'scanner':k==='keeper'?'Gatekeeper':k==='fuel'?'fuel pod':'repair'}</span>`).join('')}<span><i class="sw" style="background:${COL.salv}"></i>SV salvage</span>
<span><i class="sw" style="box-shadow:inset 0 0 0 2px #3dffa8"></i>legal move this turn</span><span><i class="sw" style="background:#4d1c24"></i>a gun reaches the Skiff's ALT there (darker = easier hit)</span><span style="white-space:normal"><i class="sw" style="background:repeating-linear-gradient(45deg,#ff335588 0 3px,transparent 3px 6px);box-shadow:inset 0 0 0 1px #ff3355"></i>warned laser line and its roll on the Skiff: XF E-SW = spire E's crossfire going SW, ST S = the line the Gatekeeper's middle crystal stomps going S, ST MARK = the hexes round where the Skiff stopped (GL and GR: its beams and relay in older replays)</span><span><i class="sw" style="background:#241d48;box-shadow:inset 0 0 0 1px #4a3f78"></i>All Range Mode floor (the arena only while the Gatekeeper stands)</span><span><i class="sw" style="border:1px dashed #ffc94a"></i>the Overmind fight starts here</span><span><i class="sw" style="border:1px dashed #f5e04a"></i>dice-free: the next Pylon rises here (PY in 3 = its next shield in 3 turns)</span><span><i class="sw" style="background:#bff6ff;height:4px;vertical-align:2px"></i>EDGE force field: no step back past it</span><span><i class="sw" style="background:#ffb02e44;box-shadow:inset 0 0 0 1px #ffb02e"></i>LP 2 light post: one shield to fly into, stands for 2 more turns</span><span><i class="sw" style="background:#3d2a66;box-shadow:inset 0 0 0 1px #9a6bff"></i>SEAL W4 sealed wall: sinks when the Gatekeeper falls</span><span><i class="sw" style="background:#fff36b;border-radius:50%"></i>Skiff path: T7 = where turn 7 started (red = hit during that turn; C1 ringed = the first continue from the checkpoint)</span><span>dashed yellow = ray · W3 wall height · F2–3 force field at ALT 2–3 · @2 flying at ALT 2 · h1 ground piece height · salvage 17+ = the d20 a kill needs to drop a canister</span></div>`;

/* ---------------- the overlay ---------------- */
/* The view fills the window and never scrolls as a whole: the header, the bar, the overview and the board strip keep
   their places, the strip scrolls sideways on its own, and the panels under it share what height is left, each
   scrolling up and down by itself (on a narrow screen they stack and scroll together). */
const CSS=`#dv{position:fixed;inset:0;z-index:2147483000;background:#0f1117;color:#e6e8ee;overflow:hidden;display:flex;flex-direction:column;font:13px/1.35 system-ui,-apple-system,"Segoe UI",Arial,sans-serif}
#dv>*{flex:none}
#dv[hidden]{display:none}
#dv .dv-top{padding:6px 12px;background:#1a1d27;border-bottom:2px solid #f5c542;font:12.5px/1.5 ui-monospace,Menlo,Consolas,"DejaVu Sans Mono",monospace;white-space:pre-wrap;position:relative}
#dv.dv-replay .dv-top{border-bottom-color:#ff6bd6;background:#24182b}
#dv .dv-top b{color:#f5c542}#dv.dv-replay .dv-top b.dv-mode{color:#ff6bd6}
#dv .dv-bar{display:flex;gap:8px;align-items:center;padding:5px 12px;background:#141722;border-bottom:1px solid #2a2f40;font-size:12.5px;color:#c3c8d6;flex-wrap:wrap}
#dv button{font:600 12.5px system-ui,sans-serif;background:#2a2f40;color:#e6e8ee;border:1px solid #444b62;border-radius:4px;padding:3px 10px;cursor:pointer}
#dv button.dv-copy{background:#f5c542;color:#111;border-color:#f5c542}
#dv input[type=range]{flex:1;min-width:160px;max-width:520px;accent-color:#ff6bd6}
#dv .dv-map{position:relative;height:44px;margin:6px 12px 0;border:1px solid #2a2f40;border-radius:4px;overflow:hidden;cursor:pointer;touch-action:none}
#dv .dv-map svg{display:block;width:100%;height:100%}
#dv .dv-zl{position:absolute;top:1px;margin-left:3px;padding:0 3px;border-radius:2px;background:#0f1117c0;color:#f5c542;font:700 9.5px/1.3 system-ui,sans-serif;letter-spacing:.05em;pointer-events:none;white-space:nowrap}
#dv .dv-win{position:absolute;top:0;bottom:0;border:2px solid #fff;border-radius:3px;box-shadow:0 0 0 999px #0f111770;pointer-events:none}
#dv .dv-strip{position:relative;margin-top:4px}
#dv .dv-scroll{overflow-x:auto;overflow-y:hidden;cursor:grab;scrollbar-color:#f5c542 #1a1d27}
#dv .dv-scroll.dv-drag{cursor:grabbing;user-select:none}
#dv .dv-scroll svg{display:block}
#dv .dv-gut{position:absolute;top:0;width:${GX}px;background:#0f1117e8;pointer-events:none}
#dv .dv-gut svg{display:block}#dv .dv-gl{left:0;border-right:1px solid #2a2f40}#dv .dv-gr{right:0;border-left:1px solid #2a2f40}
#dv svg text{font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif}
#dv .dv-low{flex:1 1 0;min-height:0;display:flex;gap:10px;padding:6px 10px 10px;align-items:stretch}
#dv .dv-panel{background:#151823;border:1px solid #2a2f40;border-radius:6px;padding:8px;overflow:auto;min-height:0}
#dv .dv-p1{flex:2.3;min-width:0}#dv .dv-p2{flex:1;min-width:300px}
@media (max-width:820px){#dv .dv-low{flex-direction:column;overflow:auto}#dv .dv-panel{flex:none;overflow:visible;overflow-x:auto;min-width:0}
 #dv .dv-top{font-size:11px;padding:4px 8px}#dv .dv-bar{gap:5px;padding:4px 8px}#dv .dv-bar>span{display:none}#dv button{padding:3px 7px}#dv input[type=range]{min-width:80px}}
#dv .dv-panel h3{margin:0 0 6px;font:700 11.5px system-ui,sans-serif;color:#9aa3b5;letter-spacing:.08em}
#dv .dv-tables{display:flex;gap:12px}
#dv table{border-collapse:collapse;font:12.5px/1.25 ui-monospace,Menlo,Consolas,"DejaVu Sans Mono",monospace;flex:1}
#dv th{text-align:left;color:#9aa3b5;font-weight:400;border-bottom:1px solid #3a3f52;padding:2px 6px}
#dv td{padding:2px 6px;border-bottom:1px solid #23273a;white-space:nowrap}#dv td:last-child{white-space:normal}
#dv .dv-chip{display:inline-block;min-width:46px;padding:0 4px;border-radius:3px;color:#0f1117;font-weight:700;text-align:center}
#dv .dv-hot{color:#ff6b6b;font-weight:700}#dv .dv-ray{color:#fff36b}
#dv .dv-dead{color:#6a7085;font:12px ui-monospace,Menlo,Consolas,monospace;margin-top:4px}
#dv .dv-key{font-size:12px;color:#c3c8d6;line-height:1.7}#dv .dv-key span{margin-right:12px;white-space:nowrap}#dv .dv-key span:last-child{white-space:normal}
#dv .sw{display:inline-block;width:12px;height:12px;border-radius:2px;vertical-align:-2px;margin-right:4px}
#dv .dv-ev{font:12px/1.4 ui-monospace,Menlo,Consolas,monospace;padding:2px 0;border-bottom:1px solid #23273a;color:#c9cede}
#dv .dv-ev b{color:#f5c542}#dv .dv-ev i{color:#fff36b;font-style:normal}#dv .dv-now{background:#1f2333}
#dv .dv-bad{color:#ff8a9c}#dv .dv-sys{color:#9aa3b5}
#dv .dv-toast{position:fixed;right:16px;top:12px;background:#3dffa8;color:#062;font:700 13px system-ui,sans-serif;padding:6px 12px;border-radius:5px}
.dv-mitem kbd{margin-left:auto;font:600 11px "Chakra Petch",sans-serif;padding:1px 5px;border:1px solid currentColor;border-radius:4px;opacity:.7}`;
let root=null,sig='',open=false,fkey='',el={};
function ensure(){if(root)return root;const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
 root=document.createElement('div');root.id='dv';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-label','Debug view');document.body.appendChild(root);
 /* built once: render() fills these in, so the strip keeps its scroll and the slider keeps working while dragged */
 root.innerHTML=`<div class="dv-top"></div>
<div class="dv-bar">${GAME?`<button data-dv="close" title="Back to the game (\`)">✕ Back to game</button>`:''}<button class="dv-copy" data-dv="copy" title="Copy the whole state and this level's history as text">⧉ Copy state</button>${GAME?`<button data-dv="export" title="Save this level's history as a replay file for tools/replay.html">⤓ Export replay</button>`:''}
<span>History:</span><button data-dv="prev" title="Earlier turn (←)">◀</button><input type="range" min="0" aria-label="Turn"><button data-dv="next" title="Later turn (→)">▶</button>${GAME?'<button data-dv="live">Live</button>':''}<button data-dv="follow" title="Scroll the board to the Skiff">⌖ Skiff</button>
<span class="dv-st"></span></div>
<div class="dv-map" title="The whole board: click or drag to scroll there"></div>
<div class="dv-strip"><div class="dv-scroll"></div><div class="dv-gut dv-gl"></div><div class="dv-gut dv-gr"></div></div>
<div class="dv-low"><div class="dv-panel dv-p1"></div><div class="dv-panel dv-p2"></div></div>`;
 for(const k of['top','st','map','scroll','gl','gr','p1','p2'])el[k]=root.querySelector('.dv-'+k);el.range=root.querySelector('input[type=range]');
 root.addEventListener('click',e=>{const b=e.target.closest('[data-dv]');if(!b)return;const k=b.dataset.dv;
  if(k==='close')toggle(false);else if(k==='copy')copy();else if(k==='export')exportReplay();else if(k==='prev')step(-1);else if(k==='next')step(1);else if(k==='live'){H.view=-1;render(true)}else if(k==='follow')follow(true,true)});
 el.range.addEventListener('input',()=>{const v=+el.range.value;H.view=GAME&&v>=H.snaps.length?-1:v;render(true)});
 /* the strip: a mouse wheel scrolls it sideways, and a mouse drag pans it (touch scrolls it natively) */
 const sc=el.scroll;sc.addEventListener('scroll',syncWin);
 sc.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&!e.shiftKey){sc.scrollLeft+=e.deltaY*(e.deltaMode===1?40:1);e.preventDefault()}},{passive:false});
 let drag=null;sc.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;drag={x:e.clientX,l:sc.scrollLeft};sc.setPointerCapture(e.pointerId);sc.classList.add('dv-drag')});
 sc.addEventListener('pointermove',e=>{if(drag)sc.scrollLeft=drag.l-(e.clientX-drag.x)});
 const end=()=>{drag=null;sc.classList.remove('dv-drag')};sc.addEventListener('pointerup',end);sc.addEventListener('pointercancel',end);
 /* the overview: click or drag to centre the strip there */
 let mdrag=false;const mgo=e=>{const r=el.map.getBoundingClientRect(),d=dims();sc.scrollLeft=GX+(e.clientX-r.left)/r.width*(L+.5)*d.h-sc.clientWidth/2};
 el.map.addEventListener('pointerdown',e=>{mdrag=true;el.map.setPointerCapture(e.pointerId);mgo(e)});
 el.map.addEventListener('pointermove',e=>{if(mdrag)mgo(e)});el.map.addEventListener('pointerup',()=>mdrag=false);el.map.addEventListener('pointercancel',()=>mdrag=false);
 return root}
/* hex size: the strip takes about 42% of the window's height, so the panels below keep the rest; the board is far wider
   than the window and scrolls, so the width no longer squeezes the hexes */
function dims(){const h=Math.max(36,Math.min(60,(innerHeight*.42-TOP-24)/7/1.08));return{h,w:h*1.08,fs:Math.max(11,Math.min(14,h*.3))}}
/* the white frame on the overview: the stretch of rows the strip is showing */
function syncWin(){const sc=el.scroll,w=root&&root.querySelector('.dv-win');if(!w)return;const d=dims(),T=L+.5,a=Math.max(0,sc.scrollLeft/d.h),n=(sc.clientWidth-2*GX)/d.h;
 w.style.left=(a/T*100).toFixed(2)+'%';w.style.width=(Math.min(n,T-a)/T*100).toFixed(2)+'%';
 /* zone names stay at the strip's left edge while their band is on screen */
 for(const t of sc.querySelectorAll('.dv-band')){const x0=+t.dataset.a+6,x1=+t.dataset.b-6-(t.__w??=t.getComputedTextLength());t.setAttribute('x',Math.max(x0,Math.min(x1,sc.scrollLeft+GX+6)).toFixed(1))}}
/* keep the Skiff in sight: when the hex it is shown on changes (a new turn, a replay step, opening the view), scroll the
   strip if the Skiff is off screen or near an edge, leaving more of the board ahead of it than behind */
function follow(smooth,always){if(!open||!el.scroll)return;const V=current(),s=V.S.ship,d=dims(),sc=el.scroll,cx=px(s.x,s.y,d)[0],vw=sc.clientWidth-2*GX,l=sc.scrollLeft+GX;
 if(always||cx<l+.12*vw||cx>l+.7*vw){const to=Math.max(0,Math.min(sc.scrollWidth-sc.clientWidth,cx-GX-.3*vw));sc.scrollTo({left:to,behavior:smooth&&Math.abs(to-sc.scrollLeft)<vw?'smooth':'auto'})}}
function render(force){if(!open||(GAME&&!A.S)||!(GAME||H.snaps.length))return;const V=current(),D=derive(V);
 const s2=[H.view,H.snaps.length,innerWidth,innerHeight,V.replay?'':JSON.stringify(V.S),V.opts.length,V.laser&&V.laser.k,GAME&&A.void&&A.void.on].join('|');if(!force&&s2===sig)return;sig=s2;
 const dim=dims(),split=innerWidth>=1150,hl=headLines(V,D),n=H.snaps.length,pos=V.replay?H.view:n,when=V.final?'end of game':'start of turn';
 root.className=V.replay?'dv-replay':'';
 el.top.innerHTML=`<b class="dv-mode">DEBUG VIEW · ${FILE?`REPLAY FILE ${esc(FILE.name)}: ${when} ${V.turn}`:V.replay?`REPLAY: ${when} ${V.turn} (live is turn ${A.S.turn})`:'LIVE'}</b>  ${esc(hl[0])}\n<b>SKIFF</b>${esc(hl[1].slice(5))}${hl[2]?`\n<b>${esc(hl[2].split(' ')[0])}</b>${esc(hl[2].slice(hl[2].indexOf(' ')))}`:''}\nMOVES ${V.opts.length} · RAY ${esc(rayText(V,D.S))}${D.lines.length?' · WARNED '+esc(linesText(D)):''}`;
 el.range.max=GAME?n:n-1;el.range.value=pos;
 el.st.textContent=`${V.replay?`turn ${V.turn} · ${H.view+1} of ${n} recorded`:`${n} turn${n===1?'':'s'} recorded this level`}${GAME?' · ` closes':''} · ←/→ step · scroll or drag the board`;
 el.map.innerHTML=overview(V,D);
 el.scroll.innerHTML=board(V,D,dim);el.gl.innerHTML=el.gr.innerHTML=gutter(dim);
 el.p1.innerHTML=`<h3>EVERY PIECE IN PLAY · NEAREST THE SKIFF FIRST</h3>${tables(V,D,split)}`;
 el.p2.innerHTML=`<h3>KEY</h3>${KEY}<h3 style="margin-top:10px">EVENTS BY TURN (newest first)</h3>${events(V)}`;
 const k=[V.replay?H.view:'live',D.s.x,D.s.y,dim.h.toFixed(1)].join('|');if(k!==fkey){const first=!fkey||fkey.split('|')[3]!==k.split('|')[3];fkey=k;follow(!first)}
 syncWin()}
function step(d){const n=H.snaps.length,top=GAME?n:n-1;let v=H.view<0?n:H.view;v=Math.max(0,Math.min(top,v+d));H.view=GAME&&v>=n?-1:v;render(true)}
function toast(m){const t=document.createElement('div');t.className='dv-toast';t.textContent=m;root.appendChild(t);setTimeout(()=>t.remove(),1600)}
async function copy(){const txt=dump();try{await navigator.clipboard.writeText(txt);toast('State copied')}catch(e){const ta=document.createElement('textarea');ta.value=txt;root.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}ta.remove();toast(ok?'State copied':'Copy failed: use __astroRush.debugDump() in the console')}}
function toggle(on){ensure();open=on===undefined?!open:on;root.hidden=!open;if(open){H.view=-1;fkey='';render(true)}}
/* a replay file: the level's recorded turns (plus the state at export, if it moved on since the last turn started),
   the events by turn and the rules the drawing needs, so tools/replay.html can show it without the game */
function replayData(){record();const S=A.S,snaps=H.snaps.slice(),last=snaps[snaps.length-1];
 if(S&&(!last||JSON.stringify(Object.assign({},S,{log:0}))!==JSON.stringify(Object.assign({},last.S,{log:0}))))snaps.push(capture(S,true));
 return{format:'astro-rush-replay',formatVersion:5,game:VERSION,exported:new Date().toISOString(),mode:S.mode,seed:S.seed,level:S.level,pilot:S.pilot,
  rules:(({VERSION,...r})=>r)(RULES),
  snaps,events:[...H.events].sort((a,b)=>a[0]-b[0])}}
function exportReplay(){const d=replayData(),name=`astro-rush-replay-seed${d.seed}-L${d.level}-T${A.S.turn}.json`;
 const url=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);toast('Saved '+name)}
if(FILE){/* file mode: load the recorded turns and show them, nothing else */
 const d=FILE.data;H.snaps=d.snaps;H.events=new Map(d.events);H.view=H.snaps.length-1;ensure();open=true;root.hidden=false;render(true);
 addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}else if(e.key==='ArrowRight'){e.preventDefault();step(1)}});
 addEventListener('resize',()=>render(true));
 window.__dvViewer={dump,view:()=>({view:H.view,turns:H.snaps.map(q=>q.turn)}),go(i){H.view=i;render(true)}};
 return}
/* while the view is open, keys belong to it: the game underneath ignores them */
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='`'){e.preventDefault();e.stopImmediatePropagation();toggle();return}
 if(!open)return;e.stopImmediatePropagation();
 if(e.key==='Escape'){e.preventDefault();toggle(false)}else if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}else if(e.key==='ArrowRight'){e.preventDefault();step(1)}},true);
addEventListener('resize',()=>render(true));
setInterval(()=>{const added=record();if(open)render(added)},250);
/* menu item: Debug view sits in the top bar's menu, just above Restart level */
const ml=document.getElementById('menuList');if(ml){const b=document.createElement('button');b.className='dv-mitem';b.setAttribute('role','menuitem');b.dataset.tip='debugview';b.innerHTML='Debug view<kbd>`</kbd>';b.title='Top-down debug view (`)';
 b.addEventListener('click',()=>{document.getElementById('menuBtn')?.click();toggle(true)});const hr=ml.querySelector('hr');ml.insertBefore(b,hr||null)}
const css='style="width:8em;font:inherit;background:#19122f;color:white;border:1px solid #926cd7;padding:5px"',row='style="display:flex;align-items:center;justify-content:space-between;margin:.55em 0"';
/* the numbers so far, at the top of a playtest's setup form */
const labLine=()=>{const t=A.S.lab?A.labStats():null;return t?`<p>Turn ${t.turn}${t.exits==null?'':' · '+t.exits+' safe hexes before shooting'}</p><p>Damage taken · ${t.stomp||t.post?`Stomp ${t.stomp} · Light posts ${t.post} · `:''}Crossfire ${t.fan} · Rocket ${t.rocket} · Pulse ${t.pulse}</p>`:''};
/* put the choices in the address, so the link reopens the same fight, and start it */
function startLab(q){
 // Some browsers restrict query changes on a locally opened playtest.
 try{history.replaceState(null,'','?'+q)}catch(e){if(location.protocol!=='file:')throw e}
 A.startArenaLab(q)}
/* straight into either boss fight: which one, and the settings that make it harder or easier */
function freeSetup(){
 if(A.busy)return;
 const q=new URLSearchParams(location.search),was=q.has('fight')||q.get('overmind')==='free',get=(k,d)=>was&&q.get(k)!=null?q.get(k):String(d),gate=get('fight','')==='gatekeeper';
 const pick=(name,title,opts,d)=>`<label ${row}>${title}<select name="${name}" ${css.replace('8em','auto')}>${opts.map(([v,t])=>`<option value="${v}"${get(name,d)===String(v)?' selected':''}>${t}</option>`).join('')}</select></label>`;
 const num=(name,title,min,max,d)=>`<label ${row}>${title}<input ${css} type="number" name="${name}" min="${min}" max="${max}" value="${esc(get(name,d))}" required></label>`;
 A.openModal(`<h2>Boss fight playtest</h2>${labLine()}
 <form id="freeSetup">
 ${pick('fight','Fight',[['overmind','The Overmind'],['gatekeeper','The Gatekeeper, then fly on']],'overmind')}
 ${pick('hard','Gatekeeper setting',[[0,'Gentle (posts stand one turn)'],[1,'Harder (posts stand two turns)']],0)}
 ${pick('shields','Overmind starting shields',[[4,'4 (all spires but one)'],[3,'3'],[2,'2'],[1,'1 (easiest)']],4)}
 ${pick('rockets','Rockets in flight at once',[[1,'1'],[2,'2 (hardest)']],1)}
 ${pick('perk','Perk you start with',[['','None'],['lock','Targeting lock (goes through a shield)'],['ghost','Ghost signal (it aims at the hex you left)'],['overcharge','Overcharge'],['deflector','Deflector'],['coldburn','Cold burn']],'')}
 ${pick('pylons','Sector Pylons already destroyed',[[0,'0'],[1,'1 (one shield fewer)'],[2,'2 (first Pylon late too)']],0)}
 ${num('spires','Live spires',1,5,5)}
 ${num('hull','Skiff shields',1,4,gate?4:3)}
 ${num('fuel','Fuel',1,30,gate?18:16)}
 ${num('seed','Seed',0,2147483647,10101)}
 <p><label><input name="marks" type="checkbox" ${get('marks',1)==='0'?'':'checked'}> Mark hexes that line up with two spires</label></p>
 <p>These start on the game's own settings. Starting a fight replaces this run.</p>
 <div class="btns"><button class="primary" type="submit">Start fight</button><button type="button" data-close>Cancel</button></div></form>`);
 const form=document.getElementById('freeSetup'),two=form.pylons.querySelector('[value="2"]');
 /* at the Gatekeeper all five spires still stand, and only Sector A's Pylon can be behind you */
 const sync=()=>{const gk=form.fight.value==='gatekeeper';form.spires.disabled=two.disabled=gk;form.hard.disabled=!gk;if(gk&&form.pylons.value==='2')form.pylons.value='1'};
 /* each fight starts with its own usual shields and fuel */
 form.fight.onchange=()=>{const gk=form.fight.value==='gatekeeper';form.hull.value=gk?4:3;form.fuel.value=gk?18:16;sync()};sync();
 form.onsubmit=e=>{e.preventDefault();const data=new FormData(form);
  for(const k of['mirrors','multi','final','surge','targeting'])q.delete(k);
  q.delete('overmind');for(const k of['fight','hard','shields','rockets','perk','pylons','spires','hull','fuel','seed'])if(data.has(k))q.set(k,data.get(k));else q.delete(k);
  q.set('marks',data.has('marks')?'1':'0');startLab(q)}
}
// The setup is debug-only. The fixture uses the normal enemy turn and controls.
function arenaSetup(){
 if(A.busy)return;
 const q=new URLSearchParams(location.search);
 const field=(name,title,min,max,value)=>`<label ${row}>${title}<input ${css} type="number" name="${name}" min="${min}" max="${max}" value="${esc(q.get(name)??String(value))}" required></label>`;
 A.openModal(`<h2>Overmind playtest</h2>
 ${labLine()}
 <form id="arenaSetup">
 ${field('seed','Combat seed',0,2147483647,10101)}
 ${field('spires','Live spires',1,5,3)}
 ${field('shields','Spire shields',0,2,2)}
 ${field('hull','Skiff hull',1,4,4)}
 ${field('fuel','Fuel',1,30,14)}
 <p>At least one spire stays open. Starting a test replaces this run.</p>
 <p><label><input name="mirrors" type="checkbox" ${q.get('mirrors')==='0'?'':'checked'}> Edge mirrors</label></p>
 <p><label><input name="multi" type="checkbox" ${q.get('multi')==='0'?'':'checked'}> Multiple firing spires at four or fewer</label></p>
 <p><label>Last spire <select name="final" style="font:inherit;color:white;background:#19122f;padding:5px">
  <option value="pulse">Altitude pulse</option>
  <option value="rocket" ${q.get('final')==='rocket'&&q.get('surge')!=='1'?'selected':''}>Rocket</option>
  <option value="surge" ${q.get('surge')==='1'?'selected':''}>Faster rocket with escape</option>
 </select></label></p>
 <div class="btns"><button class="primary" type="submit">Start test</button><button type="button" data-close>Cancel</button></div></form>`);
 const form=document.getElementById('arenaSetup');
 form.onsubmit=e=>{
  e.preventDefault();
  const data=new FormData(form);q.set('overmind','lab');q.delete('targeting');
  for(const k of ['seed','spires','shields','hull','fuel'])q.set(k,data.get(k));
  q.set('final',data.get('final')==='pulse'?'pulse':'rocket');q.set('surge',data.get('final')==='surge'?'1':'0');
  for(const k of ['mirrors','multi'])q.set(k,data.has(k)?'1':'0');
  startLab(q)
 }
}
if(ml)for(const[name,setup]of[['Overmind playtest',arenaSetup],['Boss fight playtest',freeSetup]]){
 const b=document.createElement('button');b.className='dv-mitem';b.setAttribute('role','menuitem');b.textContent=name;
 b.onclick=()=>{document.getElementById('menuBtn')?.click();setup()};
 ml.insertBefore(b,ml.querySelector('hr')||null)
}

/* the game calls onTurn as each turn's thrust is rolled, so no turn is missed however fast it is played */
A.onTurn=()=>{if(record()&&open)render(true)};
Object.assign(A,{debugView:toggle,debugDump:dump,debugReplay:replayData,debugHex:{hexDist,hy},debugHistory:()=>({turns:H.snaps.map(q=>q.turn),view:H.view})});
})();
