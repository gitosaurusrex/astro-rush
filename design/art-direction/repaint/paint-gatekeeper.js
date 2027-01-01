// node paint-gatekeeper.js <folder>: paint the walking Gatekeeper onto the clean plates and write cover.png and banner.png there.
// Its shape is buildKeeper's own (index.html): hull, three blade legs, a crystal for each beam.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const OUT=process.argv[2];if(!OUT)throw new Error('name a folder for the pictures');
// the sparks where the beams land come from the spire's own pictures (v0.53.2)
const WAS=n=>execFileSync('git',['show',`5da9ddd:assets/${n}.png`],{cwd:__dirname,maxBuffer:1e8}).toString('base64'),PLATE=n=>fs.readFileSync(path.join(__dirname,n+'-plate.webp')).toString('base64');
const CFG={
 cover:{w:1200,h:1600,hit:[[20,975,70,130]],wall:[[[[184,540],[229,539],[229,553],[184,552]],[200,562]]],cx:812,gy:652,S:212,lw:2.5,"sky": [[[[965.5, 525.5], [1002.5, 525.5], [1002.5, 534.0], [982.5, 534.8], [966.5, 540.5]], [975.0, 520.0], [953.8, 541.2]]], "neon": [[[[967.0, 540.5], [982.5, 535.2], [1002.5, 534.2]], 1.1], [[[128.0, 530.4], [228.8, 538.4]], 3], [[[1102.0, 581.5], [1145.0, 579.2], [1187.5, 580.0]], 1.8]],
  beams:{SW:[9,557,5.4,3.6],S:[24,973,10,5],SE:[1189,583.5,5.2,3.6]},
  trails:[[[936,629],[905,612],[862,602],2.6],[[938,617],[905,606],[866,598],2],[[936,609.5],[905,602],[872,595],1.5]],
  fg:[[55,1310],[395,816],[500,850],[578,667],[640,647],[666,651],[636,820],[880,830],[903,784],[962,764],[986,772],[960,900],[1142,1215]]},
 banner:{w:1600,h:640,hit:[[252,565,95,150],[829,155.5,12,30]],wall:[[[[1523,192],[1534,194],[1556,200],[1556,207],[1523,206]],[1535,212]]],cx:1281,gy:228,S:130,lw:1.9,"sky": [[[[1056.4, 132.4], [1086.4, 132.4], [1086.4, 146.4], [1083.3, 144.5], [1056.4, 137.6]], [1090.9, 132.4], [1090.9, 146.4]], [[[1388.0, 155.5], [1405.0, 152.5], [1413.0, 152.5], [1413.0, 155.5], [1397.5, 156.5], [1388.0, 160.8]], [1412.5, 150.0], [1385.5, 158.8]]], "neon": [[[[954.5, 141.2], [980.9, 149.4]], 1.2], [[[981.2, 152.7], [995.5, 151.5], [1027.3, 153.9]], 1.1], [[[1056.4, 137.9], [1083.3, 144.8]], 0.9], [[[1388.0, 161.2], [1397.5, 157.0], [1413.0, 155.8]], 0.9], [[[1440.0, 165.8], [1460.0, 166.8], [1468.0, 165.5]], 1.1], [[[1521.8, 202.2], [1556.2, 203.0], [1600.0, 202.0]], 1.5]],
  beams:{SW:[829,155.5,4.4,3],S:[258,563,8.2,3.8],SE:[1600,213.5,4.4,2.8]},
  trails:[[[1354,216],[1338,207],[1312,203],2.2],[[1358,211],[1340,205],[1314,201],1.7],[[1358,207.5],[1340,203],[1318,199],1.2]],
  fg:[[742,560],[966,300],[1034,326],[1081,218],[1111,209],[1124,211],[1108,300],[1240,318],[1264,281],[1296,272],[1308,277],[1290,420],[1378,505]]}};
