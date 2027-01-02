// Stacked pickups (v0.22.1), in Node without a browser: node stacked.js [n]
// No two fuel pods, repair cells or Pylons may stand in one column within ray range (4 rows) of each other, where the
// front one shields the one behind. Checks the rule on hand-made pairs, then over n generated levels (Levels 1-3, 500 by
// default) that the generator never builds a stacked pair. Exits 1 on any failure.
const fs=require('fs'),path=require('path');const src=fs.readFileSync(process.env.ASTRO_INDEX||path.join(__dirname,'..','..','index.html'),'utf8');
/* the logic slice reaches a few colour constants (v0.33.1), so THREE gets a stub */
const code=src.slice(src.indexOf('const VERSION='),src.indexOf('/* ================= three.js scene'));
const g=new Function('window','document','localStorage','matchMedia','addEventListener','THREE','DiceFree',code+';return {makeLayout,stackedTargets,genStats:()=>genStats};')({}, {}, {}, ()=>({matches:false}),()=>{},{Color:class{}},require('../../dicefree.js'));
const fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
const P=(type,x,y)=>({type,x,y});
// the user's report: two fuel pods one directly behind the other
ok(g.stackedTargets([P('fuel',3,12),P('fuel',3,13)]).length===1,'adjacent fuel pods count as stacked');
ok(g.stackedTargets([P('fuel',3,12),P('repair',3,16)]).length===1,'4 rows apart (ray range) is stacked');
ok(g.stackedTargets([P('gen',3,12),P('fuel',3,17)]).length===0,'5 rows apart is not');
ok(g.stackedTargets([P('fuel',3,12),P('fuel',4,13)]).length===0,'neighbouring columns are not');
ok(g.stackedTargets([P('fuel',3,12),P('turret',3,13),P('radar',3,11)]).length===0,'only fuel pods, repair cells and Pylons count');
const pr=g.stackedTargets([P('fuel',3,15),P('fuel',3,12)]);ok(pr.length===1&&pr[0][0].y===12,'pairs come front first');
const N=+process.argv[2]||500;let stacked=0,ex=null;const t0=Date.now();
for(let i=0;i<N;i++){const seed=100003+i*7919,lv=1+(i%3),lay=g.makeLayout(seed,lv),p=g.stackedTargets(lay.ents);
 if(p.length){stacked++;ex=ex||{seed,lv,pairs:p.map(([a,b])=>[a.type,a.x,a.y,b.type,b.x,b.y])}}}
ok(stacked===0,`${stacked} of ${N} levels have stacked pickups, e.g. ${JSON.stringify(ex)}`);
const st=g.genStats();
console.log(JSON.stringify({levels:N,levelsWithStackedPickups:stacked,failedSectors:st.failed,rerollsForStacking:st.why.stack,fails,ms:Date.now()-t0}));
process.exit(fails.length?1:0);
