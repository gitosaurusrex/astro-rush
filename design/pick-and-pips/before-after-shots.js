// usage: node shots.js <repoRoot> <outPrefix>
const root=process.argv[2],out=process.argv[3];
const {open,start}=require(root+'/tools/tests/lib.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const {browser,page,errors}=await open({dpr:2});await start(page);
 await page.evaluate(()=>{let a=12345;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};__astroRush.newGame(1)});
 await page.waitForFunction(()=>__astroRush.S.phase==='move');await sleep(2500);await page.screenshot({path:`${out}start.png`});
 const near=async(type)=>page.evaluate(async t=>{const A=__astroRush,S=A.S,s=S.ship;
   const e=S.ents.filter(q=>q.alive&&q.type===t).sort((a,b)=>a.y-b.y)[0];
   s.x=e.x;s.y=Math.max(0,e.y-2);s.alt=3;S.plan=3;S.phase='move';S.thrust=1;S.cf=[];S.lance=[];A.syncRP();A.setSel(null);A.refresh();return{x:e.x,y:e.y,id:e.id}},type);
 const res={};
 for(const t of['gen','flak']){const e=await near(t);await sleep(2500);await page.evaluate(()=>__astroRush.snapCamera());await sleep(600);
  const c=await page.evaluate(([x,y])=>__astroRush.cellScreen(x,y),[e.x,e.y]);
  await page.screenshot({path:`${out}${t}.png`,clip:{x:c.x-160,y:c.y-230,width:320,height:330}})}
 // the Gatekeeper in the arena, the pointer on the hex in front of it
 const k=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG,k=A.keeper;
  s.x=k.x-1;s.y=D.ARENA_Y0;s.alt=1;S.plan=1;s.fuel=20;S.phase='move';S.thrust=6;S.shot=false;S.lance=[];A.syncRP();A.setSel(null);A.refresh();return{x:k.x,y:k.y}});
 await sleep(2500);await page.evaluate(()=>__astroRush.snapCamera());await sleep(600);
 const c=await page.evaluate(([x,y])=>__astroRush.cellScreen(x,y),[k.x,k.y-1]);
 await page.mouse.move(c.x+30,c.y+20);await page.mouse.move(c.x,c.y,{steps:3});await sleep(400);
 res.front=await page.evaluate(([x,y])=>({act:clickAction({clientX:x,clientY:y}),scur:document.querySelector('#scur').classList.contains('on'),opt:!!__astroRush.options().find(o=>o.x===__astroRush.keeper.x&&o.y===__astroRush.keeper.y-1)}),[c.x,c.y]);
 await page.screenshot({path:`${out}keeper.png`,clip:{x:c.x-220,y:c.y-330,width:440,height:420}});

 await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG;s.x=4;s.y=D.SPIRE_Y-3;s.alt=1;S.plan=1;S.phase='move';S.thrust=1;A.syncRP();A.setSel(null);A.refresh()});
 await sleep(2500);await page.evaluate(()=>__astroRush.snapCamera());await sleep(600);await page.mouse.move(5,5);await page.screenshot({path:`${out}overmind.png`});
 console.log(JSON.stringify(res),'errors',errors);await browser.close()})();
