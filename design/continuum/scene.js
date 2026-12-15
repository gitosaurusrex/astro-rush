// Executed inside index.html by render.py. All model, deck, nebula and
// lighting builders are from that revision of the game.
{
const T=THREE, pi=Math.PI, V=(x,y,z)=>new T.Vector3(x,y,z);
const sat=x=>Math.min(1,Math.max(0,x));
const ease=x=>sat(x)**2*(3-2*sat(x));
const set=new T.Scene(), eye=new T.PerspectiveCamera(47,16/9,.035,440);
renderer.setPixelRatio(1);
renderer.setSize(1280,720,false);
renderer.shadowMap.enabled=false;
set.environment=scene.environment;
set.add(sun,sun.target,fill,rim,rim.target,...scene.children.filter(x=>x.isHemisphereLight));
sun.position.set(-9,15,4);
rim.position.set(5,7,-11);
set.fog=new T.FogExp2(0x100b2c,.011);
S=fresh('voyage',595,1,0,[]);
buildBoard();buildStatic();
const sky=document.createElement('canvas');
sky.width=4096;sky.height=1408;
const brush=sky.getContext('2d');
brush.fillStyle='#06051a';brush.fillRect(0,0,4096,1408);
backdrop(brush,4096,1408);
const stars=canvasTex(sky);
stars.wrapS=T.MirroredRepeatWrapping;
stars.repeat.x=2;
const sphere=new T.Mesh(new T.SphereGeometry(315,96,36,0,pi*2,.5,2.14),
 new T.MeshBasicMaterial({map:stars,color:0xb3bfff,side:T.BackSide,fog:false,toneMapped:false}));
set.add(sphere);

// The lead flight continues beyond the keep. Extend the clear part of
// the deep-space sector, retaining the actual texture scale and hex spacing.
const src=drawBoardCanvas();
const width=BX1-BX0;
function strip(source){
  const tile=document.createElement('canvas');
  tile.width=source.width;tile.height=12*deckPPC;
  const g=tile.getContext('2d');
  g.drawImage(source,0,-Math.round((BY1-14)*deckPPC));
  // Crossfade two complete rows at matching hex centers across the loop.
  for(let j=0;j<2*deckPPC;j++){
    g.globalAlpha=1-j/(2*deckPPC);
    g.drawImage(source,0,Math.round((BY1-2)*deckPPC)+j,tile.width,1,0,j,tile.width,1);
  }
  g.globalAlpha=1;
  // Leave numbered margins to the boards that have a start and finish.
  g.fillStyle=source===src.base?'#100823':'black';
  for(const side of [0,1]){
    const x=side?tile.width-.56*deckPPC:0;
    g.fillRect(x,0,.56*deckPPC,tile.height);
    g.fillStyle='#5143a1';g.fillRect(x+.27*deckPPC,0,.025*deckPPC,tile.height);
    g.fillStyle=source===src.base?'#100823':'black';
  }
  const t=canvasTex(tile);t.wrapT=T.RepeatWrapping;t.repeat.y=24;t.anisotropy=2;
  return t;
}
const leadMat=new T.MeshBasicMaterial({map:strip(src.base),color:0xa8baff,toneMapped:false});
const lightMap=strip(src.glow);
leadMat.onBeforeCompile=s=>{
  s.uniforms.lightMap={value:lightMap};
  s.fragmentShader='uniform sampler2D lightMap;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    diffuseColor.rgb += texture2D(lightMap,vMapUv).rgb*vec3(.63,.71,1.);
  `);
};
const track=new T.Mesh(new T.PlaneGeometry(width,288).rotateX(-pi/2),leadMat);
track.position.z=-48;set.add(track);
shipG=buildShip();
set.add(shipG);
const trail=makeWake();
set.add(scene.children[scene.children.length-1]);
const speed=3.8;
function flight(t){
  shipG.position.set(0,.87+.048*Math.sin(t*2.25)+.023*Math.sin(t*.88),-speed*t);
  shipG.rotation.set(.016*Math.cos(t*2.25),.012*Math.sin(t),.034*Math.cos(t*1.55));
  for(const f of shipG.userData.eng){
    f.scale.z=1.85+.13*Math.sin(t*41);f.position.z=.38+.08*f.scale.z;
  }
}
// Other runs use the full numbered board. Keep the campaign grade cool
// while preserving both the sector markings and the emissive lines.
const lane=new T.Group();
for(const o of boardMesh.children){
  if(!o.material.emissiveMap)continue;
  const m=o.clone();
  m.material=new T.MeshBasicMaterial({map:o.material.map,lightMap:o.material.emissiveMap,
    lightMapIntensity:1,color:0x889cff,toneMapped:false});
  m.material.lightMap.channel=0;
  m.material.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 ink=texture2D(lightMap,vLightMapUv).rgb;
      outgoingLight=diffuseColor.rgb+vec3(ink.r*.26,ink.g*.88+ink.r*.12,ink.b+ink.r*.22);
      #include <opaque_fragment>
    `);
  };
  lane.add(m);
}
const port=new T.Group(),starboard=new T.Group();set.add(port,starboard);
const actors=[];
// Make the existing twin exhausts legible at the extreme end of the pullback.
function drive(g){
 const burn=new T.Sprite(new T.SpriteMaterial({map:softDot(),color:0xff923b,
  opacity:.47,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
 burn.position.set(0,.08,.5);g.add(burn);
 const lines=[];
 for(const x of [-.07,.07]){
  const m=new T.MeshBasicMaterial({color:0xff9959,transparent:true,opacity:.57,
    depthWrite:false,toneMapped:false,blending:T.AdditiveBlending});
  const l=new T.Mesh(new T.ConeGeometry(.041,1,8).rotateX(pi/2),m);
  l.position.set(x,.07,.5);g.add(l);lines.push(l);
 }
 return strength=>{
  burn.scale.setScalar(.16+strength*1.04);
  for(const o of lines){o.scale.z=.02+1.6*strength;o.position.z=.45+.5*o.scale.z}
 };
}
const engine=drive(shipG);
const proto=buildShip(),dart=buildDart(),gun=buildTurret();

const place=(g,o,x,y,z)=>{g.add(o);o.position.set(x,y,z);return o};
const R=rng(595);
for(let i=-16;i<=16;i++){
 if(!i)continue;
 const side=i<0?port:starboard, near=Math.abs(i)<=5;
 const row=new T.Group();side.add(row);
 const origin=i===-1?28:i===1?20:17+R()*15;
 row.position.set(i*13.2-4.5,-.48*(Math.abs(i)%3),-27*speed+origin);
 row.add(lane.clone());
 // The wall batches share their geometry. The lead pilot is flying
 // over a continuous clear lane while these pilots are still in their runs.
 if(near){
   const walls=new T.Group();
   for(const a of staticG.children)if(a.isInstancedMesh||a.material?.isShaderMaterial)walls.add(a.clone());
   row.add(walls);
   if(Math.abs(i)<=2){
     const keep=buildOvermind();keep.userData.pips.visible=false;
     place(row,keep,4.5,0,-(WALL_Y+1));
   }
   for(const e of S.ents.filter(e=>['fuel','repair','turret','flak'].includes(e.type)&&e.y>21&&e.x!==4).slice(0,10)){
     if(e.y<=28||R()<.37)continue;
     const o=BUILD[e.type]();place(row,o,e.x+.5,0,-hy(e.x,e.y));
   }
 }
 for(let j=1;j<=2;j++)place(row,lane.clone(),0,0,-j*(BY1-BY0));
 place(row,lane.clone(),0,0,BY1-BY0);
 if(!near)continue;
 const other=place(row,proto.clone(),0,0,0),target=place(row,dart.clone(),0,0,0);
 place(row,gun.clone(),i>0?7.5:1.5,0,-24);
 const thrusters=drive(other);
 const shot=new T.Group();row.add(shot);
 for(const [r,c] of [[.057,0xf52491],[.024,0xffffff]]){
   const o=beamMesh(V(0,0,0),V(0,0,-1),r,new T.MeshBasicMaterial({color:c,toneMapped:false}));
   shot.add(o);
 }
 const flash=halo(row,'impact',0xffac3d,0,0,0,2.8,1);
 const burst=new T.Group();row.add(burst);
 for(let j=0;j<14;j++){
   const spark=place(burst,new T.Mesh(G('ember',()=>new T.OctahedronGeometry(.052)),glow('ember',j%2?0xff7d24:0xffecbb)),R()-.5,R()-.4,R()-.5);
   spark.scale.y=1.8;
 }
 const hit=i===-1?23.96:i===1?25.30:i===2?26.38:i===-2?21.1:21+R()*5;
 const gap=S.cells[OUTER_Y].findIndex(c=>!c.w)+1.5;
 const dir=i%2?1:-1;
 const aim=gap-dir;
 // Two different types of engagement. A near miss lets the Dart
 // return fire. The opposite lane scores a direct hit.
 const miss=i===1||i===-3;
 const reply=new T.Group();reply.add(beamMesh(V(0,0,0),V(0,0,-1),.037,glow('reply',0x72ff8d)));
 row.add(reply);
 const alt=.45*(1+Math.abs(i)%3)+.14;
 actors.push(t=>{
   thrusters(.84+.12*Math.sin(t*12+i));
   const dt=t-hit;
   const a=ease((dt+1.8)/1.55),b=ease((dt-.25)/1.08);
   const x=gap+dir*(-a+1.7*b);
   const z=-21.3-dt*(1.68+.13*(i%3));
   const h=.5+(alt-.5)*a+.4*b;
   other.position.set(x,h,z);other.rotation.z=dir*.53*(Math.sin(pi*a)-Math.sin(pi*b));
   other.rotation.y=dir*.47*(Math.sin(pi*a)-Math.sin(pi*b));
   target.position.set(aim,alt,-25.15+dt*.44);
   target.visible=miss||dt<.15;target.rotation.y=pi;
   reply.visible=miss&&dt>.68&&dt<.89;
   reply.position.set(aim,alt,-21.3-dt*1.7);reply.scale.z=3.85-2.14*dt;
   shot.position.copy(other.position);shot.visible=dt>=0&&dt<.23;
   shot.scale.z=3.85-2.12*dt;
   flash.visible=burst.visible=!miss&&dt>=.13&&dt<.75;
   burst.position.set(aim,alt,-25.08);flash.position.copy(burst.position);
   const age=sat((dt-.13)/.62);
   flash.scale.setScalar(4.8*(1-age)**2);burst.scale.setScalar(.15+2.5*age);
   burst.children.forEach(o=>o.scale.setScalar(1.6*(1-age)));
 });
}
function orbit(t){
 // 450 degrees. The first pass looks down an empty runway. Reveal each
 // bank only when the camera has turned its back on that half of space.
 const u=sat((t-8.6)/16.8),r=.15;
 const a=(u<r?u*u/(2*r):u>1-r?1-r-(1-u)**2/(2*r):u-r/2)/(1-r);
 const angle=pi/2-2.5*pi*a;
 const wide=ease((t-17.8)/8.5);
 const dist=1.55+.2*ease(t/9)+2.4*ease((t-9)/9)+wide*25;
 const pitch=.36+.031*Math.sin(.78*t)*(.7-.6*wide)+.11*ease((t-10)/8)-.14*wide;
 engine(ease((t-11)/10));
 eye.fov=47+5*wide;
 eye.updateProjectionMatrix();
 const focus=shipG.position.clone();
 focus.y=.955-.13*dist*ease((t-4)/2);
 eye.position.copy(focus).add(V(Math.sin(angle)*dist,Math.tan(pitch)*dist,Math.cos(angle)*dist));
 eye.lookAt(focus);sphere.position.copy(eye.position);
 port.visible=angle<-1.52;
 starboard.visible=angle<-4.62;
}
window.take=t=>{
 trail(t,false);
 for(let k=12;k>=0;k--){const u=t-k/72;flight(u);trail(u,true)}
 orbit(t);wallScan(t);fenceTex.offset.x=t*.6;
 if(port.visible)for(const update of actors)update(t);
 if(renderer.domElement.width!==1280)renderer.setSize(1280,720,false);
 renderer.render(set,eye);
 return renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1];
};
}
