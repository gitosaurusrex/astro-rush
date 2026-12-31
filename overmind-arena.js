// The set round the Overmind fight: the crescent's footprint, the arena standing
// alone on hex columns over an abyss, the shattered mirror behind it, and the
// outlines that carry the damage glow and the shockwave. Scenery only. Nothing
// here owns an entity, a hit box, a rule or a die.
//
// Positions use domain.js's space: the origin is the centre of the first
// playable row, x runs across the columns and -z runs towards the Overmind.
(function(root){
'use strict';
// The Overmind's front bends into a crescent. Each entry is one tower: its
// hexes as [board column, rows past WALL_Y], and its height. The other half is
// its mirror image. A tower only ever joins hexes of neighbouring columns,
// never two of the same column.
const CRESCENT=[
 [[[-1,0],[-2,0]],1.1],[[[-1,1],[-2,1]],1.7],[[[-1,2]],2.3],
 [[[-2,2],[-3,1]],2.4],[[[-3,2]],2.9],
 [[[-3,-1],[-4,-1]],1.6],[[[-3,0],[-4,0]],2],[[[-4,1],[-5,0]],2.7],
 [[[-4,-2],[-5,-3]],1.25],[[[-4,-3],[-5,-4]],.85],
 [[[-5,-2],[-6,-1]],1.75],[[[-5,-1],[-6,0]],2.35],
 [[[-6,-2]],1.4],[[[-6,-3]],1],[[[-5,-5],[-6,-4]],.5]
];
// A private sequence, so building the set never advances the mission's dice.
const random=seed=>()=>{
 seed=seed+0x6D2B79F5|0;
 let t=Math.imul(seed^seed>>>15,1|seed);
 t=t+Math.imul(t^t>>>7,61|t)^t;
 return ((t^t>>>14)>>>0)/4294967296
};
// The colour of damage, one stop for each spire lost: the pale blue of a whole
// Overmind, lilac, pink, rose, and full red on the last spire.
const DAMAGE=[[.42,.80,1],[.66,.56,1],[.95,.34,.80],[1,.14,.36],[1,.045,.11]];
const damageColor=heat=>{
 const k=Math.max(0,Math.min(1,heat))*4,i=Math.min(3,Math.floor(k));
 return DAMAGE[i].map((v,n)=>v+(DAMAGE[i+1][n]-v)*(k-i))
};
const DAMAGE_GLSL=`
 vec3 damageColor(float heat){
  float k=heat*4.;
  vec3 c=vec3(${DAMAGE[0].map(v=>v.toFixed(3))});
  ${DAMAGE.slice(1).map((s,i)=>`c=mix(c,vec3(${s.map(v=>v.toFixed(3))}),clamp(k-${i}.,0.,1.));`).join('\n  ')}
  return c;
 }`;
// How far the towers and columns reach down, and how fast the dark takes them.
const DEEP=15,FADE=.23;
const GRID=32;   // the floor mask covers columns -16 to 15 and rows -8 to 23

/* ---- the reveal ---- */
// How much of the Overmind the arrival has shown (enterDomain in index.html).
// dawnKeep: the central keep's outline, then its tracers (the light falling
// down its walls), 0 to 1. dawnRun: how far from the keep the other towers'
// tracers, then their outlines, have spread. dawnRoom: the light on everything
// that doesn't glow by itself. Outside the arrival all of it stands open.
const DAY=1e4,SPREAD=2.2,VOID='vec3(.0118,.0235,.0627)';   // VOID is domain.night
const dawnUniforms={dawnAxis:{value:{x:0,y:0}},dawnKeep:{value:{x:1,y:1}},dawnRun:{value:{x:DAY,y:DAY}},dawnRoom:{value:1}};
const DAWN_GLSL=`
 uniform vec2 dawnAxis,dawnKeep,dawnRun;
 uniform float dawnRoom;
 float dawnLit(vec2 p,float keep,float run){
  float r=length(p-dawnAxis);
  return r<1.3?keep:1.-smoothstep(run-${SPREAD.toFixed(1)},run,r);
 }
 // the same for outlines, which flicker as the spread reaches them: on, dim, on, half, on
 float dawnFlick(vec2 p,float keep,float run){
  float r=length(p-dawnAxis),t=(run-r)*${(5/SPREAD).toFixed(3)};
  return r<1.3?keep:t<=0.?0.:t<1.?.9:t<2.2?.12:t<3.1?1.:t<4.1?.4:1.;
 }
 // until the spread sets out, the keep stands alone: nothing round it hides its foot
 bool dawnAlone(vec2 p){return dawnRun.y<=1.3&&length(p-dawnAxis)>1.3;}
 // alone in the dark, the keep's foot sinks out of sight
 float dawnFoot(vec2 p,float y){return length(p-dawnAxis)<1.3?mix(smoothstep(.1,1.3,y),1.,dawnRoom):1.;}`;
// d: {outline, tracers, tracerRun, outlineRun, room}, axis: the keep's x and z
function dawn(d,x,z){
 const u=dawnUniforms;
 Object.assign(u.dawnAxis.value,{x,y:z});
 Object.assign(u.dawnKeep.value,{x:d.outline,y:d.tracers});
 Object.assign(u.dawnRun.value,{x:d.tracerRun,y:d.outlineRun});
 u.dawnRoom.value=d.room
}
// Teaches one of three.js's own materials the reveal. kind: 'wall' keeps its
// tracers apart from the light that falls on it, 'line' is an outline, 'glow'
// keeps only its own light in the dark, and 'room' only follows the light.
function dawning(m,kind){
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(s,r)=>{
  before.call(m,s,r);
  Object.assign(s.uniforms,dawnUniforms);
  const put=(part,at,code)=>{s[part]=s[part].replace(at,code)};
  put('vertexShader','#include <common>','#include <common>\nvarying vec3 vDawn;');
  put('vertexShader','#include <project_vertex>','#include <project_vertex>\nvDawn=(modelMatrix*vec4(position,1.)).xyz;');
  put('fragmentShader','#include <common>','#include <common>\nvarying vec3 vDawn;'+DAWN_GLSL);
  put('fragmentShader','#include <clipping_planes_fragment>','if(dawnAlone(vDawn.xz))discard;\n#include <clipping_planes_fragment>');
  if(kind==='line')put('fragmentShader','#include <opaque_fragment>',
   'diffuseColor.a*=dawnFlick(vDawn.xz,dawnKeep.x,dawnRun.y)*dawnFoot(vDawn.xz,vDawn.y);\n#include <opaque_fragment>');
  if(kind==='wall')put('fragmentShader','#include <opaque_fragment>',
   'outgoingLight=mix(totalEmissiveRadiance*dawnLit(vDawn.xz,dawnKeep.y,dawnRun.x)*dawnFoot(vDawn.xz,vDawn.y),outgoingLight,dawnRoom);\n#include <opaque_fragment>');
  if(kind==='glow')put('fragmentShader','#include <opaque_fragment>','outgoingLight=mix(totalEmissiveRadiance,outgoingLight,dawnRoom);\n#include <opaque_fragment>');
  // unlit, a wall is exactly the colour of the void behind it
  if(kind==='wall')put('fragmentShader','#include <dithering_fragment>',
   `#include <dithering_fragment>\ngl_FragColor.rgb=max(gl_FragColor.rgb,${VOID}*(1.-dawnRoom));`);
  if(kind==='room')put('fragmentShader','#include <dithering_fragment>',
   `#include <dithering_fragment>\ngl_FragColor.rgb=mix(${VOID},gl_FragColor.rgb,dawnRoom);`)
 };
 m.customProgramCacheKey=()=>'dawn '+kind+key;
 return m
}

// Shared by every material below. wave() is the shockwave of the last hit: it
// leaves the fallen spire at 17 units a second, flares once and dies away.
// seen() follows the floor's own reveal out from the Skiff on arrival, and on
// victory it goes dark from the Overmind outwards (standing).
const LIGHT=DAMAGE_GLSL+`
 #define NIGHT vec3(.012,.023,.052)
 uniform vec3 hit;
 uniform vec2 origin;
 uniform float heat,flash,time,openRadius,fallRadius,rows;
 float wave(vec3 p){
  float t=flash-length(p-hit)/17.;
  return flash<0.||t<0.?0.:(.8*exp(-8.*t)+.42*exp(-2.7*t))*smoothstep(0.,.04,t);
 }
 float standing(vec3 p){return smoothstep(-1.,1.5,length(vec2(p.x,-p.z)-vec2(0.,rows+1.))-fallRadius*1.25);}
 float seen(vec3 p){return smoothstep(-1.,2.5,openRadius*1.9-length(vec2(p.x,-p.z)-origin))*standing(p);}`;
const quiet=o=>{o.frustumCulled=false;o.raycast=()=>{};return o};

// Glowing outlines. Each segment [from, to, strength] is a ribbon that keeps its
// width on screen at every zoom. Pale blue at full strength, then redder, wider
// and brighter with every spire that falls. strength may be a pair, one for each
// end. The Overmind's own outlines (keep) follow its reveal, not the floor's.
function glowLines(T,u,segments,gain=1,near=11,far=25,keep=false){
 const from=[],to=[],side=[],power=[],index=[];
 segments.forEach(([a,b,w=1],i)=>{
  for(const [p,q,end,s] of [[a,b,0,-1],[a,b,0,1],[b,a,1,1],[b,a,1,-1]]){
   from.push(...p);to.push(...q);side.push(end,s);power.push(w.length?w[end]:w)
  }
  const n=i*4;index.push(n,n+1,n+2,n+2,n+1,n+3)
 });
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(from,3));
 geo.setAttribute('other',new T.Float32BufferAttribute(to,3));
 geo.setAttribute('side',new T.Float32BufferAttribute(side,2));
 geo.setAttribute('power',new T.Float32BufferAttribute(power,1));
 geo.setIndex(index);
 const mesh=quiet(new T.Mesh(geo,new T.ShaderMaterial({
  uniforms:{...u,...dawnUniforms,gain:{value:gain},range:{value:new T.Vector2(near,far)}},
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:LIGHT+DAWN_GLSL+`
   attribute vec3 other;
   attribute vec2 side;
   attribute float power;
   uniform vec2 res,range;
   uniform float gain;
   varying float across;
   varying vec3 tint;
   void main(){
    // Lift the ribbon a hair towards the camera, clear of the faces it borders.
    vec4 m=modelViewMatrix*vec4(position,1.);
    if(isOrthographic)m.z+=.07;else m.xyz*=.996;
    vec4 a=projectionMatrix*m,b=projectionMatrix*modelViewMatrix*vec4(other,1.);
    vec2 d=normalize((b.xy/b.w-a.xy/a.w)*res+vec2(1e-5));
    if(side.x>.5)d=-d;
    float flare=wave(position);
    float beat=1.+(.05+.16*heat)*sin(time*(1.6+1.6*heat)-length(position-hit)*.35);
    float level=mix(.34,1.35,heat)*beat;
    // half the ribbon's width in pixels of a 900 pixel tall view
    float px=(mix(3.4,11.,heat)+flare*11.)*res.y/900.;
    across=side.y;
    a.xy+=vec2(-d.y,d.x)*side.y*px*a.w/res;
    gl_Position=a;
    float fade=1.-smoothstep(range.x,range.y,length(vec2(position.x,position.z+3.)));
    tint=(damageColor(heat)*level+flare*vec3(2.1,.75,.85))
     *gain*power*fade*${keep?'standing(position)*dawnFlick((modelMatrix*vec4(position,1.)).xz,dawnKeep.x,dawnRun.y)':'seen(position)'};
   }`,
  fragmentShader:`
   varying float across;
   varying vec3 tint;
   void main(){
    float d=abs(across),core=1.-smoothstep(.10,.30,d),halo=pow(1.-d,2.2);
    float white=core*max(0.,max(tint.r,tint.b)-.95);
    gl_FragColor=vec4(tint*(core+.42*halo)+vec3(.55,.5,.5)*white,1.);
   }`
 })));
 mesh.renderOrder=3;
 return mesh
}

/* ---- small geometry helpers ---- */
const lerp=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const middle=poly=>poly.reduce((s,p)=>add(s,p,1/poly.length),[0,0,0]);
const ring=(x,z,r,y,squash=1)=>Array.from({length:6},(_,i)=>
 [x+r*Math.cos(i*Math.PI/3),y,z+squash*r*Math.sin(i*Math.PI/3)]);
const loop=(poly,w)=>poly.map((a,i)=>[a,poly[(i+1)%poly.length],w]);
// Triangles carry barycentric corners for their edge lines. hide lists the
// corners whose opposite edge is only a seam of the same flat face.
function triangles(T,list,material){
 const pos=[],bary=[],tone=[];
 for(const t of list)t.v.forEach((p,i)=>{
  pos.push(...p);tone.push(t.tone||1);
  for(let k=0;k<3;k++)bary.push(i===k||t.hide.includes(k)?1:0)
 });
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('bary',new T.Float32BufferAttribute(bary,3));
 geo.setAttribute('tone',new T.Float32BufferAttribute(tone,1));
 return quiet(new T.Mesh(geo,material))
}

/* ---- the pit ---- */
// Every floor hex that is still standing, as column from the centre and row
// from the first playable one: the arena and its margin, the Overmind's own
// ground and the four emitters' sockets. The crescent's towers need no ground:
// they come up out of the abyss themselves.
function platform(rows){
 const cells=new Map(),put=(c,r)=>cells.set(c+','+r,[c,r]);
 for(let c=-5;c<=5;c++)for(let r=-1;r<=rows;r++)if(Math.abs(c)<5||r>=0)put(c,r);
 for(let c=-4;c<=4;c++)for(let r=rows+1;r<=rows+3;r++)put(c,r);
 for(let c=-2;c<=2;c++)put(c,rows+4);
 for(const c of [-6,6])for(const r of [0,rows-1])put(c,r);
 return cells
}
// the hexes the crescent's towers fill
const crescentCells=rows=>new Set(CRESCENT.flatMap(([hexes])=>hexes.flatMap(([x,d])=>
 [[x-4,rows+1+d].join(),[4-x,rows+1+d].join()])));
const rowZ=(c,r)=>-(r+(c&1?.5:0));
// the neighbour across edge i of ring(): z points at the player, rows run away
const across=(c,r)=>{
 const o=c&1?1:0;
 return [[c+1,r+o-1],[c,r-1],[c-1,r+o-1],[c-1,r+o],[c,r+1],[c+1,r+o]]
};
function floorMask(T,cells){
 const data=new Uint8Array(GRID*GRID*4);
 for(const [c,r] of cells.values()){
  const i=((r+8)*GRID+c+16)*4;
  data[i]=data[i+3]=255
 }
 const mask=new T.DataTexture(data,GRID,GRID);
 mask.needsUpdate=true;
 return mask
}
function rock(T,u){return new T.ShaderMaterial({uniforms:u,extensions:{derivatives:true},
 vertexShader:`
  attribute vec3 bary;
  attribute float tone;
  varying vec3 w,corner;
  varying float shade;
  void main(){
   corner=bary;shade=tone;w=position;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
 fragmentShader:LIGHT+`
  varying vec3 w,corner;
  varying float shade;
  void main(){
   // on arrival, a column the reveal hasn't reached hides nothing behind it
   if(openRadius<200.&&seen(w)<.004)discard;
   vec3 n=normalize(cross(dFdx(w),dFdy(w)));
   if(!gl_FrontFacing)n=-n;
   float key=max(0.,dot(n,normalize(vec3(-.55,.62,.56))));
   float rim=max(0.,dot(n,normalize(vec3(.8,.25,-.2))));
   vec3 col=vec3(.060,.081,.146)*shade*(.34+1.5*key)+rim*vec3(.035,.02,.075);
   vec3 deck=vec3(0.,.6,-3.)-w;
   col+=max(0.,dot(n,normalize(deck)))/(1.+.028*dot(deck,deck))*vec3(.10,.27,.42)*(1.-.75*heat);
   vec3 eye=vec3(0.,2.6,-8.6)-w;
   float red=max(0.,dot(n,normalize(eye))+.15)/(1.+.03*dot(eye,eye));
   col+=red*(.05+.62*heat*heat)*vec3(1.,.05,.13);
   col+=wave(w)*(red*1.1+.07)*vec3(1.,.2,.27);
   vec3 q=fwidth(corner)+1e-4,s=smoothstep(vec3(0.),q*1.1,corner);
   col+=(1.-min(min(s.x,s.y),s.z))*(col*.55+vec3(.005,.008,.015));
   float depth=w.y<0.?exp(w.y*${FADE}):1.;
   float far=1.-smoothstep(11.,27.,length(vec2(w.x,w.z+3.)));
   col=mix(vec3(.010,.013,.028)+heat*vec3(.03,0.,.004),col,far*depth);
   gl_FragColor=vec4(mix(NIGHT,col,seen(w)),1.);
  }`})}
function pit(T,u,cells,towers,stacks,lite){
 const taken=q=>cells.has(q.join())||towers.has(q.join());
 const faces=[],lines=[],rnd=random(77),R=2/3*.985;
 function column(x,z,r,top,tone){
  const lo=ring(x,z,r,-DEEP,.866),hi=ring(x,z,r,top,.866);
  for(let i=0;i<6;i++){
   const j=(i+1)%6;
   faces.push({v:[lo[i],hi[j],lo[j]],hide:[2],tone},{v:[lo[i],hi[i],hi[j]],hide:[1],tone});
   faces.push({v:[[x,top,z],hi[j],hi[i]],hide:[1,2],tone})
  }
 }
 // The lit rim of a column, running on down its corners into the dark.
 function trace(c,r,top,strength,whole){
  const z=rowZ(c,r),a=ring(c,z,R,top,.866),beside=across(c,r);
  for(let i=0;i<6;i++){
   const j=(i+1)%6;
   if(!whole&&taken(beside[i]))continue;
   lines.push([a[i],a[j],.62*strength]);
   if(!whole&&(a[i][2]+a[j][2])/2-z<.05)continue;
   let y=top;
   [[1.1,.34],[1.5,.23],[2.2,.14],[3,.07],[4,.03]].forEach(([h,k])=>{
    lines.push([[a[i][0],y,a[i][2]],[a[i][0],y-h,a[i][2]],k*strength]);y-=h
   })
  }
 }
 for(const [c,r] of cells.values()){
  if(across(c,r).every(q=>cells.has(q.join())))continue;
  column(c,rowZ(c,r),R,-.03,.72+.6*rnd());
  trace(c,r,-.03,1,false)
 }
 // broken columns round it, their tops already sinking
 const chance=lite?.09:.17;
 for(let c=0;c<=15;c++)for(let r=-7;r<=13;r++){
  const roll=rnd(),drop=rnd(),tone=.72+.6*rnd();
  if(roll>chance||[[c,r],...across(c,r)].some(taken))continue;
  const y=-1.6-drop*5.5,k=.42*Math.exp(y*.16);
  for(const x of c?[c,-c]:[0]){column(x,rowZ(c,r),R,y,tone);trace(x,r,y,k,true)}
 }
 for(const [x,z,s] of stacks)column(x,z,s*1.03,0,1);
 return {mesh:triangles(T,faces,rock(T,u)),lines}
}

/* ---- the shattered mirror ---- */
// One live picture of the arena, taken by a fixed camera, is shown again in
// every shard: turned, flipped and at its own size. uv is where a point of the
// arena lands in that picture.
const VIEW={half:7.2,aspect:1.7,tilt:[.597,.802],z:-5};
const uv=(x,y,z)=>[.5+x/(2*VIEW.half*VIEW.aspect),
 .5+(y*VIEW.tilt[1]-(z-VIEW.z)*VIEW.tilt[0])/(2*VIEW.half)];
const AIMS=[[0,2.4,-8.4],[-8,1,-5.5],[0,.5,-3],[8,1,-5.5],[-3.5,1.4,-6.5],[3.5,1.4,-6.5]].map(p=>uv(...p));
// A flat facet. aim picks what it shows, turn rolls the picture, glass above .4
// reflects and below .4 refracts: a second, wider picture split into colours.
function facet(out,poly,o){
 const c=o.centre||middle(poly),n=unit(cross(sub(poly[1],poly[0]),sub(poly[2],poly[0])));
 let ex=cross([0,1,0],n);
 ex=Math.hypot(...ex)<.05?[1,0,0]:unit(ex);
 const ey=cross(n,ex),A=AIMS[o.aim%6],B=AIMS[(o.aim+2)%6],ca=Math.cos(o.turn),sa=Math.sin(o.turn);
 const at=p=>{
  const d=sub(p,c),a=dot(d,ex)*(o.flip?-1:1),b=dot(d,ey);
  const f=(k,q,s)=>[q[0]+(a*ca-b*s)*k/(2*VIEW.half*VIEW.aspect),q[1]+(a*s+b*ca)*k/(2*VIEW.half)];
  return [...f(o.zoom,A,sa),...f(o.zoom*.62,B,-sa)]
 };
 for(let i=1;i<poly.length-1;i++){
  const v=[poly[0],poly[i],poly[i+1]],hide=[];
  if(i>1)hide.push(2);
  if(i<poly.length-2)hide.push(1);
  out.push({v,hide,uv:v.map(at),glass:o.glass,bevel:o.bevel||0})
 }
}
// a pane with a bevelled edge
function pane(out,poly,normal,o){
 const c=middle(poly),n=poly.length;
 const face=poly.map(p=>add(lerp(p,c,Math.min(.4,.16/Math.hypot(...sub(p,c)))),normal,.2));
 facet(out,face,o);
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  facet(out,[poly[i],poly[j],face[j],face[i]],{...o,aim:o.aim+1+i,turn:o.turn+.9*(i+1),
   glass:.25+.5*((i*7+3)%5)/5,bevel:1})
 }
}
function mirrored(list){return list.map(t=>{
 const fx=p=>[-p[0],p[1],p[2]],fu=q=>[1-q[0],q[1],1-q[2],q[3]],[a,b,c]=t.v,[s,r,q]=t.uv;
 // swap two corners, so the image still faces the arena
 return {...t,v:[fx(a),fx(c),fx(b)],uv:[fu(s),fu(q),fu(r)],hide:t.hide.map(k=>k?3-k:0)}
})}
function clip(poly,a,b,c){
 const out=[];
 poly.forEach((p,i)=>{
  const q=poly[(i+1)%poly.length],d=a*p[0]+b*p[1]-c,e=a*q[0]+b*q[1]-c;
  if(d<=0)out.push(p);
  if(d*e<0)out.push(p.map((v,k)=>v+(q[k]-v)*d/(d-e)))
 });
 return out
}
// Long cracks run out from behind the keep, so every shard points at the
// Overmind. They are drawn flat, then each shard is hung on a curved wall and
// tipped a little its own way. The left half mirrors the right.
function shards(){
 const spokes=6,radius=[0,4.4,9.6,15.5,23],hub=[0,3.1],rnd=random(222),right=[];
 const crack=radius.map((r,j)=>Array.from({length:spokes+1},(_,k)=>{
  const end=k===0||k===spokes,a=-Math.PI/2+Math.PI*(k+(end?0:(j&1?0:.42)+(rnd()-.5)*.34))/spokes;
  const d=r*(1+(rnd()-.5)*(j?.3:0));
  return [end?0:Math.max(0,Math.cos(a)*d*1.12),hub[1]+Math.sin(a)*d*.86]
 }));
 let id=1;
 function shard(...corners){
  const i=id++,poly=clip(clip(clip(corners,0,1,12.5),0,-1,9),1,0,19.5);
  if(poly.length<3)return;
  const cx=poly.reduce((s,p)=>s+p[0],0)/poly.length,cy=poly.reduce((s,p)=>s+p[1],0)/poly.length;
  const a=cx/11.6,foot=[13.4*Math.sin(a),0,-4.6-9.3*Math.cos(a)],r=random(i*97+11);
  const n=unit([-Math.sin(a)*9.3,0,Math.cos(a)*13.4]),e=[n[2],0,-n[0]];
  const yaw=(r()-.5)*.36,lean=(r()-.5)*.22+.2,out=r()*.9;
  const N=unit(add(add(n,e,-yaw),[0,1,0],lean));
  let v=poly.map(([x,y])=>{
   const s=(x-cx)*.955,t=(y-cy)*.955;
   return add(add(add(foot,e,s),n,s*yaw-t*lean+out),[0,1,0],cy+t)
  });
  if(dot(cross(sub(v[1],v[0]),sub(v[2],v[0])),N)<0)v=v.reverse();
  pane(right,v,N,{aim:i%6,turn:(r()-.5)*1.3+(r()<.2?Math.PI:0),flip:r()<.5,zoom:.55+r()*.25,glass:r()})
 }
 for(let j=0;j<radius.length-1;j++)for(let k=0;k<spokes;k++){
  const a=crack[j][k],b=crack[j][k+1],d=crack[j+1][k],e=crack[j+1][k+1];
  if(!j)shard(hub,d,e);
  else if((k+j)%3===0)shard(a,d,e,b);
  else if((k+j)&1){shard(a,d,e);shard(a,e,b)}
  else{shard(a,d,b);shard(d,e,b)}
 }
 return right.concat(mirrored(right))
}
function mirrorWall(T,u){
 const list=shards(),coords=[],kind=[];
 for(const t of list)for(const q of t.uv){coords.push(...q);kind.push(t.glass,t.bevel)}
 const mesh=triangles(T,list,new T.ShaderMaterial({uniforms:{...u,...dawnUniforms,picture:{value:null}},
  side:T.DoubleSide,extensions:{derivatives:true},
  vertexShader:`
   attribute vec3 bary;
   attribute vec4 coords;
   attribute vec2 kind;
   varying vec3 w,world,corner;
   varying vec4 at;
   varying vec2 k;
   void main(){
    corner=bary;at=coords;k=kind;w=position;
    world=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:LIGHT+DAWN_GLSL+`
   varying vec3 w,world,corner;
   varying vec4 at;
   varying vec2 k;
   uniform sampler2D picture;
   // prism: the same spot three times, a colour channel each
   vec3 split(vec2 p,vec2 d){
    return vec3(texture2D(picture,p+d).r,texture2D(picture,p).g,texture2D(picture,p-d).b);
   }
   // Glass cools what it shows, so a reflected outline never passes for a real one.
   vec3 cool(vec3 c,vec3 ice,float amount){return mix(c,dot(c,vec3(.42,.42,.3))*ice,amount);}
   void main(){
    // Free Look from behind the wall sees through it.
    vec3 inward=vec3(-w.x/180.,0.,-(w.z+4.6)/86.);
    if(!isOrthographic&&(!gl_FrontFacing||dot(inward,cameraPosition-world)<0.))discard;
    vec3 n=normalize(cross(dFdx(w),dFdy(w)));
    vec3 e=isOrthographic?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):normalize(cameraPosition-world);
    float grazing=mix(.35,1.,pow(1.-abs(dot(n,e)),2.))*(.55+.6*k.x);
    vec3 refl=split(at.xy,normalize(n.xy+vec2(.001,.002))*.0035);
    vec3 refr=split(at.zw,normalize(vec2(n.z,n.x)+vec2(.002))*.011);
    refl=refl*1.05+.3*refl*refl;
    refl=cool(refl,vec3(.62,.80,1.30),.52-.2*heat);
    refr=cool(refr,vec3(.70,.74,1.3),.45-.2*heat);
    vec3 tint=mix(vec3(.62,.86,1.12),vec3(1.05,.72,.86),heat*.7);
    float slope=.5+.5*sin(w.x*.23-w.y*.31+n.x*7.+n.z*4.);
    vec3 col=vec3(.014,.023,.050)+vec3(.075,.115,.20)*(.35+.9*slope)
     *(.2+1.1*max(0.,dot(n,normalize(vec3(-.5,.6,.62)))));
    col+=mix(refl*(.55+.65*grazing),refr*.62,smoothstep(.42,.36,k.x))*tint*(1.-.25*k.y);
    // a sheen, and rainbow colours kept to the bevels
    col+=pow(max(0.,sin(w.x*.35+w.y*.5+n.x*5.+n.y*3.)),9.)*.05*tint;
    col+=k.y*(.5+.5*cos(6.283*(dot(w,vec3(.09,.13,.07))+n.x*.8+vec3(0.,.33,.67))))
     *vec3(.20,.17,.26)*(.35+.65*k.x);
    vec3 q=fwidth(corner)+1e-4,s=smoothstep(vec3(0.),q*1.5,corner);
    float edge=1.-min(min(s.x,s.y),s.z);
    col+=edge*mix(vec3(.34,.60,.80),vec3(1.1,.18,.37),heat)*(.45+.45*k.x);
    col+=wave(w)*vec3(1.,.22,.30)*(.10+.12*k.x+.9*edge);
    float depth=w.y<0.?exp(w.y*.30):1.,high=1.-smoothstep(6.5,13.5,w.y);
    float far=1.-smoothstep(15.,30.,length(vec2(w.x,w.z+3.)));
    col=mix(vec3(.006,.008,.020),col,depth*high*far);
    // on arrival the whole wall fades up at once, before the floor
    gl_FragColor=vec4(mix(NIGHT,col,dawnRoom*standing(w)),1.);
   }`}));
 mesh.geometry.setAttribute('coords',new T.Float32BufferAttribute(coords,4));
 mesh.geometry.setAttribute('kind',new T.Float32BufferAttribute(kind,2));
 return mesh
}

// stacks: domain.js's machines, as [x, z, radius, height].
function create(T,mode,u,rows,stacks){
 const lite=mode==='lite',full=mode==='full',group=new T.Group();
 group.name='Overmind arena';
 const cells=platform(rows),below=pit(T,u,cells,crescentCells(rows),stacks,lite),wall=mirrorWall(T,u);
 for(const [x,z,s,h] of stacks){
  below.lines.push(...loop(ring(x,z,s*1.02,h*.17+.03),.75),...loop(ring(x,z,s,h*.875),.75),
   ...loop(ring(x,z,s*.96,h+.02),1),...loop(ring(x,z,s*.86,h+.12),.7));
  const top=ring(x,z,s*.97,h);
  ring(x,z,s*1.03,0).forEach((a,i)=>below.lines.push([a,top[i],1]))
 }
 const ground=[below.mesh,glowLines(T,u,below.lines)];
 group.add(wall,...ground);
 // The shards' picture. Full keeps it live, like the deck's reflection it
 // stands in for. Standard and Lite only take it again when told to.
 const size=full?[1088,640]:lite?[544,320]:[816,480];
 let target=null,eye=null,last=-Infinity,taken=0;
 function picture(renderer,scene,hidden,now){
  if(!target){
   target=new T.WebGLRenderTarget(...size,{samples:lite?0:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
   target.texture.wrapS=target.texture.wrapT=T.MirroredRepeatWrapping;
   const h=VIEW.half,w=h*VIEW.aspect;
   eye=new T.OrthographicCamera(-w,w,h,-h,.1,200)
  }
  const c=group.getWorldPosition(new T.Vector3());
  eye.position.set(c.x,VIEW.tilt[0]*60,c.z+VIEW.z+VIEW.tilt[1]*60);
  eye.lookAt(c.x,0,c.z+VIEW.z);
  // never the shards themselves, nor anything drawn over the board to read it by
  const off=[wall,...hidden].filter(o=>o&&o.visible),shadows=renderer.shadowMap.autoUpdate;
  const back=renderer.getRenderTarget(),res=u.res.value.clone();
  try{
   for(const o of off)o.visible=false;
   renderer.shadowMap.autoUpdate=false;u.res.value.set(...size);
   renderer.setRenderTarget(target);renderer.render(scene,eye)
  }finally{
   renderer.setRenderTarget(back);renderer.shadowMap.autoUpdate=shadows;u.res.value.copy(res);
   for(const o of off)o.visible=true
  }
  wall.material.uniforms.picture.value=target.texture;
  last=now;taken++
 }
 return {group,wall,ground,cells,mask:floorMask(T,cells),picture,
  get last(){return last},get taken(){return taken}}
}
root.OvermindArena={CRESCENT,DEEP,FADE,DAMAGE_GLSL,DAY,VOID,damageColor,dawn,dawning,glowLines,create};
})(window);
