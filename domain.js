// The Overmind's domain: the floor, the machines and the clock they share. The
// set round it (the pit, the shattered mirror, the outlines) is overmind-arena.js.
// All coordinates below are relative to the centre of the first playable row.
// Nothing here owns an entity, a hit box or a die.
(function(root){
'use strict';
root.createOvermindDomain=function(T,mode,width,rows){
 const lite=mode==='lite',full=mode==='full';
 const group=new T.Group();
 group.name='Overmind domain';
 const u={time:{value:0},heat:{value:0},openRadius:{value:30},fallRadius:{value:-2},
  origin:{value:new T.Vector2()},halfWidth:{value:width/2},rows:{value:rows},
  // the shockwave: seconds since the last hit (-1 for none) and the spire it left
  flash:{value:-1},hit:{value:new T.Vector3(0,.9,-rows)},
  // the drawing buffer's size, for outlines that keep their width on screen,
  // and the floor hexes that are still standing
  res:{value:new T.Vector2(1,1)},cells:{value:null}};
 // The live hexes and the continuation share a single surface. Select the
 // nearer of two staggered columns using the game's 4:3 flat-topped hexes.
 const floor=new T.Mesh(new T.PlaneGeometry(34,34).rotateX(-Math.PI/2),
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
    uniform float flash;
    uniform vec3 hit;
    uniform sampler2D cells;
    uniform vec2 origin;
    float normHex(vec2 v){vec2 a=abs(v);return max(a.y,.75*a.x+.5*a.y);}
    vec2 centre(float x){float b=.5*mod(x,2.);return vec2(x,floor(p.y-b+.5)+b);}
    void main(){
     float x=floor(p.x+.5);
     vec2 c=centre(x),q=centre(x+(p.x>x?1.:-1.));
     if(normHex(p-q)<normHex(p-c))c=q;
     // Past the last standing hex there is only the drop.
     if(texture2D(cells,(vec2(c.x+16.,floor(c.y+.01)+8.)+.5)/32.).r<.5)discard;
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
     // The shockwave of a hit crosses the floor as a ring of whole hexes.
     float lit=flash-length(c-vec2(hit.x,-hit.z))/17.;
     if(flash>=0.&&lit>0.)col+=exp(-7.*lit)*smoothstep(0.,.04,lit)*fog*vec3(1.,.13,.2)*(.16+1.15*rim);
     // Reveal whole hexes from the Skiff. On victory the signal dies from
     // the Overmind outwards, leaving the Skiff suspended in the dark.
     float wave=openRadius-length(c-origin);
     float loss=length(c-vec2(0.,rows+1.))-fallRadius;
     if(openRadius<200.&&wave<-.25)discard;   // not there yet: the reveal's dark floor shows
     col+=ice*(.23+.55*rim)*max(0.,1.-abs(wave))*fog;
     col+=mix(fire,ice,.22)*(.42+.55*rim)*max(0.,1.-abs(loss))*fog;
     col=mix(night,col,smoothstep(-.7,.35,min(wave,loss)));
     gl_FragColor=vec4(col,1.);
    }`}));
 floor.position.y=-.009;
 group.add(floor);

 // The dark floor of the reveal: one still, polished surface under everything,
 // so the Overmind stands on something. It shows index.html's picture of what is
 // above it, broken up by the hexes' own small tilts, by grain and by a blur
 // that runs towards the viewer. As the solid floor opens, its hexes give way:
 // to solid ones on the platform, and to the pit everywhere else.
 const seen={image:{value:null},place:{value:new T.Matrix4()},room:{value:0}};
 const still=new T.Mesh(new T.PlaneGeometry(110,110).rotateX(-Math.PI/2),
  new T.ShaderMaterial({uniforms:{...u,...seen},defines:{TAPS:lite?3:full?9:5},
   extensions:{derivatives:true,shaderTextureLOD:true},vertexShader:`
    varying vec3 w;
    varying vec2 p;
    void main(){
     p=vec2(position.x,-position.z);
     vec4 q=modelMatrix*vec4(position,1.);
     w=q.xyz;
     gl_Position=projectionMatrix*viewMatrix*q;
    }`,
   fragmentShader:`
    varying vec3 w;
    varying vec2 p;
    uniform sampler2D image,cells;
    uniform mat4 place;
    uniform vec2 origin;
    uniform float openRadius,room;
    float normHex(vec2 v){vec2 a=abs(v);return max(a.y,.75*a.x+.5*a.y);}
    vec2 centre(float x){float b=.5*mod(x,2.);return vec2(x,floor(p.y-b+.5)+b);}
    float hash(vec2 v){vec3 q=fract(vec3(v.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float noise(vec2 v){
     vec2 i=floor(v),f=fract(v);f*=f*(3.-2.*f);
     return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
    }
    void main(){
     float x=floor(p.x+.5);
     vec2 c=centre(x),q=centre(x+(p.x>x?1.:-1.));
     if(normHex(p-q)<normHex(p-c))c=q;
     vec2 at=(vec2(c.x+16.,floor(c.y+.01)+8.)+.5)/32.;
     bool stands=max(abs(at.x-.5),abs(at.y-.5))<.5&&texture2D(cells,at).r>.5;
     float wave=openRadius*(stands?1.:1.6)-length(c-origin);
     if(openRadius>0.&&wave>0.)discard;
     float d=.5-normHex(p-c);
     float px=max(length(dFdx(p)),length(dFdy(p)));
     float near=1.-smoothstep(.02,.16,px);
     vec3 e=cameraPosition-w;
     float reach=length(e),slope=abs(e.y)/reach;
     vec2 to=normalize(e.xz+1e-4);
     // the surface: each hex set a touch askew, then unevenness, then grain
     vec2 bump=(vec2(hash(c+3.7),hash(c+9.1))-.5)*.12
      +(vec2(noise(p*1.7),noise(p*1.7+17.))-.5)*.05
      +(vec2(noise(p*29.),noise(p*29.+41.))-.5)*.05*near;
     vec2 across=vec2(-to.y,to.x);
     float rough=.5+noise(p*.9+5.);
     vec3 sum=vec3(0.);float total=0.;
     for(int i=0;i<TAPS;i++){
      float k=2.*(float(i)+hash(gl_FragCoord.xy+float(i)*7.))/float(TAPS)-1.;
      vec2 s=w.xz+bump+(to*k*(.16+.03*min(reach,12.))+across*(hash(gl_FragCoord.yx+float(i)*3.)-.5)*.13)*rough;
      vec4 v=place*vec4(s.x,0.,s.y,1.);
      vec2 st=v.xy/v.w*.5+.5,edge=min(st,1.-st);
      float g=(1.-k*k*.7);
      sum+=g*smoothstep(-.01,.03,min(edge.x,edge.y))*texture2DLodEXT(image,st,1.1+rough).rgb;
      total+=g;
     }
     vec3 night=vec3(.0118,.0235,.0627);
     vec3 lit=max(vec3(0.),sum/total-night*(1.-room)*.6);
     lit=pow(lit,vec3(.8));
     float sheen=mix(.42,.8,pow(1.-slope,3.));
     float seam=smoothstep(.004,.02+px*.7,d);
     lit*=sheen*mix(.45,1.,seam)*(1.+near*.55*(noise(p*47.)+noise(p*19.)-1.));
     float far=1.-smoothstep(15.,34.,length(p-vec2(0.,4.)));
     vec3 col=night+lit*far;
     // the same pale flash as the solid floor's as the opening reaches a hex
     float rim=1.-smoothstep(.004,.02+px,d);
     col+=step(.001,openRadius)*vec3(.31,.65,.88)*(.12+.5*rim)*max(0.,1.-abs(wave))*(1.-smoothstep(6.,17.,length(p-vec2(0.,3.))));
     gl_FragColor=vec4(col,1.);
    }`}));
 still.position.y=-.015;
 still.visible=false;
 still.frustumCulled=false;still.raycast=()=>{};
 group.add(still);

 // One baked mesh for the four dormant sockets and the ribbed outboard
 // engines. The signal channels turn from pale blue to red and brighten as
 // spires fall. A hit's shockwave crosses them too.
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
 const stacks=[];
 function drumStack(x,z,s,h){
  stacks.push([x,z,s,h]);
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
  // The engines that are left stand on columns of their own, outboard of the
  // back row. The crescent and the abyss take the rest of the old ring.
  drumStack(sign*6.75,2.8,1.19,1.3);
  if(!lite)drumStack(sign*8.4,2.08,1.08,2.5);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('tint',new T.Float32BufferAttribute(tint,3));
 geo.setAttribute('signal',new T.Float32BufferAttribute(signal,1));
 const machines=new T.Mesh(geo,new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,
  vertexShader:root.OvermindArena.DAMAGE_GLSL+`
   attribute vec3 tint;
   attribute float signal;
   uniform float heat,time,openRadius,fallRadius,rows,flash;
   uniform vec3 hit;
   varying vec3 v;
   void main(){
    vec3 p=position;
    float depth=length(vec2(p.x,p.z+3.));
    float fade=1.-smoothstep(10.,19.,depth);
    float engaged=smoothstep(4.,10.,openRadius)*(1.-smoothstep(0.,10.,fallRadius));
    float beat=.77+.23*cos(time*(1.3+heat)+p.z+p.x*.2);
    float t=flash-length(p-hit)/17.;
    float flare=flash<0.||t<0.?0.:(.8*exp(-8.*t)+.42*exp(-2.7*t))*smoothstep(0.,.04,t);
    vec3 voltage=damageColor(heat)*(.8+.5*heat)+flare*vec3(1.5,.75,.8);
    vec3 mist=vec3(.045,.08,.14)+heat*vec3(.05,-.025,-.012);
    v=mix(vec3(.018,.036,.080),tint+mist*.52+signal*voltage*beat*(.78+heat*.98),fade*engaged);
    p.y*=engaged;
    p.y-=.1*(1.-smoothstep(3.,5.,openRadius));   // under the reveal's floor until they rise
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:'varying vec3 v;void main(){gl_FragColor=vec4(v,1.);}'
 }));
 group.add(machines);
 const set=root.OvermindArena.create(T,mode,u,rows,stacks);
 u.cells.value=set.mask;
 group.add(set.group);
 let stars=null;
 if(full){
  // Static positions, generated without advancing the mission's dice.
  const dust=[];
  for(let i=1;i<=620;i++){
   const x=Math.sin(i*52.6)*12,z=Math.cos(i*17.35)*11-3;
   if(Math.abs(x)>6.7||z>1||z<-10)dust.push(x,(i*1.93)%4,z);
  }
  const motes=new T.BufferGeometry();
  motes.setAttribute('position',new T.Float32BufferAttribute(dust,3));
  stars=new T.Points(motes,new T.PointsMaterial({size:1.35,sizeAttenuation:false,color:0x81bbff,
   depthWrite:false,transparent:true,opacity:.45,blending:T.AdditiveBlending}));
  group.add(stars);
 }
 let last=0,struck=null;
 return {group,set,floor,still,
  // the reveal's floor: the picture it reflects, and the matrix that places it
  reflect(texture,matrix){seen.image.value=texture;seen.place.value.copy(matrix)},
  heat:()=>u.heat.value,flash:()=>u.flash.value,hit:u.hit.value,
  // outlines for something outside this group, given in this group's space
  outline:(lines,gain,near,far,keep)=>root.OvermindArena.glowLines(T,u,lines,gain,near,far,keep),
  // a spire fell at this point: one shockwave leaves it
  strike(x,y,z,t){u.hit.value.set(x,y,z);struck=t},
  view(w,h){u.res.value.set(w,h)},
  reset(x,y){u.origin.value.set(x,y);u.openRadius.value=30;u.fallRadius.value=-2;u.flash.value=-1;last=0;struck=null},
  // room: the light on the walls, 0 to 1. Until it comes up, and until the floor
  // starts to open, those parts aren't drawn at all.
  // reveal: the arrival is running, on its dark floor.
  update(t,hp,opening,collapse,calm,room=1,reveal=false){
   still.visible=reveal;seen.room.value=room;
   for(const o of [floor,machines,...set.ground])o.visible=opening>0;
   set.wall.visible=room>0;
   if(stars){stars.visible=room>0;stars.material.opacity=.45*room}
   const dt=last?Math.min(.12,t-last):0;
   const heat=Math.min(1,(5-hp)*.25);
   u.heat.value+=(!last||calm?1:1-Math.exp(-3*dt))*(heat-u.heat.value);
   u.time.value=calm?0:t;
   if(calm||t-struck>3)struck=null;
   u.flash.value=struck===null?-1:t-struck;
   u.openRadius.value=opening>=1?300:opening*16;
   u.fallRadius.value=collapse>=1?300:collapse*18-2;
   last=t;
  }
 };
};
})(window);

// Before the blackout the keep is absent from all render passes. A single
// translucent volume and a camera-facing glint take its place, even when
// Free Look flies behind the last row or through the gas.
(function(root){
'use strict';
root.createApproachMist=function(T,mode){
 const lite=mode==='lite',size=lite?256:512;
 // Bake seamless fractal noise once. Use a private sequence so exploring
 // the clouds never advances the mission dice. Mipmaps keep thin wisps
 // stable when looking down the length of the board.
 let seed=7123;
 const field=new Float32Array(size*size);
 const smooth=t=>t*t*(3-2*t);
 for(let n=4,weight=.54;n<size;n*=2,weight*=.59){
  const lattice=new Float32Array(n*n);
  for(let i=0;i<lattice.length;i++){
   seed=Math.imul(seed,1664525)+1013904223|0;
   lattice[i]=(seed>>>0)/4294967296-.5
  }
  for(let j=0;j<size;j++){
   const y=j*n/size,b=smooth(y%1),row=Math.floor(y)*n,next=(row+n)%(n*n);
   for(let i=0;i<size;i++){
    const x=i*n/size,a=smooth(x%1),u=Math.floor(x),v=(u+1)%n;
    field[j*size+i]+=weight*((1-b)*((1-a)*lattice[row+u]+a*lattice[row+v])+b*((1-a)*lattice[next+u]+a*lattice[next+v]))
   }
  }
 }
 const pixels=Uint8Array.from(field,x=>Math.max(0,Math.min(255,128+300*x)));
 const noise=new T.DataTexture(pixels,size,size,T.RedFormat);
 noise.wrapS=noise.wrapT=T.RepeatWrapping;
 noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter;
 noise.generateMipmaps=true;noise.needsUpdate=true;
 const group=new T.Group(),clock={value:0},inside={value:false};
 group.name='Approach nebula';
 const half=new T.Vector3(9,3.5,8);
 const gas=new T.Mesh(new T.BoxGeometry(half.x*2,half.y*2,half.z*2),
  new T.ShaderMaterial({
   defines:{LAYERS:lite?3:mode==='full'?7:5},
   uniforms:{mist:{value:noise},clock,inside,halfSize:{value:half}},
   transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`
    varying vec3 local,ray;
    void main(){
     vec4 world=modelMatrix*vec4(position,1.);
     local=position;
     ray=isOrthographic? -vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):world.xyz-cameraPosition;
     gl_Position=projectionMatrix*viewMatrix*world;
    }`,
   fragmentShader:`
    uniform float clock;
    uniform bool inside;
    uniform vec3 halfSize;
    uniform sampler2D mist;
    varying vec3 local,ray;
    void main(){
     if(gl_FrontFacing==inside)discard;
     // Clip the ray to the gas, then take samples from front to back.
     vec3 dir=normalize(ray);
     vec3 p0=inside?local-ray:local;
     vec3 travel=(halfSize-sign(dir)*p0)/max(abs(dir),vec3(.00001));
     float stepSize=min(travel.x,min(travel.y,travel.z))/float(LAYERS);
     vec3 sum=vec3(0.);
     float light=1.;
     for(int i=0;i<LAYERS;i++){
      vec3 p=p0+(float(i)+.5)*stepSize*dir;
      vec3 q=p/halfSize;
      float edge=(1.-smoothstep(.52,1.,abs(q.x)))*(1.-smoothstep(.62,1.,abs(q.z)));
      float height=p.y+2.1;
      vec2 uv=vec2(p.x+.43*p.z,2.1*height+.69*p.z-.22*p.x);
      float bank=texture2D(mist,uv*.071+vec2(.004*clock,.039*p.z)).r;
      vec2 fold=vec2(p.z-.41*p.x,1.6*height-.51*p.x+.22*p.z);
      float curl=texture2D(mist,fold*.165+vec2(-.008,.001)*clock+bank*.32).r;
      float f=bank*.63+curl*.37;
      #if LAYERS > 3
       f+=.23*(texture2D(mist,uv*.36+vec2(.011*clock,.13)+curl*.32).r-.5);
      #endif
      float billow=height-3.1*(f-.5);
      float body=1.-smoothstep(.05,4.45,billow);
      float weight=edge*body*(.14+smoothstep(.24,.79,f)*.67);
      float opacity=1.-exp(-weight*stepSize);
      float wisps=smoothstep(.37,.81,f);
      vec3 cold=mix(vec3(.063,.05,.155),vec3(.32,.46,.73),wisps);
      vec3 violet=mix(vec3(.083,.032,.16),vec3(.56,.28,.68),wisps);
      vec3 tint=mix(cold,violet,smoothstep(.28,.86,curl-.031*p.x));
      tint*=.43+.7*smoothstep(-1.2,2.5,height);
      vec3 d=p-vec3(0.,.72,-1.);
      float ember=exp(-dot(d*d,vec3(.14,.62,.077)));
      tint+=ember*vec3(.8,.026,.035)*(.24+wisps);
      sum+=light*opacity*tint;
      light*=1.-opacity;
     }
     gl_FragColor=vec4(sum/max(.0001,1.-light),1.-light);
    }`
  }));
 gas.material.forceSinglePass=true;
 gas.renderOrder=-.5;
 group.add(gas);
 // A bright, narrow slit with a white core. The glint stays fixed in
 // space while the layers cross it. It has no interaction or hit box.
 const eye=new T.Mesh(new T.PlaneGeometry(5.6,2.6),new T.ShaderMaterial({
  uniforms:{clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 v;
   void main(){
    v=uv*2.-1.;
    vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
    p.xy+=position.xy;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`varying vec2 v;uniform float clock;
   void main(){
    vec2 p=abs(v);
    float k=.9+.1*sin(clock*1.38);
    float line=exp(-p.y*80.-p.x*3.8);
    float halo=exp(-dot(p*p,vec2(8.,6.)));
    float point=1.-smoothstep(.63,1.,p.x*9.+p.y*12.);
    vec3 c=vec3(1.,.025,.074)*(.65*halo+2.6*line);
    c+=vec3(1.,.83,.74)*(point+.65*exp(-p.x*28.-p.y*24.));
    gl_FragColor=vec4(c*k,1.);
   }`
 }));
 eye.position.set(0,.72,-1);
 eye.renderOrder=1;
 group.add(eye);
 const relative=new T.Vector3();
 return {group,time:()=>clock.value,update(t,cam,still){
  clock.value=still?0:t;
  const v=relative.copy(cam.position).sub(group.position);
  inside.value=cam.isPerspectiveCamera&&Math.abs(v.x)<half.x&&Math.abs(v.y)<half.y&&Math.abs(v.z)<half.z;
  gas.material.depthTest=!inside.value
 }};
};
})(window);

// The four pulse wedges at the arena's corners. Their hulls stay black and their seams glow with the
// Overmind's outlines (outline: domain.art.outline).
// Each lamp on the lit layer faces the camera, including in Free Look.
window.createPulseArray=function(T,rows,LV,outline){
 const group=new T.Group(),wedges=[],lights=[];let pos,colors;
 const height=a=>(a+.45)*LV;
 function face(a,b,c,hex){
  const color=new T.Color(hex);
  for(const p of [a,b,c]){pos.push(...p);colors.push(color.r,color.g,color.b)}
 }
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d'),glow=ctx.createRadialGradient(64,64,0,64,64,64);
 for(const [k,c] of [[0,'#fff'],[.14,'#fffacb'],[.22,'#ff4949'],[.4,'#ff142093'],[1,'#ff001000']])glow.addColorStop(k,c);
 ctx.fillStyle=glow;ctx.fillRect(0,0,128,128);
 ctx.fillStyle='#fffada';ctx.fillRect(19,63,90,2);
 const mat=new T.SpriteMaterial({map:new T.CanvasTexture(canvas),depthWrite:false,blending:T.AdditiveBlending});
 const geo=arr=>new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(arr,3));
 const bodyMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 // Each wedge is its own group, hinged on its inner edge, so the four can rise out of the abyss one after another.
 for(const side of [-1,1])for(const back of [0,1-rows]){
  pos=[];colors=[];
  const x=side*6.08,z=back,lo=[x,.14,z],hi=[x,height(3)+.08,z],
   p=[x+side*.91,.63,z+.34],q=[p[0],p[1],z-.34];
  face(lo,hi,p,0x242134);face(lo,hi,q,0x141222);
  face(lo,p,q,0x070614);face(hi,p,q,0x423649);
  for(let a=0;a<4;a++){
   const y=height(a),top=[x,y+.09,z],bottom=[x,y-.09,z];
   for(let i=0;i<6;i++){
    const rim=j=>[x+.09*Math.cos(j*Math.PI/3),y,z+.09*Math.sin(j*Math.PI/3)];
    face(top,rim(i),rim(i+1),0xb3394c);face(bottom,rim(i),rim(i+1),0x520c22)
   }
  }
  const g=new T.Group(),seams=outline([[lo,hi],[lo,p],[lo,q],[hi,p],[hi,q],[p,q]],.8);
  g.userData={hinge:x,gain:seams.material.uniforms.gain};
  g.add(new T.Mesh(geo(pos).setAttribute('color',new T.Float32BufferAttribute(colors,3)),bodyMat),seams);
  group.add(g);wedges.push(g);
  const lamp=new T.Sprite(mat);lamp.position.set(side*6.04,0,z+.09);
  group.add(lamp);lights.push(lamp)
 }
 const progress={value:0};
 const wave=new T.Mesh(new T.PlaneGeometry(12.16,rows+1).rotateX(-Math.PI/2),
  new T.ShaderMaterial({uniforms:{progress},transparent:true,depthWrite:false,side:T.DoubleSide,
   blending:T.AdditiveBlending,vertexShader:`
    varying vec2 v;
    void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`
    varying vec2 v;
    uniform float progress;
    void main(){
     float d=abs(2.*v.x-1.)+progress-1.;
     float core=1.-smoothstep(.0,.024,abs(d));
     float tail=(1.-smoothstep(.0,.36,abs(d)))*smoothstep(-.06,.02,d);
     gl_FragColor=vec4(1.,.1+.66*core,.18+.46*core,(core+.48*tail)*(1.-smoothstep(.93,1.,progress)));
    }`}));
 wave.position.z=(1-rows)/2;group.add(wave);
 const RISE=6,smooth=k=>k*k*(3-2*k);
 let lit=0,last=0;
 // up: 0 below the floor, out of sight, to 1 standing. The wedges stay for the rest of the fight and light up only while
 // an altitude is locked (alt), so a turn without a pulse shows them dark. k is the pulse's sweep.
 return {group,get lit(){return lit},update(t,alt,k,up,reduced){
  const dt=Math.min(.05,Math.max(0,t-last));last=t;
  group.visible=up>0;
  if(!group.visible){lit=0;return}
  const shade=smooth(Math.min(1,up*2.5));bodyMat.color.setScalar(shade);
  wedges.forEach((g,i)=>{
   const own=reduced?up:Math.min(1,Math.max(0,up*1.36-i*.12)),rise=smooth(Math.min(1,own/.8)),open=smooth(Math.max(0,own-.6)/.4);
   g.position.y=-RISE*(1-rise);g.scale.x=.12+.88*open;g.position.x=g.userData.hinge*(1-g.scale.x);
   g.userData.gain.value=.8*shade*(1+.5*lit);g.visible=own>0
  });
  const on=alt!=null&&up>=1?1:0;
  // a new lock lights the lamps at its altitude; a change while they burn slides them there
  if(alt!=null)for(const lamp of lights)lamp.position.y+=(height(alt)-lamp.position.y)*(lit&&!reduced?Math.min(1,dt*10):1);
  lit=reduced?on:Math.min(1,Math.max(0,lit+(on?dt/.35:-dt/.25)));
  const size=(1.04+(reduced?0:.12*Math.sin(t*5)+.42*Math.sin(k*Math.PI)))*smooth(lit);
  for(const lamp of lights){lamp.visible=lit>0;lamp.scale.setScalar(Math.max(.001,size))}
  wave.visible=k>0&&!reduced;if(alt!=null)wave.position.y=height(alt);progress.value=k
 }}
};