const page_=async(C,plate,old)=>{
 const K=3,img=new Image();img.src=plate;await img.decode();const was=new Image();was.src=old;await was.decode();
 const mk=()=>{const c=document.createElement('canvas');c.width=C.w*K;c.height=C.h*K;const x=c.getContext('2d');x.scale(K,K);x.lineJoin='round';x.lineCap='round';return[c,x]};
 const[out,o]=mk();o.drawImage(img,0,0,C.w,C.h);
 // mend the walls where an old beam crossed an edge: sky over it, then the neon edge itself
 for(const[q,a,b]of C.sky||[]){const px=([X,Y])=>{const d=o.getImageData(X*K,Y*K,1,1).data;return`rgb(${d[0]},${d[1]},${d[2]})`},g=o.createLinearGradient(0,a[1],0,b[1]);g.addColorStop(0,px(a));g.addColorStop(1,px(b));o.save();o.filter=`blur(${.5*K}px)`;o.fillStyle=g;o.beginPath();q.forEach((p,i)=>i?o.lineTo(...p):o.moveTo(...p));o.fill();o.restore()}
 for(const[q,a]of C.wall||[]){const d=o.getImageData(a[0]*K,a[1]*K,1,1).data;o.save();o.filter=`blur(${.8*K}px)`;o.fillStyle=`rgb(${d[0]},${d[1]},${d[2]})`;path(o,q);o.fill();o.restore()}
 for(const[q,w]of C.neon||[]){const go=(lw,c,bl,op)=>{o.save();o.globalCompositeOperation=op;if(bl)o.filter=`blur(${bl*K}px)`;o.strokeStyle=c;o.lineWidth=lw;o.beginPath();q.forEach((p,i)=>i?o.lineTo(...p):o.moveTo(...p));o.stroke();o.restore()};go(w*3,'rgba(200,0,60,.5)',w*1.6,'lighter');go(w,'#e0195c',.4,'source-over');go(w*.4,'#ff8ab4',.4,'source-over')}
 const s=C.S/212,yaw=C.yaw??.15,cam=1.25,D=6.5;
 const rot=([x,y,z])=>[x*Math.cos(yaw)-z*Math.sin(yaw),y,z*Math.cos(yaw)+x*Math.sin(yaw)];
 const pr=(p,m=1)=>{const[x,y,z]=rot(p),f=D/(D-z);return[C.cx+C.S*x*f,C.gy-C.S*((y*m-cam)*f+cam),z]};
 const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),norm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const HULL=[0,.94,0],LEGS=[[-.58,.29,'SW'],[.58,.29,'SE'],[0,-.65,null]];
 const pieces=[];   // {faces:[pts],z}
 const prism=(r0,r1,y0,y1,name)=>{const ring=(r,y)=>[...Array(6)].map((_,i)=>{const a=Math.PI/3*i;return[Math.cos(a)*r,y,Math.sin(a)*r]}),A=ring(r0,y0),B=ring(r1,y1),f=[];
  for(let i=0;i<6;i++){const j=(i+1)%6;f.push({p:[B[i],B[j],A[j],A[i]],k:'side'})}f.push({p:B,k:'top'},{p:[...A].reverse(),k:'under'});pieces.push({f,name,z:0})};
 const blade=(a,b,w0,w1,d0,d1,outv,name)=>{const y=norm(add(b,a,-1)),x=norm(cross([0,1,0],outv)),z=cross(x,y),e=(c,w,d)=>[add(c,x,w),add(c,z,d),add(c,x,-w),add(c,z,-d)],A=e(a,w0,d0),B=e(b,w1,d1),f=[];
  for(let i=0;i<4;i++){const j=(i+1)%4;f.push({p:[A[i],A[j],B[j],B[i]],k:'blade'})}f.push({p:A,k:'cap'},{p:[...B].reverse(),k:'cap'});pieces.push({f,name,z:(a[2]+b[2])/2})};
 const at=(o,k,y)=>[HULL[0]+o[0]*k,y,HULL[2]+o[2]*k];
 const legs=LEGS.map(([x,z,g])=>{const r=Math.hypot(x,z),ov=[x/r,0,z/r];return{x,z,g,r,ov}});
 const leg=l=>{blade(at(l.ov,l.r*.46,1),at(l.ov,l.r*.86,1.46),.09,.2,.06,.11,l.ov,'thigh');blade(at(l.ov,l.r*.94,1.4),at(l.ov,l.r,0),.22,.02,.14,.02,l.ov,'shin')};
 leg(legs[2]);const backN=pieces.length;
 for(const l of legs.slice(0,2)){blade(at(l.ov,l.r*.46,1),at(l.ov,l.r*.86,1.46),.09,.2,.06,.11,l.ov,'thigh')}
 prism(.12,.42,.94-.355,.94-.015,'keel');prism(.42,.22,.94+.015,.94+.215,'top');
 for(const l of legs.slice(0,2))blade(at(l.ov,l.r*.94,1.4),at(l.ov,l.r,0),.22,.02,.14,.02,l.ov,'shin');
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const area=q=>{let a=0;for(let i=0;i<q.length;i++){const[b,c]=q[i],[d,e]=q[(i+1)%q.length];a+=b*e-d*c}return a};
 function path(x,q){x.beginPath();q.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath()}
 const centre=q=>q.reduce((a,p)=>[a[0]+p[0]/q.length,a[1]+p[1]/q.length],[0,0]);
 // one pass over the body: faces, falling light, outlines
 const body=(x,ex,m)=>{pieces.forEach((P,pi)=>{const back=pi<backN,all=P.f.map(f=>({...f,q:f.p.map(p=>pr(p,m))}));
   const ctr=centre(all.flatMap(f=>f.q));
   // a face shows when it turns toward the eye: compare its normal with the line of sight
   const pc=P.f.flatMap(f=>f.p),c3=[0,1,2].map(i=>pc.reduce((a,p)=>a+p[i],0)/pc.length);
   const vis=all.filter(f=>{const p=f.p;let n=cross(add(p[1],p[0],-1),add(p[2],p[0],-1));const fc=[0,1,2].map(i=>p.reduce((a,v)=>a+v[i],0)/p.length);if(n.reduce((a,v,i)=>a+v*(fc[i]-c3[i]),0)<0)n=n.map(v=>-v);
     f.n=rot(norm(n));const e=rot(fc),eye=[0,m<0?-cam:cam,D];return f.n.reduce((a,v,i)=>a+v*(eye[i]-e[i]),0)>0});
   for(const f of vis){const q=f.q,ys=q.map(p=>p[1]),xs=q.map(p=>p[0]),y0=Math.min(...ys),y1=Math.max(...ys),side=f.n[0],g=x.createLinearGradient(0,y0,0,y1);
    if(f.k==='top'||f.k==='cap'){g.addColorStop(0,'#120c30');g.addColorStop(1,'#070a20')}
    else{const lit=Math.min(1,Math.abs(side)*1.25),c=(a,b)=>`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*lit))})`;
     g.addColorStop(0,c([2,2,7],[6,8,26]));g.addColorStop(.55,c([1,1,4],[4,5,18]));g.addColorStop(1,c([1,2,6],[4,10,24]))}
    x.fillStyle=g;path(x,q);x.fill();
    x.save();path(x,q);x.clip();
    // light from the horizon behind: a violet lift along the outer side
    if(Math.abs(side)>.35&&f.k!=='top'){const h=x.createLinearGradient(side>0?Math.max(...xs):Math.min(...xs),0,side>0?Math.min(...xs):Math.max(...xs),0);h.addColorStop(0,'rgba(120,50,220,.13)');h.addColorStop(.7,'rgba(120,50,220,0)');x.fillStyle=h;x.fillRect(0,y0,C.w,y1-y0)}
    // falling light runs along the piece
    if(q.length===4&&f.k!=='cap'){const[a,b,c,d]=q,n=f.k==='blade'?3:4;x.globalCompositeOperation='lighter';
     for(let i=0;i<n;i++){const u=.14+.72*rnd(),t=rnd()*.7,L=.12+rnd()*.25,top=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],bot=[d[0]+(c[0]-d[0])*u,d[1]+(c[1]-d[1])*u],P0=[top[0]+(bot[0]-top[0])*t,top[1]+(bot[1]-top[1])*t],t1=Math.min(1,t+L),P1=[top[0]+(bot[0]-top[0])*t1,top[1]+(bot[1]-top[1])*t1];
      const lg=x.createLinearGradient(...P0,...P1);lg.addColorStop(0,'rgba(70,170,255,0)');lg.addColorStop(.6,'rgba(90,190,255,.45)');lg.addColorStop(.85,'rgba(215,245,255,.95)');lg.addColorStop(1,'rgba(90,190,255,0)');x.strokeStyle=lg;x.lineWidth=(i%2?1.1:2)*s;x.beginPath();x.moveTo(...P0);x.lineTo(...P1);x.stroke()}}
    x.restore()}
   // what is in front hides the outlines behind it
   ex.save();ex.globalCompositeOperation='destination-out';for(const f of vis){path(ex,f.q);ex.fill()}ex.restore();
   ex.lineWidth=C.lw*(back?.8:1);ex.strokeStyle=back?'#4cc4ea':'#86ecff';for(const f of vis){path(ex,f.q);ex.stroke()}})};
 const glowC=(x,X,Y,r,col,a=1,ry=r)=>{x.save();x.globalCompositeOperation='lighter';x.globalAlpha=a;x.translate(X,Y);x.scale(1,ry/r);const g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col);g.addColorStop(.35,col.replace(/[\d.]+\)$/,'.35)'));g.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));x.fillStyle=g;x.fillRect(-r,-r,2*r,2*r);x.restore()};
 const cut=x=>{x.save();x.globalCompositeOperation='destination-out';x.globalAlpha=1;x.fillStyle='#000';path(x,C.fg);x.fill();x.restore()};
 // the Skiff came out from between its legs: carry the trails in behind it and let them fade
 {const[c,x]=mk();for(const[a,b,d,w]of C.trails){const g=x.createLinearGradient(a[0],0,d[0],0);g.addColorStop(0,'rgba(255,222,165,1)');g.addColorStop(1,'rgba(255,190,110,0)');
   for(const[lw,al]of[[w*3,.16],[w*1.7,.3],[w,.95]]){x.globalAlpha=al;x.strokeStyle=g;x.lineWidth=lw;x.beginPath();x.moveTo(a[0]+2*s,a[1]+1*s);x.quadraticCurveTo(...b,...d);x.stroke()}}
  cut(x);o.drawImage(c,0,0,C.w,C.h)}
 // its reflection in the deck
 {const[a,x]=mk(),[b,ex]=mk();body(x,ex,-1);const[c,y]=mk();y.filter=`blur(${1.1*s*K}px)`;y.globalAlpha=.55;y.drawImage(a,0,0,C.w,C.h);y.globalAlpha=.5;y.globalCompositeOperation='lighter';y.drawImage(b,0,0,C.w,C.h);y.filter='none';
  for(const[g,h,r]of[['S',.84,.17],['SW',.92,.12],['SE',.92,.12]]){const l=legs.find(l=>l.g===g),p=pr(l?[l.x*1.17,h,l.z*1.17]:[0,h,.54],-1);glowC(y,p[0],p[1]-20*s,34*s,'rgba(255,20,50,1)',.8,70*s)}
  y.globalAlpha=1;y.globalCompositeOperation='destination-in';const g=y.createLinearGradient(0,C.gy-12*s,0,C.gy+150*s);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(.5,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');y.fillStyle=g;y.fillRect(0,0,C.w,C.h);
  cut(y);o.globalAlpha=.8;o.globalCompositeOperation='lighter';o.drawImage(c,0,0,C.w,C.h);o.globalAlpha=1;o.globalCompositeOperation='source-over'}
 const[fx,f]=mk();
 for(const l of legs){const ring=(r,a)=>{f.strokeStyle=`rgba(255,45,75,${a})`;f.lineWidth=2.4*s;path(f,[...Array(6)].map((_,i)=>pr([l.x+Math.cos(i*Math.PI/3)*r,0,l.z+Math.sin(i*Math.PI/3)*r])));f.stroke()};const p=pr([l.x,0,l.z]);glowC(f,p[0],p[1],34*s,'rgba(255,20,60,1)',.75,11*s);ring(.095,.95)}
 // red light joins the pieces
 for(const l of legs){const k=pr(at(l.ov,l.r*.9,1.42)),h=pr(at(l.ov,l.r*.42,1));glowC(f,k[0],k[1],44*s,'rgba(255,24,64,1)',.85);glowC(f,h[0],h[1],26*s,'rgba(255,24,64,1)',.8)}
 {const u=pr([0,.5,0]);glowC(f,u[0],u[1],56*s,'rgba(255,20,70,1)',.55,40*s)}
 cut(f);o.drawImage(fx,0,0,C.w,C.h);
 const[bc,bx]=mk(),[ec,ex]=mk();body(bx,ex,1);
 // the hot seam round the hull
 {const q=[...Array(6)].map((_,i)=>pr([Math.cos(i*Math.PI/3)*.4,.94,Math.sin(i*Math.PI/3)*.4])).filter(p=>p[2]>-.05).sort((a,b)=>a[0]-b[0]);ex.save();ex.globalCompositeOperation='source-over';ex.strokeStyle='#ff2c55';ex.lineWidth=4.2*s;ex.beginPath();q.forEach((p,i)=>i?ex.lineTo(p[0],p[1]):ex.moveTo(p[0],p[1]));ex.stroke();ex.strokeStyle='#ffc2cc';ex.lineWidth=1.3*s;ex.stroke();ex.restore();
  // the front shins stand before it
  const last=pieces.slice(-2);for(const P of last){const sv=pieces.splice(0,pieces.length,P);const[a1,x1]=mk(),[a2,x2]=mk();body(x1,x2,1);ex.globalCompositeOperation='destination-out';ex.drawImage(a1,0,0,C.w,C.h);ex.globalCompositeOperation='source-over';ex.drawImage(a2,0,0,C.w,C.h);bx.drawImage(a1,0,0,C.w,C.h);pieces.splice(0,1,...sv)}}
 cut(bx);cut(ex);
 // the outline's glow falls behind the body, so its walls stay black
 o.globalCompositeOperation='lighter';o.filter=`blur(${8*s*K}px)`;o.globalAlpha=1;o.drawImage(ec,0,0,C.w,C.h);o.filter='none';o.globalCompositeOperation='source-over';o.drawImage(bc,0,0,C.w,C.h);
 o.globalCompositeOperation='lighter';o.filter=`blur(${1.8*s*K}px)`;o.globalAlpha=.6;o.drawImage(ec,0,0,C.w,C.h);o.filter='none';o.globalAlpha=1;o.globalCompositeOperation='source-over';o.drawImage(ec,0,0,C.w,C.h);
 // crystals, cut like the old ones
 const gem=(X,Y,w,h,skew)=>{glowC(o,X,Y,h*1.75,'rgba(255,16,50,1)',.75);const T=[X,Y-h],B=[X,Y+h],L=[X-w,Y],R=[X+w,Y],M=[X+skew*w,Y];
  const tri=(q,c)=>{o.fillStyle=c;path(o,q);o.fill();o.strokeStyle=c;o.lineWidth=.4;o.stroke()};
  tri([T,L,M],'#ff2f45');tri([T,M,R],'#e3112c');tri([B,L,M],'#d80c26');tri([B,M,R],'#a8061d');
  const m=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],q=[m(M,T,.5),m(M,R,.55),m(M,B,.5),m(M,L,.55)];
  o.globalCompositeOperation='lighter';o.fillStyle='rgba(255,70,80,.3)';path(o,q);o.fill();o.strokeStyle='rgba(255,170,170,.55)';o.lineWidth=.9*s;path(o,q);o.stroke();
  for(const e of[T,L,B,R]){o.beginPath();o.moveTo(...M);o.lineTo(...e);o.stroke()}
  o.globalCompositeOperation='source-over';o.strokeStyle='#ff5a66';o.lineWidth=1.3*s;path(o,[T,R,B,L]);o.stroke()};
 const guns={};{const S=C.S,hg=C.hg??.84,lg=C.lg??.95,side=[legs[0],legs[1]];
  for(const l of side){const p=pr([l.x*1.17,lg,l.z*1.17]);guns[l.g]=p;gem(p[0],p[1],(l.g==='SW'?.088:.1)*S,.2*S,l.g==='SW'?-.3:.3)}
  const p=pr([0,hg,.54]);guns.S=p;gem(p[0],p[1],.145*S,.235*S,-.12)}
 // the beams: straight from each crystal to where the old ones landed
 const beam=(a,b,w0,w1)=>{const[c,x]=mk(),d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/d,(b[0]-a[0])/d],band=(k,col)=>{x.fillStyle=col;path(x,[[a[0]+n[0]*w1*k,a[1]+n[1]*w1*k],[b[0]+n[0]*w0*k,b[1]+n[1]*w0*k],[b[0]-n[0]*w0*k,b[1]-n[1]*w0*k],[a[0]-n[0]*w1*k,a[1]-n[1]*w1*k]]);x.fill()};
  const lay=(k,col,bl,op)=>{x.clearRect(0,0,C.w,C.h);band(k,col);o.save();if(bl)o.filter=`blur(${bl*K}px)`;o.globalCompositeOperation=op;o.drawImage(c,0,0,C.w,C.h);o.restore()};
  lay(1.9,'rgba(255,0,45,.5)',w0*2.1,'lighter');lay(1.25,'rgba(255,10,50,.95)',w0*.55,'lighter');lay(.92,'#ff1238',.5,'source-over');lay(.55,'#ffb9c0',.9,'source-over');lay(.4,'#fff6f4',.6,'source-over')};
 for(const g of['SW','SE','S']){const[x,y,w0,w1]=C.beams[g];beam(guns[g],[x,y],w0,w1)}
 for(const g of['SW','SE','S']){const[x,y]=guns[g],r=(g==='S'?17:13)*s;glowC(o,x,y,r*1.5,'rgba(255,190,190,1)',1);o.save();o.globalCompositeOperation='lighter';for(const[a,L]of[[0,1],[Math.PI/2,1],[Math.PI/4,.6],[-Math.PI/4,.6]]){const gr=o.createLinearGradient(x-Math.cos(a)*r*L,y-Math.sin(a)*r*L,x+Math.cos(a)*r*L,y+Math.sin(a)*r*L);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'#fff');gr.addColorStop(1,'rgba(255,255,255,0)');o.strokeStyle=gr;o.lineWidth=1.5*s;o.beginPath();o.moveTo(x-Math.cos(a)*r*L,y-Math.sin(a)*r*L);o.lineTo(x+Math.cos(a)*r*L,y+Math.sin(a)*r*L);o.stroke()}o.restore()}
 // where a beam lands, the old picture's burst comes back over the new beam's end
 for(const[X,Y,r0,r1]of C.hit){const[c,x]=mk(),g=x.createRadialGradient(X,Y,r0,X,Y,r1);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(X-r1,Y-r1,2*r1,2*r1);x.globalCompositeOperation='source-in';x.drawImage(was,0,0,C.w,C.h);o.drawImage(c,0,0,C.w,C.h)}
 const fin=document.createElement('canvas');fin.width=C.w;fin.height=C.h;const z=fin.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(out,0,0,C.w,C.h);
 return{png:fin.toDataURL('image/png'),guns}};
(async()=>{const b=await chromium.launch(),p=await b.newPage();
 for(const n of['cover','banner']){const r=await p.evaluate(`(${page_})(${JSON.stringify(CFG[n])},"data:image/webp;base64,${PLATE(n)}","data:image/png;base64,${WAS(n)}")`);
  fs.writeFileSync(path.join(OUT,n+'.png'),Buffer.from(r.png.split(',')[1],'base64'))}
 await b.close()})();
