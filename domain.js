// The Overmind's domain. All coordinates below are relative to the centre of
// the first playable row. Nothing here owns an entity, a hit box or a die.
(function(root){
'use strict';
root.createOvermindDomain=function(T,mode,width,rows){
 const lite=mode==='lite',full=mode==='full';
 const group=new T.Group();
 group.name='Overmind domain';
 const u={time:{value:0},heat:{value:0},openRadius:{value:30},fallRadius:{value:-2},
  origin:{value:new T.Vector2()},halfWidth:{value:width/2},rows:{value:rows}};
 // The live hexes and the continuation share a single surface. Select the
 // nearer of two staggered columns using the game's 4:3 flat-topped hexes.
 const floor=new T.Mesh(new T.PlaneGeometry(280,280).rotateX(-Math.PI/2),
  new T.ShaderMaterial({uniforms:u,defines:{LITE:lite?1:0,FULL:full?1:0},
   extensions:{derivatives:true},vertexShader:`
    varying vec2 p;
    void main(){
     p=vec2(position.x,-position.z);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    varying vec2 p;
    uniform float time,heat,openRadius,fallRadius,halfWidth,rows;
    uniform vec2 origin;
    float normHex(vec2 v){vec2 a=abs(v);return max(a.y,.75*a.x+.5*a.y);}
    vec2 centre(float x){float b=.5*mod(x,2.);return vec2(x,floor(p.y-b+.5)+b);}
    void main(){
     float x=floor(p.x+.5);
     vec2 c=centre(x),q=centre(x+(p.x>x?1.:-1.));
     if(normHex(p-q)<normHex(p-c))c=q;
     vec2 v=p-c;
     float d=.5-normHex(v);
     float aa=clamp(length(fwidth(p))*.45,.002,.12);
     float rim=1.-smoothstep(.004,.008+aa,d);
     float r=length(p-vec2(0.,3.));
     float fog=1.-smoothstep(4.,14.,r);
     float playable=step(abs(c.x),halfWidth)*step(0.,c.y)*step(c.y,rows-.5);
     vec3 night=vec3(.012,.023,.052),ice=vec3(.31,.65,.88),fire=vec3(1.,.085,.205);
     vec3 col=night+fog*vec3(.029,.056,.088);
     float power=.45+.55*heat;
     float haze=1.-smoothstep(0.,6.,length(vec2(p.x*.63,p.y-9.)));
     col+=haze*mix(vec3(.045,.090,.16),vec3(.19,.038,.08),heat);
     float side=abs(p.x);
     col+=fog*(.21+.16*power)*rim*ice;
     col+=playable*(vec3(.022,.067,.087)+rim*vec3(.23,.30,.36));
     #if !LITE
      float glow=exp(-24.*d);
      col+=glow*playable*vec3(.018,.052,.082);
      float row=length(vec2(side-6.1,p.y-2.8));
      col+=.135*mix(ice,fire,heat)*exp(-.17*row*row);
      float flow=.5+.5*cos(c.y*1.4+time*1.35);
      col+=fog*(1.-playable)*rim*flow*heat*.42*fire;
      #if FULL
       float trace=abs(fract(r*.105-time*.062)-.5);
       col+=fog*(1.-playable)*smoothstep(.42,.5,trace)*(.05+.17*rim)*mix(ice,fire,heat);
       col+=playable*.021*vec3(.25,.65,1.)*cos(p.y*2.1+p.x*.45+time*.45);
      #endif
     #endif
     // Reveal whole hexes from the Skiff. On victory the signal dies from
     // the Overmind outwards, leaving the Skiff suspended in the dark.
     float wave=openRadius-length(c-origin);
     float loss=length(c-vec2(0.,rows+1.))-fallRadius;
     col+=ice*(.23+.55*rim)*max(0.,1.-abs(wave))*fog;
     col+=mix(fire,ice,.22)*(.42+.55*rim)*max(0.,1.-abs(loss))*fog;
     col=mix(night,col,smoothstep(-.7,.35,min(wave,loss)));
     gl_FragColor=vec4(col,1.);
    }`}));
 floor.position.y=-.009;
 group.add(floor);

 // One baked mesh for the four dormant sockets, ribbed outboard engines
 // and distant towers. The signal channels change colour as spires fall.
 const pos=[],tint=[],signal=[];
 function tri(a,b,c,rgb,lamp){
  pos.push(...a,...b,...c);
  for(let j=0;j<3;j++){tint.push(...rgb);signal.push(lamp)}
 }
 const plate=[.095,.15,.225],ink=[.038,.061,.12],steel=[.14,.22,.31];
 function drum(x,z,y,h,r,top,col=plate,lamp=0,n=6,cut=0){
  const at=(i,R,Y)=>[x+R*Math.cos(i*2*Math.PI/n),Y,z+R*Math.sin(i*2*Math.PI/n)];
  for(let i=0;i<n;i++){
   if(cut&&i%cut===0)continue;
   const a=at(i,r,y),b=at(i+1,r,y),c=at(i+1,top,y+h),d=at(i,top,y+h);
   const k=.31+.53*Math.max(0,Math.sin((i+.5)*2*Math.PI/n-.82));
   const face=col.map(v=>v*k);
   tri(a,b,c,face,lamp);tri(c,d,a,face,lamp);
   if(!cut)tri([x,y+h,z],d,c,col,lamp);
  }
 }
 function drumStack(x,z,s,h){
  drum(x,z,0,h,s,s*.92,ink);
  drum(x,z,h*.17,.04,s*1.013,s*1.013,steel,.62);
  drum(x,z,h*.72,.10,s*.98,s*.98,plate);
  drum(x,z,h*.86,.035,s*.98,s*.98,steel,.46);
  drum(x,z,h,.11,s*.94,s*.84,plate);
  drum(x,z,h+.11,.04,s*.76,s*.74,ink);
  if(lite)drum(x,z,h+.15,.03,s*.27,s*.27,steel,.82);
  else{
   drum(x,z,h+.15,.048,s*.62,s*.62,steel,.48,24,3);
   drum(x,z,h+.15,.12,s*.45,s*.4,plate);
   drum(x,z,h+.27,.02,s*.30,s*.29,ink);
   drum(x,z,h+.29,.02,s*.17,s*.17,steel,.91);
   for(let i=0;i<6;i++){
    const a=i*Math.PI/3,b=x+Math.cos(a)*s*.91,c=z+Math.sin(a)*s*.91;
    drum(b,c,0,h*1.03,s*.105,s*.075,plate);
    if(full)drum(b,c,h*.32,h*.31,s*.11,s*.10,ink,.29);
   }
  }
 }
 for(const sign of [-1,1]){
  for(const z of [0,1-rows]){
   const x=sign*6.08;
   drum(x,z,0,.095,.64,.55,plate);
   drum(x,z,.095,.026,.5,.5,ink,.66,24,3);
   drum(x,z,.096,.04,.43,.38,ink);
   drum(x,z,.136,.01,.27,.26,plate);
  }
  for(let i=0;i<6;i++){
   const x=sign*(8.55+(i%3)*.39),z=2.8-i*2.45;
   drumStack(x,z,1.19,1.3+(i*7%5)*.68);
   if(!lite)drumStack(x+sign*1.65,z-.72,1.08,2.5+(i*3%4)*.95);
  }
  for(let i=0;i<4;i++)drumStack(sign*(3.5+i*1.9),-rows-7.8,.96,1.4+i*.7);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('tint',new T.Float32BufferAttribute(tint,3));
 geo.setAttribute('signal',new T.Float32BufferAttribute(signal,1));
 const machines=new T.Mesh(geo,new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,
  vertexShader:`
   attribute vec3 tint;
   attribute float signal;
   uniform float heat,time,openRadius,fallRadius,rows;
   varying vec3 v;
   void main(){
    vec3 p=position;
    float depth=length(vec2(p.x,p.z+3.));
    float fade=1.-smoothstep(10.,19.,depth);
    float engaged=smoothstep(4.,10.,openRadius)*(1.-smoothstep(0.,10.,fallRadius));
    float beat=.77+.23*cos(time*(1.3+heat)+p.z+p.x*.2);
    vec3 voltage=mix(vec3(.17,.62,.96),vec3(1.,.09,.19),heat);
    vec3 mist=vec3(.045,.08,.14)+heat*vec3(.05,-.025,-.012);
    v=mix(vec3(.018,.036,.080),tint+mist*.52+signal*voltage*beat*(.78+heat*.98),fade*engaged);
    p.y*=engaged;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:'varying vec3 v;void main(){gl_FragColor=vec4(v,1.);}'
 }));
 group.add(machines);
 if(full){
  // Static positions, generated without advancing the mission's dice.
  const dust=[];
  for(let i=1;i<=620;i++){
   const x=Math.sin(i*52.6)*12,z=Math.cos(i*17.35)*11-3;
   if(Math.abs(x)>6.7||z>1||z<-10)dust.push(x,(i*1.93)%4,z);
  }
  const motes=new T.BufferGeometry();
  motes.setAttribute('position',new T.Float32BufferAttribute(dust,3));
  const stars=new T.Points(motes,new T.PointsMaterial({size:1.35,sizeAttenuation:false,color:0x81bbff,
   depthWrite:false,transparent:true,opacity:.45,blending:T.AdditiveBlending}));
  group.add(stars);
 }
 let last=0;
 return {group,
  reset(x,y){u.origin.value.set(x,y);u.openRadius.value=30;u.fallRadius.value=-2;last=0},
  update(t,hp,opening,collapse,still){
   const dt=last?Math.min(.12,t-last):0;
   const heat=Math.min(1,(5-hp)*.25);
   u.heat.value+=(!last||still?1:1-Math.exp(-3*dt))*(heat-u.heat.value);
   u.time.value=still?0:t;
   u.openRadius.value=opening>=1?300:opening*16;
   u.fallRadius.value=collapse>=1?300:collapse*18-2;
   last=t;
  }
 };
};
})(window);
