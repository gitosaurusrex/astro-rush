/* Design study, not for release: four bodies for the Gatekeeper to choose between, on the game's own rules.
   Opened with ?debug&keeper=stilt | wheel | shoal | trio (index.html, keeperDemo). Each builder returns the same
   userData as buildKeeper, plus muzzle (where each beam leaves the body, in its local space: x, height, z) and
   anim(t, info), which draws idling, the slide and the damage. S, straight down the board, is +z; the wall is at -z. */
(function(root){
'use strict';
const T=root.THREE;if(!T)return;
const V=(x,y,z)=>new T.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=k=>k*k*(3-2*k);
const EYE=V(1,1.25,1).normalize();
const FACE={S:[0,1],SW:[-.894,.447],SE:[.894,.447]};   // unit steps toward the three fan lines, on the hex grid
const NAMES={stilt:'Stilt',wheel:'Tumbler',shoal:'Shoal',trio:'Trio'};

function kitOf(k){
 const edge=new T.LineBasicMaterial({color:0x6fe2ff,transparent:true,opacity:.95,toneMapped:false});
 const hot=()=>k.glow('kcHot',0xff2445,.95,false);
 /* walls carry the falling light, tops are the plain black of the Overmind's armour */
 const shell=(geo,seed,streaks,parent,cut=20)=>{
  const wall=k.voidMat(seed,1.2,.8,streaks,T.DoubleSide),m=new T.Mesh(geo,wall);
  m.add(new T.LineSegments(new T.EdgesGeometry(geo,cut),edge));m.castShadow=m.receiveShadow=true;parent.add(m);return m};
 /* a blade from a to b: a flat diamond section, w wide and d deep at each end */
 const blade=(a,b,w0,w1,d0,d1,out)=>{
  const y=b.clone().sub(a),len=y.length();y.normalize();
  const x=V(0,1,0).cross(out).normalize(),z=x.clone().cross(y).normalize();x.copy(y).cross(z).normalize();
  const p=[],ring=(c,w,d)=>[c.clone().addScaledVector(x,w),c.clone().addScaledVector(z,d),c.clone().addScaledVector(x,-w),c.clone().addScaledVector(z,-d)];
  const A=ring(a,w0,d0),B=ring(b,w1,d1),uv=[];
  const quad=(p0,p1,p2,p3,u)=>{for(const[q,s,t]of[[p0,u,0],[p1,u+.25,0],[p2,u+.25,len],[p0,u,0],[p2,u+.25,len],[p3,u,len]]){p.push(q.x,q.y,q.z);uv.push(s,t)}};
  for(let i=0;i<4;i++)quad(A[i],A[(i+1)%4],B[(i+1)%4],B[i],i*.25);
  quad(A[3],A[2],A[1],A[0],0);quad(B[0],B[1],B[2],B[3],0);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g};
 /* a red crystal that charges and fires, facing direction d */
 const gun=(parent,d,x,y,z,r=.13)=>{
  const f=new T.Group();f.position.set(x,y,z);f.rotation.y=Math.atan2(FACE[d][0],FACE[d][1]);parent.add(f);
  const hal=new T.Mesh(k.G('spHal',()=>new T.CircleGeometry(.2,24)),k.glow('gemHal',0xff2e63,.14));hal.position.z=.01;f.add(hal);
  const core=k.redGem(f,0,0,.03,r,1,1.6,.7,0),q=k.chargeGem(f,core,hal,0);q.f=f;return q};
 const spot=(parent,x,y,z,size,op=.5)=>k.halo(parent,'kc'+size+op,0xff2145,x,y,z,size,op);
 return{...k,edge,hot,shell,blade,gun,spot}}
const finish=(g,k,u,top)=>{g.traverse(o=>{if(o.isMesh&&o.material.transparent)o.castShadow=false});
 const pips=k.hpPips(3,top);g.add(pips);const none=new T.MeshBasicMaterial();
 g.userData={shaft:{material:none},floor:{material:none},pips,gems:[],...u};return g};

/* 1. A walker. Three blades arch out of a small hull and stand on the deck; nothing joins them but light. */
function stilt(kit){const k=kitOf(kit),g=new T.Group(),body=new T.Group(),streaks=[],gemDir={};g.add(body);
 const hull=new T.Group();hull.position.y=.92;body.add(hull);
 const lens=new T.CylinderGeometry(.24,.46,.2,6,1,false,Math.PI/2).translate(0,.115,0),keel=new T.CylinderGeometry(.46,.12,.34,6,1,false,Math.PI/2).translate(0,-.185,0);
 k.shell(lens,11,streaks,hull);k.shell(keel,12,streaks,hull);
 const legs=[];
 for(const[i,[dx,dz,gun]]of[[-.9,.44,'SW'],[.9,.44,'SE'],[0,-1,null]].entries()){
  const n=Math.hypot(dx,dz),o=V(dx/n,0,dz/n),L=new T.Group(),at=(r,y)=>o.clone().multiplyScalar(r).setY(y);body.add(L);
  k.shell(k.blade(at(.46,1.0),at(.8,1.46),.1,.21,.07,.12,o),20+i,streaks,L);        // thigh, rising
  k.shell(k.blade(at(.87,1.4),at(.93,.0),.23,.02,.15,.02,o),30+i,streaks,L);         // shin, a spike to the deck
  k.spot(L,o.x*.84,1.42,o.z*.84,.5,.6).rotation.y=Math.PI/4;
  if(gun)gemDir[gun]=k.gun(L,gun,o.x*1.03,1.0,o.z*1.03,.13);
  const foot=new T.Mesh(k.G('kcFoot',()=>new T.RingGeometry(.07,.12,6).rotateX(-Math.PI/2)),k.glow('kcFootM',0xff2445,.7));foot.position.set(o.x*.93,.02,o.z*.93);L.add(foot);
  legs.push({L,o,foot})}
 const seam=new T.Mesh(new T.CylinderGeometry(.4,.4,.03,6,1,true,Math.PI/2),k.hot());hull.add(seam);
 gemDir.S=k.gun(hull,'S',0,-.04,.46,.19);
 const under=k.spot(hull,0,-.42,0,.7,.4);under.rotation.y=Math.PI/4;
 return finish(g,k,{streaks,body,gemDir,muzzle:{S:[0,.88,.5],SW:[-.92,1.0,.46],SE:[.92,1.0,.46]},
  anim(t,{f,still}){const b=still?0:Math.sin(t*1.6)*.025;hull.position.y=.92+b-(f?.06*Math.sin(Math.abs(f)*Math.PI):0);hull.rotation.z=-f*.25*(1-Math.abs(f))*2;
   /* f runs 0 to 1 (or -1) across a slide: each leg stays planted, then swings over in its own third of it */
   const s=Math.sign(f),order=s>0?[2,0,1]:[0,2,1];
   legs.forEach(({L},i)=>{const at=order[i]*.22,p=ease(clamp((Math.abs(f)-at)/.5)),a=Math.abs(f);L.position.x=s*(p-a);L.position.y=f?.26*Math.sin(p*Math.PI):0})}},1.72)}

/* 2. A gate that rolls. A hexagonal ring stands on the rail and tips over one face for each hex it slides, round a
   crystal that never turns. */
function wheel(kit){const k=kitOf(kit),g=new T.Group(),body=new T.Group(),streaks=[],gemDir={},R=.86,r=.56,D=.36;g.add(body);
 const H=R*.866,axle=new T.Group(),ring=new T.Group();axle.position.y=H+.03;body.add(axle);axle.add(ring);
 for(let i=0;i<6;i++){const a=i*Math.PI/3,b=a+Math.PI/3,gap=.035,p=(q,rad,s)=>[Math.cos(q)*rad+s*Math.cos((a+b)/2+Math.PI/2)*gap,Math.sin(q)*rad+s*Math.sin((a+b)/2+Math.PI/2)*gap];
  const sh=new T.Shape();[p(a,r,1),p(a,R,1),p(b,R,-1),p(b,r,-1)].forEach(([x,y],j)=>j?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath();
  k.shell(new T.ExtrudeGeometry(sh,{depth:D,bevelEnabled:false}).translate(0,0,-D/2),40+i,streaks,ring);
  /* red light in the seams between the plates */
  const m=(R+r)/2,seam=new T.Mesh(k.G('kcSeam',()=>new T.BoxGeometry(R-r-.03,.05,D*.8)),k.hot());seam.position.set(Math.cos(a)*m,Math.sin(a)*m,0);seam.rotation.z=a;ring.add(seam)}
 const core=new T.Group();axle.add(core);gemDir.S=k.gun(core,'S',0,0,.02,.23);
 const back=k.spot(core,0,0,-.02,1.05,.55);
 gemDir.SW=k.gun(axle,'SW',-(R+r)/2,0,D/2+.03,.105);gemDir.SE=k.gun(axle,'SE',(R+r)/2,0,D/2+.03,.105);
 return finish(g,k,{streaks,body,gemDir,muzzle:{S:[0,H+.03,.12],SW:[-(R+r)/2,H+.03,.26],SE:[(R+r)/2,H+.03,.26]},
  anim(t,{f,still}){const a=Math.abs(f)*Math.PI/3;ring.rotation.z=-Math.sign(f)*a;
   axle.position.y=.03+R*Math.cos(Math.PI/6-a%(Math.PI/3));   // it climbs onto its corner, then falls onto the next face
   core.position.y=still?0:Math.sin(t*1.5)*.025;core.rotation.y=still?0:Math.sin(t*.7)*.12;
   back.material.opacity=.4+(still?.1:.2*Math.sin(t*2.1));
   for(const d of['SW','SE'])gemDir[d].f.visible=a<.02}},1.92)}

/* 3. No body at all. Loose hex plates hang round a crystal, and stream to the next hex behind it. */
function shoal(kit){const k=kitOf(kit),g=new T.Group(),body=new T.Group(),streaks=[],gemDir={};g.add(body);
 const core=new T.Group();core.position.y=.8;body.add(core);
 gemDir.S=k.gun(core,'S',0,0,.1,.28);gemDir.SW=k.gun(core,'SW',-.2,-.04,.04,.12);gemDir.SE=k.gun(core,'SE',.2,-.04,.04,.12);
 const glowS=k.spot(core,0,0,0,1.2,.6);glowS.rotation.y=Math.PI/4;
 const plates=[],n=22,geo=new T.CylinderGeometry(.2,.17,.055,6).rotateX(Math.PI/2),up=V(0,0,1);
 for(let i=0;i<n;i++){const y=1-(i+.5)*2/n,q=Math.sqrt(1-y*y),a=i*2.39996,dir=V(Math.cos(a)*q,y,Math.sin(a)*q);
  /* leave the crystal in view from the front: plates there are pushed to the rim of the opening */
  if(dir.z>.35&&Math.abs(dir.y)<.55){dir.y+=dir.y<0?-.55:.6;dir.normalize()}
  const over=dir.dot(EYE);if(over>.8){dir.addScaledVector(EYE,-1.1).normalize();dir.addScaledVector(EYE,.75).normalize()}   // and from the game's camera
  const m=k.shell(geo,50+i%6,streaks,body);m.quaternion.setFromUnitVectors(up,dir);
  plates.push({m,dir,home:V(dir.x*.68,.8+dir.y*.6,dir.z*.6),lag:.06+.4*((i*.618)%1),w:i*1.7,third:i%3})}
 return finish(g,k,{streaks,body,gemDir,muzzle:{S:[0,.8,.2],SW:[-.2,.76,.1],SE:[.2,.76,.1]},
  anim(t,{f,still,hp,charge}){const s=Math.sign(f),a=Math.abs(f);core.position.y=.8+(still?0:.03*Math.sin(t*1.3));
   for(const p of plates){const mine=ease(clamp((a-p.lag)/(1-p.lag))),out=1+.3*charge+(still?0:.045*Math.sin(t*1.9+p.w));
    p.m.visible=p.third<hp;                              // a third of the shoal goes dark with each hit
    p.m.position.set(p.home.x*out+s*(mine-a),.8+(p.home.y-.8)*out+(f?.16*Math.sin(a*Math.PI)*Math.sin(p.w):0),p.home.z*out)}}},1.78)}

/* 4. One mind in three bodies. Each covers a line; when one falls, the others close up and cover its line too. */
function trio(kit){const k=kitOf(kit),g=new T.Group(),body=new T.Group(),streaks=[],gemDir={};g.add(body);
 const sh=new T.Shape();[[0,.46],[.12,.3],[.34,.06],[.27,-.1],[0,-.5]].forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.lineTo(0,-.26);sh.lineTo(.13,-.02);sh.lineTo(0,.2);sh.closePath();
 const half=new T.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false}).translate(.025,0,-.06),other=half.clone().scale(-1,1,1);
 const posts={S:[0,1.24,-.08],SW:[-.62,.6,.12],SE:[.62,.6,-.02]},ones=[];
 for(const[i,d]of['S','SW','SE'].entries()){const b=new T.Group();body.add(b);b.scale.setScalar(1.15);b.rotation.y=Math.atan2(...FACE[d])*.6;
  for(const[j,h]of[half,other].entries()){const m=k.shell(h,60+i*2+j,streaks,b);m.rotation.y=(j?1:-1)*-.42}
  k.spot(b,0,-.02,-.05,.55,.5);const face=new T.Group();b.add(face);face.rotation.y=-b.rotation.y;gemDir[d]=k.gun(face,d,0,-.02,.1,.12);
  ones.push({b,d,home:posts[d],lag:[.12,0,.24][i],w:i*2.1})}
 /* the light they share */
 const link=new T.BufferGeometry();link.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(18),3));
 const lines=new T.LineSegments(link,new T.LineBasicMaterial({color:0xff2445,transparent:true,opacity:.75,toneMapped:false}));lines.frustumCulled=false;body.add(lines);
 const from={S:[0,1.22,.04],SW:[-.7,.58,.16],SE:[.7,.58,.04]},muzzle={...from};
 return finish(g,k,{streaks,body,gemDir,muzzle,
  anim(t,{f,still,hp}){
   ones.forEach((o,i)=>{muzzle[o.d]=i<hp?from[o.d]:from.S});   // the leader fires a fallen one's line
   const s=Math.sign(f),a=Math.abs(f);
   ones.forEach((o,i)=>{const p=ease(clamp((a-(s>0?o.lag:.24-o.lag))/.76));o.b.visible=i<hp;o.b.position.set(o.home[0]*(hp===1?0:1)+s*(p-a),o.home[1]+(still?0:.05*Math.sin(t*1.5+o.w)),o.home[2]);o.b.rotation.z=-s*.3*Math.sin(p*Math.PI)});
   const q=link.attributes.position;[[0,1],[1,2],[2,0]].forEach(([x,y],i)=>{const on=x<hp&&y<hp,A=ones[x].b.position,B=on?ones[y].b.position:A;q.setXYZ(i*2,A.x,A.y,A.z);q.setXYZ(i*2+1,B.x,B.y,B.z)});q.needsUpdate=true}},2)}

root.KeeperConcepts={NAMES,build:{stilt,wheel,shoal,trio}};
})(window);
