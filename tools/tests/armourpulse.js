// Knock out the second spire after moving, then stay on amber for one enemy
// response. Check the real flight against the autopilot and the painted route.
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open({});await start(page,'solo');await page.evaluate(()=>{__astroRush.setOpt('speed','fast');__astroRush.setOpt('dice','off')});const fail=[];const ok=(c,m)=>{if(!c)fail.push(m)};
 const out=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG,om=A.overmind,R=A.rules;
  const idle=async()=>{while(A.busy||S.phase!=='move'&&S.phase!=='fire'){if(S.phase==='over')return;await new Promise(r=>setTimeout(r,40))}};
  const r={};
  // Before the second knockout there is no pulse. Even in phase two the
  // front rank has no one-step exit. A fan covering all exits cancels it too.
  const test=(down,y,lines=[],pieces=[])=>R.pulseWarning({down},{x:4,y,alt:1},pieces,lines,S.cells);
  const y=R.ZONE_Y+2;
  r.first=test([0],y).length;r.front=test([0,4],y+1).length;
  r.blocked=test([0,4],y,[{hexes:[[3,y-1],[5,y-1]]}]).length;
  r.coverKey=y*R.W+2;r.cover=test([0,4],y,[],[{alive:true,type:'turret',x:2,y}]);
  S.ents.forEach(e=>{if(e.type!=='overmind')e.alive=false});
  Object.assign(om,{down:[0],hp:4,alive:true,shields:[]});
  Object.assign(s,{x:4,y:R.ZONE_Y+1,alt:1,hull:4,fuel:16});S.plan=1;
  S.cf=R.pickCrossfire(s.x,s.y,om.down,1,S.ents);
  S.pulse=[];S.phase='fire';S.aim='N';S.shot=false;A.syncRP();A.refresh();A.clearRolls();A.forceRolls(6,1);
  await A.doFire();await idle();
  const m=S.ents.find(e=>e.type==='missile'&&e.alive);
  s.x=2;A.syncRP();const ap=AstroAutopilot.create(R);
  const tail=R.rocketForecast(m,s,S.ents,S.cells).path.at(-1);
  r.second={shown:!document.getElementById('lgPulse').hidden&&A.debugDump().includes('ARMOUR PULSE'),
   path:[tail.x,tail.y,tail.alt],hull:s.hull,warn:S.pulse.slice(),down:[...om.down],fan:S.cf.map(l=>l.sec),limit:R.rocketLimit(m),pred:ap.predictAir(S).find(x=>x.id===m.id)};
  S.phase='fire';S.shot=false;S.aim='N';S.cf=[];A.refresh();A.clearRolls();A.forceRolls(1,1,1);
  await A.doFire();await idle();
  r.third={hull:s.hull,rocket:[m.x,m.y,m.alt],limit:R.rocketLimit(m)};
  return r});
 ok(!out.first&&!out.front&&!out.blocked,'skip before phase two and when there is no clear step');
 ok(out.cover.length===27&&!out.cover.includes(out.coverKey),'ground piece stays off amber');
 ok(out.second.down.join()==='0,2'&&!out.second.fan.includes(2),'knocked-out spire stays down');
 ok(out.second.shown,'the board and debug view warn of the next pulse');
 ok(out.second.path.join()===out.third.rocket.join(),'projected flight matches the two real steps');
 ok(out.second.hull===4&&out.second.warn.length===28,'no instant retaliation on the second knockout');
 ok(out.third.hull===3,'pre-warned armour pulse alone costs one shield');
 ok(out.second.limit===2&&out.third.limit===3,'two then three');
 const p=out.second.pred;ok(!!p&&[p.x,p.y,p.alt].join()===out.third.rocket.join(),'real flight matches autopilot');
 console.log(JSON.stringify({...out,fail},null,1));console.log('errors',JSON.stringify(errors));
 await browser.close();process.exit(fail.length||errors.length?1:0)})();
