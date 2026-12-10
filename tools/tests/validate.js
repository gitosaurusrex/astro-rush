// The no-trap validator over 500 generated levels (Levels 1-3), in Node without a browser: node validate.js [n]
// Reports layouts with trap hexes, dead ends (a reachable hex and altitude from which the approach zone can no longer be
// reached under the forward-only rules), Pylons per layout, pieces that can't be shot, failed sectors and rerolls.
const fs=require('fs'),path=require('path');const src=fs.readFileSync(process.env.ASTRO_INDEX||path.join(__dirname,'..','..','index.html'),'utf8');
const code=src.slice(src.indexOf('const VERSION='),src.indexOf('/* ================= three.js scene'));
const g=new Function('window','document','localStorage','matchMedia','addEventListener',code+';return {makeLayout,trapHexes,genStats:()=>genStats,shootable,reach,stepsFrom,inZone,SPEC,MAXROW,W};')({}, {}, {}, ()=>({matches:false}),()=>{});
/* Dead ends: walk every hex and altitude the Skiff can reach under the game's move rules (walls and ground pieces block;
   force fields and air units can be flown through, at a shield each), then check each one still has a way on to the
   approach zone. Also counts layouts with a reachable state whose every way on crosses a force field (costly, not stuck). */
function deadEnds(lay){const block=new Map();for(const e of lay.ents)if(!g.SPEC[e.type].air&&e.type!=='overmind')block.set(e.x+','+e.y,Math.max(block.get(e.x+','+e.y)||0,g.SPEC[e.type].h));
 const open=(x,y,a)=>lay.cells[y][x].w<=a&&a>=(block.get(x+','+y)||0),free=(x,y,a)=>open(x,y,a)&&!(lay.cells[y][x].f>>a&1);
 const states=new Set(['4,0,2']),q=[[4,0,2]];
 while(q.length){const[x,y,a]=q.pop();for(const[nx,ny,na]of g.stepsFrom(x,y,a,g.inZone(y))){const k=nx+','+ny+','+na;if(states.has(k)||!open(nx,ny,na))continue;states.add(k);q.push([nx,ny,na])}}
 const toZone=pass=>{const ok=new Set([...states].filter(k=>g.inZone(+k.split(',')[1])));
  for(let grew=true;grew;){grew=false;for(const k of states){if(ok.has(k))continue;const[x,y,a]=k.split(',').map(Number);
   if(g.stepsFrom(x,y,a,g.inZone(y)).some(([nx,ny,na])=>pass(nx,ny,na)&&ok.has(nx+','+ny+','+na))){ok.add(k);grew=true}}}
  return ok};
 const ok=toZone(open),okFree=toZone(free);
 return{dead:[...states].filter(k=>!ok.has(k)),zapOnly:[...states].filter(k=>!okFree.has(k)&&free(...k.split(',').map(Number)))}}
let dead=0,deadEx=null,zapOnly=0,zapEx=null,traps=0,gens=0,zoneGen=0,unshoot=0,levels=0;const t0=Date.now();
const N=+process.argv[2]||500;for(let i=0;i<N;i++){const lv=1+(i%3),lay=g.makeLayout(100003+i*7919,lv);levels++;
 const de=deadEnds(lay);if(de.dead.length){dead++;deadEx=deadEx||{seed:100003+i*7919,lv,states:de.dead.slice(0,5)}}if(de.zapOnly.length){zapOnly++;zapEx=zapEx||{seed:100003+i*7919,lv,states:de.zapOnly.slice(0,6)}}
 const bad=g.trapHexes(lay.cells,lay.ents,0,g.MAXROW);if(bad.length)traps++;
 const gs=lay.ents.filter(e=>e.type==='gen');gens+=gs.length;zoneGen+=gs.filter(e=>e.zone==='C').length;
 const sh=g.shootable(lay.cells);for(const e of lay.ents)if(['gen','fuel','repair'].includes(e.type)&&!sh.has(e.x+','+e.y))unshoot++}
const st=g.genStats();console.log(JSON.stringify({levels,layoutsWithDeadEnds:dead,deadEndExample:deadEx,layoutsWithForceFieldOnlyStates:zapOnly,forceFieldOnlyExample:zapEx,layoutsWithTraps:traps,gensPerLayout:gens/levels,zoneGens:zoneGen,unshootablePickupsOrPylons:unshoot,failedSectors:st.failed,rerollsPerLayout:{space:st.rerolls.space/levels,A:st.rerolls.A/levels,B:st.rerolls.B/levels},why:st.why,ms:Date.now()-t0}))
