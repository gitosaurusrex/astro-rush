// The no-trap validator over 500 generated levels (Levels 1-3), in Node without a browser: node validate.js [n]
// Reports layouts with trap hexes, gun clusters (three guns all within 2 hexes of each other, v0.42.2), dead ends (a reachable hex and altitude from which the approach zone can no longer be
// reached under the forward-only rules), Pylons per layout, pieces that can't be shot, stacked pickups, failed sectors and rerolls.
// secondShot counts, for fuel pods, repair cells and Pylons outside the approach zone, the reachable ALT 0 hexes in the
// lane below each (1-4 rows out, nothing in between): oneHexOnly = only the hex right in front, so a miss there leaves no
// shot next turn; stepIn = hexes 2 and 1 out, so a miss from 2 out can step in and fire again; pieceInFront = a turret,
// scanner dish or ion tower stands right in front and has to go first.
const fs=require('fs'),path=require('path');const src=fs.readFileSync(process.env.ASTRO_INDEX||path.join(__dirname,'..','..','index.html'),'utf8');
/* the logic slice reaches a few colour constants (v0.33.1), so THREE gets a stub */
const code=src.slice(src.indexOf('const VERSION='),src.indexOf('/* ================= three.js scene'));
const g=new Function('window','document','localStorage','matchMedia','addEventListener','THREE','DiceFree',code+';return {makeLayout,trapHexes,gunCluster,stackedTargets,genStats:()=>genStats,shootable,reach,stepsFrom,inZone,armRow,SPEC,MAXROW,W};')({}, {}, {}, ()=>({matches:false}),()=>{},{Color:class{}},require('../../dicefree.js'));
/* Dead ends: walk every hex and altitude the Skiff can reach under the game's move rules (walls and ground pieces block;
   force fields and air units can be flown through, at a shield each), then check each one still has a way on to the
   approach zone. Also counts layouts with a reachable state whose every way on crosses a force field (costly, not stuck). */
function deadEnds(lay){const block=new Map();for(const e of lay.ents)if(!g.SPEC[e.type].air&&e.type!=='overmind')block.set(e.x+','+e.y,Math.max(block.get(e.x+','+e.y)||0,g.SPEC[e.type].h));
 /* v0.28.0: the sealed wall sinks once the Gatekeeper (always killable from the arena) falls, so treat it as open */
 const open=(x,y,a)=>(lay.cells[y][x].seal||lay.cells[y][x].w<=a)&&a>=(block.get(x+','+y)||0),free=(x,y,a)=>open(x,y,a)&&!(lay.cells[y][x].f>>a&1);
 const states=new Set(['4,0,2']),q=[[4,0,2]];
 while(q.length){const[x,y,a]=q.pop();for(const[nx,ny,na]of g.stepsFrom(x,y,a,g.armRow(y))){const k=nx+','+ny+','+na;if(states.has(k)||!open(nx,ny,na))continue;states.add(k);q.push([nx,ny,na])}}
 const toZone=pass=>{const ok=new Set([...states].filter(k=>g.inZone(+k.split(',')[1])));
  for(let grew=true;grew;){grew=false;for(const k of states){if(ok.has(k))continue;const[x,y,a]=k.split(',').map(Number);
   if(g.stepsFrom(x,y,a,g.armRow(y)).some(([nx,ny,na])=>pass(nx,ny,na)&&ok.has(nx+','+ny+','+na))){ok.add(k);grew=true}}}
  return ok};
 const ok=toZone(open),okFree=toZone(free);
 return{dead:[...states].filter(k=>!ok.has(k)),zapOnly:[...states].filter(k=>!okFree.has(k)&&free(...k.split(',').map(Number)))}}
function secondShot(lay,acc){const st=g.reach(lay.cells,lay.ents).states,at=(x,y)=>lay.ents.find(e=>!g.SPEC[e.type].air&&e.type!=='overmind'&&e.x===x&&e.y===y);
 for(const e of lay.ents){if(!['fuel','repair','gen'].includes(e.type)||g.inZone(e.y))continue;acc.targets++;const ds=[];
  for(let d=1;d<=4&&e.y-d>=0;d++){const y=e.y-d,c=lay.cells[y][e.x];if(c.w>0||(c.f&1))break;if(at(e.x,y)){if(d===1)acc.pieceInFront++;break}if(st.has(e.x+','+y+',0'))ds.push(d)}
  if(ds.length===1&&ds[0]===1)acc.oneHexOnly++;if(ds.includes(1)&&ds.includes(2))acc.stepIn++}}
const shot={targets:0,oneHexOnly:0,stepIn:0,pieceInFront:0};let stackedLv=0,dead=0,deadEx=null,zapOnly=0,zapEx=null,traps=0,clusters=0,clusterEx=null,gens=0,zoneGen=0,unshoot=0,levels=0;const t0=Date.now();
const N=+process.argv[2]||500;for(let i=0;i<N;i++){const lv=1+(i%3),lay=g.makeLayout(100003+i*7919,lv);levels++;
 const de=deadEnds(lay);if(de.dead.length){dead++;deadEx=deadEx||{seed:100003+i*7919,lv,states:de.dead.slice(0,5)}}if(de.zapOnly.length){zapOnly++;zapEx=zapEx||{seed:100003+i*7919,lv,states:de.zapOnly.slice(0,6)}}
 if(g.stackedTargets(lay.ents).length)stackedLv++;secondShot(lay,shot);
 const bad=g.trapHexes(lay.cells,lay.ents,0,g.MAXROW);if(bad.length)traps++;
 {const c=g.gunCluster(lay.ents);if(c){clusters++;clusterEx=clusterEx||{seed:100003+i*7919,lv,guns:c.map(e=>e.type+'@'+e.x+','+e.y)}}}
 const gs=lay.ents.filter(e=>e.type==='gen');gens+=gs.length;zoneGen+=gs.filter(e=>e.zone==='C').length;
 const sh=g.shootable(lay.cells);for(const e of lay.ents)if(['gen','fuel','repair'].includes(e.type)&&!sh.has(e.x+','+e.y))unshoot++}
const st=g.genStats();console.log(JSON.stringify({levels,layoutsWithDeadEnds:dead,deadEndExample:deadEx,layoutsWithForceFieldOnlyStates:zapOnly,forceFieldOnlyExample:zapEx,layoutsWithTraps:traps,layoutsWithGunClusters:clusters,gunClusterExample:clusterEx,gensPerLayout:gens/levels,zoneGens:zoneGen,unshootablePickupsOrPylons:unshoot,layoutsWithStackedPickups:stackedLv,secondShot:shot,failedSectors:st.failed,rerollsPerLayout:{space:st.rerolls.space/levels,A:st.rerolls.A/levels,B:st.rerolls.B/levels},why:st.why,ms:Date.now()-t0}))
