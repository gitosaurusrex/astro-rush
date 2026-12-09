// Drives the cadet run through all its steps and checks it ends on "Cadet run complete": node tut.js
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open();
 await start(page,'train');
 const res=await page.evaluate(async()=>{const A=__astroRush,sleep=ms=>new Promise(r=>setTimeout(r,ms));const trace=[];let last='';
  const t0=Date.now();
  while(Date.now()-t0<240000){const S=A.S;const st=A.tutStep();
   const sig=(S.tut&&S.tut.i)+'|'+S.phase+'|'+(st&&st.kind);if(sig!==last){A.__w=0;trace.push(sig+' @'+S.ship.x+','+S.ship.y+','+S.ship.alt+' th'+S.thrust+' f'+S.ship.fuel);last=sig}
   if(S.phase==='over'||!st)break;
   if(A.busy||S.phase==='roll'||S.phase==='anim'){await sleep(80);continue}
   if(st.kind==='info'){const b=document.querySelector('[data-tnext]');if(b)b.click();await sleep(200);continue}
   if(st.kind==='scan'){const tg=st.target==='ship'?{ship:true}:{id:S.ents.find(e=>e.tag===st.target&&e.alive).id};A.setSel(tg);await sleep(300);continue}
   if(S.phase==='fire'){if(st.kind==='fire'&&A.canFire()){A.forceRolls(1+Math.floor(Math.random()*6));await A.doFire()}else await A.doHold();await sleep(400);continue}
   if(S.phase==='move'){
    if(st.kind==='move'){const o=A.options().find(o=>o.x===st.at[0]&&o.y===st.at[1]&&o.a===st.at[2]);if(!o){trace.push('NO OPTION for '+st.at);break}A.setPlanTo(o.a);await A.doMove(o);await sleep(400);continue}
    if(st.kind==='fire'){if(A.canFire()){await A.doFire();continue}const o=A.options().find(o=>o.cost===0);if(!o){trace.push('NO HOLD');break}await A.doMove(o);await sleep(400);continue}
    A.refresh();await sleep(300);if(!A.__w)A.__w=Date.now();if(Date.now()-A.__w>4000){trace.push('stuck in move phase on '+st.kind);break}continue}
   await sleep(100)}
  return{trace,done:!A.tutStep(),phase:A.S.phase,modal:(document.querySelector('#modal h2')||{}).textContent}});
 console.log(JSON.stringify(res,null,1));
 await page.screenshot({path:require('path').join(require('os').tmpdir(),'tut-end.png')});
 console.log('errors',errors);await browser.close()})();
