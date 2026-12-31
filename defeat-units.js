/* The enemies on the DEFEAT banner, drawn in the family of the Overmind's fortress (svg.dward in index.html): a flat front
   view in glowing outline over black, seams and falling streaks of light, red crystals and slow red light. The numbers
   follow the models (buildKeeper, buildTurret, buildFlak, buildDart, buildShip), so change both together.

   Every drawing stands in the fortress's box, 400 x 260, from about y 28 to y 252, so its foot shows a little below the word
   (the Dart, seen at an angle, runs a little past the sides).
   The word covers everything under y 195; keep what identifies a piece above that.

   The classes carry the build-up, shared with the fortress: wbody rises, lit flashes in tier order (t0 to t2) and holds,
   halo and eye open last, shaft strobes slowly. Nothing else may loop (tools/tests/banners.js checks it). */
const DefeatUnits=(()=>{
 const RED='#ff2e4d';
 const pts=a=>a.map(p=>p.join(',')).join(' '),mir=a=>a.map(([x,y])=>[400-x,y]);
 const both=fn=>fn(a=>a,0)+fn(mir,1);
 const line=(c,w=3.4)=>`stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
 /* an outlined black shape with its flash of light */
 const shape=(a,c,o={})=>`<polygon points="${pts(a)}" fill="${o.fill||'url(#uvoid)'}" ${line(c,o.w)}/>`+(o.lit===false?'':`<polygon class="lit" points="${pts(a)}" fill="${c}"/>`);
 const seam=(d,c,o=.55)=>`<path d="${d}" stroke="${c}" stroke-width="1.2" opacity="${o}" fill="none"/>`;
 /* streaks of light: x, y, length, and w for a white one */
 const streaks=(c,a)=>a.map(([x,y,h,w])=>`<rect x="${x}" y="${y}" width="${w?1.4:2}" height="${h}" fill="${w?'#fff':c}" opacity=".62"/>`).join('');
 const gem=(x,y,w,h,cls='gem')=>`<path class="${cls}" d="M${x} ${y-h} L${x+w} ${y} L${x} ${y+h} L${x-w} ${y} Z" fill="${RED}"/>`+
  (cls==='gem'?`<path d="M${x} ${y-h} L${x+w} ${y} L${x} ${y+h*.18} Z" fill="#fff" opacity=".28"/>`:'');
 const halo=(x,y,r)=>`<circle class="halo" cx="${x}" cy="${y}" r="${r}" fill="url(#ueye)"/>`;
 const shaft=(d,delay,fill='url(#ushaft)')=>`<path class="shaft" d="${d}" fill="${fill}" style="animation-delay:1.2s,${delay}s"/>`;
 const tier=(n,s)=>`<g class="tier t${n}">${s}</g>`;

 /* the Gatekeeper: a hull slung between three blade legs, a crystal for each beam. The third leg stands behind the hull */
 function keeper(){const C='#3ad8ff',thigh=[[160,96],[150,122],[70,66],[92,34]],shin=[[46,58],[72,28],[100,52],[42,252],[34,252]];
  return tier(0,shape([[180,48],[200,28],[220,48],[204,236],[196,236]],C,{w:2.6})+seam('M200 28 V236',C)+streaks(C,[[191,60,18],[208,54,22,1]]))+
   shaft('M200 128 L250 252 H150 Z',.4,'url(#ubeam)')+both((m,i)=>shaft('M'+m([[66,122]])[0]+' L'+m([[128,252]])[0]+' L'+m([[56,252]])[0]+' Z',i?1.1:1.8,'url(#ubeam)'))+
   tier(1,both(m=>shape(m(thigh),C)+seam('M'+m([[81,50]])[0]+' L'+m([[155,109]])[0],C)))+
   tier(2,shape([[166,76],[234,76],[270,112],[130,112]],C)+seam('M178 76 L164 112 M222 76 L236 112',C)+
    shape([[130,118],[270,118],[222,178],[178,178]],C)+seam('M164 118 L188 178 M236 118 L212 178',C)+
    streaks(C,[[146,96,12],[250,92,16,1],[172,132,26,1],[226,128,34],[241,126,16,1],[158,124,14]]))+
   `<rect x="134" y="113" width="132" height="4.4" fill="${RED}" class="gem"/>`+
   tier(1,both((m,i)=>shape(m(shin),C)+seam('M'+m([[72,28]])[0]+' L'+m([[38,252]])[0],C)+streaks(C,i?[[312,64,40,1],[340,58,26],[346,150,44,1],[352,176,30]]:[[60,62,30],[84,58,44,1],[52,150,38],[58,120,26,1]])))+
   both(m=>{const[x,y]=m([[66,104]])[0];return halo(x,y,30)+gem(x,y,13,28)})+
   halo(200,122,52)+gem(200,122,21,40,'eye')}

 /* the ray turret: a studded hex base, a ring, the drum and its pale dome, turned about 50 degrees
    so its barrel swings out past you to the left */
 function turret(){const C='#4df0dc',P='#f0eaff';
  return tier(0,shape([[52,206],[348,206],[372,252],[28,252]],C)+seam('M126 206 L114 252 M274 206 L286 252',C)+
    streaks(C,[[70,214,24],[334,216,22,1]]))+
   tier(1,shape([[84,180],[316,180],[334,206],[66,206]],C)+seam('M144 180 L136 206 M256 180 L264 206',C)+
    [84,122,161,200,239,278,316].map(x=>`<circle cx="${x}" cy="193" r="3.4" fill="${C}"/>`).join('')+
    `<rect x="96" y="168" width="208" height="12" rx="6" fill="#0a2c33" ${line(C,2.6)}/>`+
    shape([[114,128],[286,128],[294,168],[106,168]],C)+seam('M146 128 L142 168 M254 128 L258 168',C)+streaks(C,[[124,136,24],[132,140,16,1],[272,134,26,1],[280,146,14]]))+
   tier(2,`<path d="M114 128 A86 90 0 0 1 286 128 Z" fill="url(#udome)" ${line(P)}/><path class="lit" d="M114 128 A86 90 0 0 1 286 128 Z" fill="${P}"/>`+
    `<path d="M170 43 Q176 30 200 30 Q224 30 230 43 Z" fill="url(#uvoid)" ${line(C,2.6)}/>`+
    seam('M128 128 Q134 70 184 43 M214 128 Q216 74 206 43 M268 128 Q262 72 222 44',P,.4)+
    `<path d="M242 66 A70 74 0 0 1 270 112" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".75"/><ellipse cx="238" cy="92" rx="13" ry="16" transform="rotate(-28 238 92)" fill="#1b5c66" ${line(C,1.8)}/>`)+
   tier(2,shape([[178,74],[186,106],[74,142],[62,108]],C)+seam('M180 82 L65 117',C)+streaks(C,[[118,106,14,1],[140,98,18]])+shape([[84,96],[97,136],[60,150],[44,110]],C,{w:3}))+
   `<ellipse cx="180" cy="90" rx="12" ry="21" transform="rotate(-18 180 90)" fill="url(#uvoid)" ${line(C,2.6)}/>`+
   halo(52,130,40)+`<ellipse cx="52" cy="130" rx="17" ry="22" transform="rotate(-18 52 130)" fill="#020205" ${line(C,3)}/>`+
   `<ellipse class="eye" cx="52" cy="130" rx="8.5" ry="12.5" transform="rotate(-18 52 130)" fill="${RED}"/>`}

 /* the ion tower: a tapering tower with its hazard band, a slab on top, and four barrels tipped up at you */
 function flak(){const C='#b98cff',H='#ff5fae',L=y=>134-(y-108)*30/144,R=y=>400-L(y),b0=126,b1=148;
  const bar=(x,y,w,h)=>`<rect x="${x-w/2}" y="${y}" width="${w}" height="${h}" fill="url(#uvoid)" ${line(C,2.6)}/><rect class="lit" x="${x-w/2}" y="${y}" width="${w}" height="${h}" fill="${C}"/>`;
  const mouth=(x,y,r)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.62}" fill="#020205" ${line(C,2.6)}/><ellipse class="gem" cx="${x}" cy="${y}" rx="${r*.58}" ry="${r*.34}" fill="${RED}"/>`;
  return[[174,.4],[226,1.1]].map(([x,d])=>shaft(`M${x-9} 42 V-26 H${x+9} V42 Z`,d)).join('')+
   tier(2,[174,226].map(x=>bar(x,40,17,44)).join('')+[174,226].map(x=>mouth(x,40,10)).join(''))+
   tier(1,[150,250].map(x=>bar(x,58,20,30)).join(''))+
   [[150,1.8],[250,-.3]].map(([x,d])=>shaft(`M${x-10} 58 V-4 H${x+10} V58 Z`,d)).join('')+[150,250].map(x=>mouth(x,58,12)).join('')+
   tier(1,shape([[146,74],[254,74],[266,92],[134,92]],C)+`<rect x="100" y="90" width="200" height="20" fill="url(#uvoid)" ${line(C)}/><rect class="lit" x="100" y="90" width="200" height="20" fill="${C}"/>`)+
   tier(0,shape([[134,112],[266,112],[R(252),252],[L(252),252]],C)+seam(`M166 112 L154 252 M234 112 L246 252`,C)+
    streaks(C,[[142,160,30],[148,176,18,1],[176,156,34,1],[214,162,28],[258,158,26,1],[264,170,20]]))+
   `<g class="gem"><polygon points="${pts([[L(b0),b0],[R(b0),b0],[R(b1),b1],[L(b1),b1]])}" fill="#2a0618"/><polygon points="${pts([[L(b0),b0],[R(b0),b0],[R(b1),b1],[L(b1),b1]])}" fill="url(#uhaz)" ${line(H,1.6)}/></g>`}

 /* the Dart, turned and seen as its old model render was: these are buildDart's outlines and edges projected from there
    (yaw -.55, camera 0.56, 0.43, 1), so its two long guns point down past you to the left, the bright tips leading */
 function fighter(){const C='#3df08a',part=(a,d,o)=>shape(a,C,o)+`<path d="${d}" stroke="${C}" stroke-width="1.8" stroke-linecap="round" opacity=".8" fill="none"/>`;
  const trail=(a,b,dx,dy,w)=>shaft(`M${a} L${b} L${b[0]+dx} ${b[1]-dy-6} L${a[0]+dx} ${a[1]-dy+6} Z`,w,'url(#utrail)');
  return trail([297,72],[297,109],96,12,.4)+trail([430,150],[430,187],84,24,1.1)+
   tier(0,part([[3,92],[281,57],[297,72],[297,109],[19,145],[3,130]],'M19 145 L19 107 M19 107 L297 72 M19 107 L3 92')+streaks(C,[[92,121,16,1],[116,122,18]])+part([[-30,108],[12,78],[20,77],[28,88],[31,105],[28,118],[20,120]],'M27 118 L-30 108',{fill:'url(#udart)'}))+
   tier(1,part([[145,169],[147,125],[162,80],[256,61],[349,81],[364,126],[362,170],[253,191]],'M160 118 L145 169 M253 137 L160 118 M253 137 L253 191 M253 137 L348 119 M348 119 L362 170 M348 119 L349 81 M162 80 L160 118')+streaks(C,[[177,146,24],[190,138,34,1],[304,140,26],[320,144,18,1]]))+
   tier(2,part([[180,117],[181,87],[196,63],[256,51],[314,64],[329,87],[328,117],[254,132]],'M195 87 L180 117 M254 99 L195 87 M254 99 L254 132 M254 99 L313 88 M313 88 L328 117 M313 88 L314 64 M196 63 L195 87',{w:2.6}))+
   halo(230,78,63)+`<circle class="eye" cx="230" cy="78" r="37" fill="${RED}"/><path d="M208 72 A24 24 0 0 1 228 55" stroke="#fff" stroke-width="3.4" stroke-linecap="round" fill="none" opacity=".7"/>`+
   tier(1,part([[170,202],[402,138],[430,150],[430,187],[198,252],[170,239]],'M198 215 L198 252 M198 215 L430 150 M198 215 L170 202')+streaks(C,[[262,194,18],[334,173,18,1],[380,162,20]])+part([[142,216],[184,187],[192,185],[200,196],[203,214],[200,227],[192,228]],'M200 227 L142 216',{fill:'url(#udart)'}))}

 /* no enemy to show (a force field, an empty tank): the VICTORY banner's Skiff, going down with its lights out */
 function ship(){const C='#b9b3d6',D='#8a3a52',P=(x,y)=>[+(200+x*256).toFixed(1),+(4+(.47-y)*256).toFixed(1)],w=[[0,.47],[.47,-.27],[.38,-.33],[-.38,-.33],[-.47,-.27]].map(p=>P(...p));
  const tipS=k=>[[k*.3,-.16],[k*.47,-.27],[k*.38,-.33],[k*.27,-.33]].map(p=>P(...p));
  return`<g transform="translate(-2 44) rotate(158 200 110)">`+
   [169.8,205.6].map(x=>`<rect x="${x}" y="193.4" width="24.6" height="25.6" fill="#07060f" ${line(C,2)}/>`).join('')+
   tier(0,shape(w,C))+seam('M148.8 84.6 V208.8 M251.2 84.6 V208.8 M115.5 137 V208.8 M284.5 137 V208.8',C,.45)+
   [-1,1].map(k=>`<polygon points="${pts(tipS(k))}" fill="${D}" ${line(C,1.7)}/><rect x="${k<0?148.6:245.8}" y="149.9" width="5.6" height="61.4" fill="${D}"/>`).join('')+
   `<rect x="180.8" y="46.2" width="38.4" height="166.4" rx="19.2" fill="url(#uvoid)" ${line(C,2.9)}/>`+
   `<ellipse cx="200" cy="98.7" rx="14.1" ry="33.3" fill="#0b1826" ${line(C,1.4)}/></g>`}

 const DEFS=`<defs><linearGradient id="uvoid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14122a"/><stop offset="1" stop-color="#05040c"/></linearGradient>
<linearGradient id="ushaft" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd0da"/><stop offset=".2" stop-color="#ff5a7a" stop-opacity=".95"/><stop offset=".6" stop-color="${RED}" stop-opacity=".5"/><stop offset="1" stop-color="${RED}" stop-opacity="0"/></linearGradient>
<linearGradient id="ubeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a7a" stop-opacity=".9"/><stop offset=".5" stop-color="${RED}" stop-opacity=".45"/><stop offset="1" stop-color="${RED}" stop-opacity=".08"/></linearGradient>
<linearGradient id="udome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f86c4"/><stop offset="1" stop-color="#1c1838"/></linearGradient>
<linearGradient id="udart" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#1f9a58"/><stop offset="1" stop-color="#5dffa4"/></linearGradient>
<linearGradient id="utrail"><stop offset="0" stop-color="#ffd0da"/><stop offset=".2" stop-color="#ff5a7a" stop-opacity=".95"/><stop offset=".6" stop-color="${RED}" stop-opacity=".5"/><stop offset="1" stop-color="${RED}" stop-opacity="0"/></linearGradient>
<radialGradient id="ueye"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#ff5a6e"/><stop offset="1" stop-color="${RED}" stop-opacity="0"/></radialGradient>
<pattern id="uhaz" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="skewX(-35)"><rect width="11" height="22" fill="#ff5fae"/></pattern></defs>`;
 const DRAW={keeper,turret,flak,fighter,ship};
 return{units:Object.keys(DRAW),svg:u=>DEFS+`<g class="wbody">${DRAW[u]()}</g>`}
})();
if(typeof module==='object')module.exports=DefeatUnits;
