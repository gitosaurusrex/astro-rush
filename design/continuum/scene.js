// Offline shot for the Level 1 coda. Units are local to this miniature set.
const T=THREE, lowPower=false, G=(key,fn)=>fn(), setShadow=g=>g;
const mat=(key,color,opts)=>new T.MeshStandardMaterial({color,...opts});
const metal=(k,c,m)=>mat(k,c,{metalness:m});
const glow=(k,c)=>new T.MeshBasicMaterial({color:c});
function mesh(geo,m,x,y,z,parent){
  const o=new T.Mesh(geo,m); o.position.set(x,y,z); parent.add(o); return o;
}
function fittings(g,k,build){
  build((geo,c,x,y,z,a=0,b=0)=>mesh(geo,mat('',c),x,y,z,g).rotation.set(a,b,0));
}
const scene=new T.Scene(), cam=new T.PerspectiveCamera(47,16/9,.025,850);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(1280,720);
const v=(x,y,z)=>new T.Vector3(x,y,z);
let seed=77;
const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const sat=x=>Math.min(1,Math.max(0,x));
const smooth=x=>sat(x)**2*(3-2*sat(x));
function texture(w,h,draw){
  const a=document.createElement('canvas');a.width=w;a.height=h;
  draw(a.getContext('2d'));
  const t=new T.CanvasTexture(a); t.colorSpace=T.SRGBColorSpace;
  return t;
}
function gradient(g,stops){for(const [at,c] of stops)g.addColorStop(+at,c);return g}
function aura(c,x,y,r,color){
  c.fillStyle=gradient(c.createRadialGradient(x,y,0,x,y,r),[[0,color],[1,'transparent']]);
  c.fillRect(x-r,y-r,r*2,r*2);
}
const sky=texture(3000,2400,c=>{
  c.fillStyle=gradient(c.createLinearGradient(0,0,0,2400),[
    [0,'#030211'],[.27,'#100326'],[.414,'#51115e'],[.487,'#f13489'],[.5,'#ff7d70'],
    [.526,'#8b1c64'],[.59,'#260a45'],[.78,'#09041e'],[1,'#020114']]);
  c.fillRect(0,0,3000,2400);
  c.globalCompositeOperation='lighter';
  for(let i=0;i<1250;i++){
    let x=rand()*3000,y=rand()*2100-200+190*Math.sin(x/480);
    aura(c,x,y,25+rand()*220,rand()<.5?'#1d06351b':'#34071a16');
  }
  for(let i=0;i<10600;i++){
    let x=rand()*3000,y=rand()*2400,s=.5+rand()**5*3;
    c.globalAlpha=rand()*.86; c.fillStyle='#ffddff';c.fillRect(x,y,s,s);
    if(s>3.2)aura(c,x,y,12,'#8faeffaa');
  }
  c.globalAlpha=1;aura(c,1960,1130,860,'#ed431055');
  aura(c,1960,1130,396,'#ff930671');c.globalCompositeOperation='source-over';
  c.save();c.beginPath();c.arc(1960,1130,246,0,Math.PI*2);c.clip();
  c.fillStyle=gradient(c.createLinearGradient(0,884,0,1376),[[0,'#fff3a5'],[.3,'#ffad41'],[.6,'#ff4e49'],[1,'#ff109e']]);
  c.fillRect(1700,880,520,157);
  for(let i=0;i<10;i++)c.fillRect(1700,1040+34*i,520,31-i*2.7);
  c.restore();
});
sky.repeat.set(1,.703125);
scene.background=sky;
const dot=texture(128,128,c=>{
  c.fillStyle=gradient(c.createRadialGradient(64,64,0,64,64,64),[[0,'white'],[.09,'#ffffffee'],[.25,'#ffffff77'],[.55,'#ffffff1d'],[1,'#ffffff00']]); c.fillRect(0,0,128,128);
});
function halo(g,k,col,x,y,z,size,opacity){
  const s=new T.Sprite(new T.SpriteMaterial({map:dot,color:col,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  s.position.set(x,y,z);s.scale.setScalar(size);g.add(s);return s;
}
const deck=texture(512,2048,c=>{
  c.fillStyle='#100820';c.fillRect(0,0,512,2048);
  c.strokeStyle='#fd54c3';c.lineWidth=1.8;c.shadowBlur=10;c.shadowColor='#ff25b0';
  for(let i=0;i<=9;i++)for(let j=-1;j<=32;j++){
    c.beginPath();let x=i*57,y=j*66+(i%2)*33;
    for(let a=0;a<6;a++)c.lineTo(x+38*Math.cos(a*Math.PI/3),y+38*Math.sin(a*Math.PI/3));
    c.closePath();c.fillStyle=['#190930','#280d44','#241039','#351248'][Math.floor(rand()*4)];c.fill();c.stroke();
  }
  c.shadowBlur=0;
  c.globalCompositeOperation='lighter';
  for(let x=0;x<512;x+=90){c.save();c.scale(1,3.4);aura(c,x,8,124,'#e419403d');c.restore()}
  c.fillStyle='#ffe3ff';c.fillRect(0,0,4,2048);c.fillRect(508,0,4,2048);
});
deck.anisotropy=4;
const structure=new T.BoxGeometry(), crystal=new T.OctahedronGeometry(1);
const boards=[],parts=new Map();
const limit={value:0};
let other=false;
function materialize(m){
  // A moving boundary exposes nearby histories first. Screen-space sky
  // behind each fragment avoids hard popping as the veil retreats.
  m.onBeforeCompile=shader=>{
    shader.uniforms.limit=limit;
    shader.uniforms.sky={value:sky};
    shader.uniforms.shift=skyShift;
    shader.fragmentShader='uniform float limit;uniform sampler2D sky;uniform float shift;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
      #include <fog_fragment>
      vec2 uv=gl_FragCoord.xy/vec2(1280.,720.);
      vec3 hazeColor=texture2D(sky,vec2(uv.x,uv.y*.59+shift)).rgb;
      float opacity=1.-smoothstep(limit,limit+24.+.32*limit,1./gl_FragCoord.w);
      gl_FragColor.rgb=mix(linearToOutputTexel(vec4(hazeColor,1.)).rgb,gl_FragColor.rgb,opacity);
      if(gl_FragColor.a<.999)gl_FragColor.a*=opacity;
    `);
  };
  return m;
}
const skyShift={value:0};
function part(geo,material,x,y,z,w,h,d,angle=0){
  const key=material.uuid+other;
  if(!parts.has(key))parts.set(key,{geo,material:other?materialize(material.clone()):material,matrices:[]});
  parts.get(key).matrices.push(new T.Matrix4().compose(v(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,angle,0)),v(w,h,d)));
}
const basic=color=>new T.MeshBasicMaterial({color});
const hull=new T.MeshLambertMaterial({color:0x321841}),edge=basic(0xff39af),beam=basic(0xff424c);
const slab=new T.MeshBasicMaterial({map:deck});
const jewel=new T.MeshPhongMaterial({color:0xff235b,flatShading:true,emissive:0x95052a,shininess:25});
const plane=new T.PlaneGeometry(11,44).rotateX(-Math.PI/2);
const haze=new T.MeshBasicMaterial({map:dot,color:0xff1639,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
const cloud=new T.PlaneGeometry(1,1);
for(let row=-8;row<=1;row++)for(let i=-15;i<=15;i++){
  const x=i*22,z=row*54,home=!row&&!i;
  if(Math.abs(i)>4-row*1.4)continue;
  other=!home; boards.push({x,z,home});
  part(plane,slab,x,0,z+22,1,1,1);
  const block=(m,a,b,c,w,h,d)=>part(structure,m,x+a,b,z+c,w,h,d);
  block(hull,0,-.58,22,11,1.1,44);block(edge,0,-.37,22,11.04,.097,44.04);
  block(hull,0,-1.49,22,8,.9,39);
  for(const a of [-4.3,-2.15,0,2.15,4.3]){
    const h=home?.42:2.3- Math.abs(a)*.24;
    block(hull,a,h/2,0,2,h,1.45);
    block(home?edge:beam,a,h*.74,.74,1.7,.08,.08);
    if(home){
      block(hull,a,.5,.12,1.65,.14,1.68);
      block(hull,a,.64,.06,1.13,.25,1.26);
      block(beam,a,.75,.06,1.07,.015,1.16);
    } else {
      part(crystal,jewel,x+a,h+1,z,.54,1.55,.54,.45);
      part(cloud,haze,x+a,h+1,z+.4,4,5,1);
      block(beam,a,h+1,.52,.05,1.9,.06);
    }
  }
  for(const b of [16,33]){
    for(const s of [-1,1]){
      block(hull,s*3.4,.65,b,4.3,1.3,.86);
      block(edge,s*3.4,1.29,b,4.3,.045,.89);
      block(beam,s*3.4,.61,b+.44,4.3,.07,.04);
      block(hull,s*1.62,1,b,.86,2,1);
      block(edge,s*1.62,2,b,.89,.07,1.04);
    }
  }
}
for(const {geo,material,matrices} of parts.values()){
  const obj=new T.InstancedMesh(geo,material,matrices.length);
  matrices.forEach((m,i)=>obj.setMatrixAt(i,m));scene.add(obj);
}
const skyLight=new T.HemisphereLight(0xfceaff,0xcd27d3,1.85);scene.add(skyLight);
for(const [x,y,z,color,power] of [[-3,5,4,0x99ebff,2.5],[5,3,-5,0xff9369,4]]){
  let l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l);
}
scene.fog=new T.FogExp2(0xaf2975,.0045);
const ship=buildShip();scene.add(ship);
for(const x of [-.07,.07])halo(ship,'',0xff6445,x,.07,.436,.63,.81);
const debris=[];
const burst=halo(scene,'',0xff5826,0,1.1,1,12,.9);
for(let i=0;i<175;i++){
  const m=mesh(crystal,basic([0xff4455,0xff9a41,0xffda9f,0xaa2154][i%4]),0,0,0,scene);
  const d=rand()**3*.075+.007;
  m.scale.set(d,d*1.9,d);
  debris.push({m,a:(i%5-2)*2.15,b:rand()*2,u:rand()*1.6-.8,w:rand()*2,k:rand()*1.7});
}
// Other histories share the delta silhouette, each on its own approach.
const fleet=boards.filter(o=>!o.home);
const dots=new T.InstancedMesh(cloud,new T.MeshBasicMaterial({color:0x39eeff,map:dot,blending:T.AdditiveBlending,transparent:true,depthWrite:false}),fleet.length);
const wings=new T.InstancedMesh(ship.children[0].geometry,basic(0xfffaff),fleet.length);
const trails=new T.InstancedMesh(structure,basic(0x72f9ff),fleet.length);
for(const o of [dots,wings,trails]){materialize(o.material);scene.add(o)}
const q=new T.Quaternion();
function frame(t){
  // A slow orbit, then a continuous crane out of the familiar level.
  const u=Math.max(0,t-2),d=1.48+.18*t+.102*u*u+.016*u**3;
  const angle=.72-.78*smooth(t/6)+.21*smooth((t-6)/11);
  const pitch=.21+.15*smooth(t/7)-.125*smooth((t-7)/10);
  const z=6.1-.54*t, target=v(0,1.1+1.8*smooth((t-5)/9),z+8*smooth((t-5)/10));
  ship.position.set(0,1.01+.04*Math.sin(t*2)+1.9*smooth((t-5)/8),z);
  ship.rotation.set(.05+.11*smooth((t-4)/5),-.04,-.14*Math.cos(t*1.4));
  cam.position.copy(target).add(v(Math.sin(angle)*d,Math.tan(pitch)*d,Math.cos(angle)*d));
  cam.lookAt(target);cam.updateMatrixWorld();

  sky.repeat.y=.59;
  skyShift.value=sky.offset.y=.205-.50*pitch;
  limit.value=-30+80*smooth((t-5.1)/4.7)+65*smooth((t-8)/4.2)+470*smooth((t-10.4)/6.6);
  burst.material.opacity=.95*Math.exp(-t*.91);
  for(const {m,a,b,u,w,k} of debris){
    m.position.set(a+u*t,b+w*t-.19*t*t,k*t);
    m.rotation.set(t*k+k,t+b,t*w);m.visible=m.position.y>0&&t<8;
  }
  const tags=[];
  fleet.forEach(({x,z},i)=>{
    const pos=v(x,1.6,z+27+7*Math.sin(x*41+z*7)-t*.91);
    const matrix=new T.Matrix4();
    wings.setMatrixAt(i,matrix.compose(pos,q,v(1.22,1.22,1.22)));
    dots.setMatrixAt(i,matrix.compose(pos,q,v(3.3,2.5,1)));
    trails.setMatrixAt(i,matrix.compose(pos.clone().add(v(0,0,1.6)),q,v(.125,.095,3.2)));
    const p=pos.clone().project(cam);
    if(p.z<1&&p.z>0&&Math.abs(p.x)<.94&&Math.abs(p.y)<.85)
      tags.push([i,(p.x+1)*640,(1-p.y)*360,pos.distanceTo(cam.position)]);
  });
  for(const o of [dots,wings,trails])o.instanceMatrix.needsUpdate=true;
  renderer.render(scene,cam);
  return [renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1],tags];
}
