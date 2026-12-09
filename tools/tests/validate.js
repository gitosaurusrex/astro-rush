// The no-trap validator over 500 generated levels (Levels 1-3), in Node without a browser: node validate.js [n]
// Reports layouts with trap hexes, Pylons per layout, pieces that can't be shot, failed sectors and rerolls.
const fs=require('fs'),path=require('path');const src=fs.readFileSync(process.env.ASTRO_INDEX||path.join(__dirname,'..','..','index.html'),'utf8');
const code=src.slice(src.indexOf('const VERSION='),src.indexOf('/* ================= three.js scene'));
const g=new Function('window','document','localStorage','matchMedia','addEventListener',code+';return {makeLayout,trapHexes,genStats:()=>genStats,shootable,reach,MAXROW};')({}, {}, {}, ()=>({matches:false}),()=>{});
let traps=0,gens=0,zoneGen=0,unshoot=0,levels=0;const t0=Date.now();
const N=+process.argv[2]||500;for(let i=0;i<N;i++){const lv=1+(i%3),lay=g.makeLayout(100003+i*7919,lv);levels++;
 const bad=g.trapHexes(lay.cells,lay.ents,0,g.MAXROW);if(bad.length)traps++;
 const gs=lay.ents.filter(e=>e.type==='gen');gens+=gs.length;zoneGen+=gs.filter(e=>e.zone==='C').length;
 const sh=g.shootable(lay.cells);for(const e of lay.ents)if(['gen','fuel','repair'].includes(e.type)&&!sh.has(e.x+','+e.y))unshoot++}
const st=g.genStats();console.log(JSON.stringify({levels,layoutsWithTraps:traps,gensPerLayout:gens/levels,zoneGens:zoneGen,unshootablePickupsOrPylons:unshoot,failedSectors:st.failed,rerollsPerLayout:{space:st.rerolls.space/levels,A:st.rerolls.A/levels,B:st.rerolls.B/levels},why:st.why,ms:Date.now()-t0}))
