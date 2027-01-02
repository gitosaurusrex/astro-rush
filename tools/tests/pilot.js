// The pilot in the Skiff's cockpit (v0.55.0): on every graphics profile the figure is there, sits inside the canopy, shows
// through the glass and is a single mesh; the Skiff keeps its size; ?debug&skiff opens on the close-up and Reset view
// returns to a playable turn. Usage: node pilot.js [full standard lite]; SHOT=<prefix> saves each profile's close-up.
const {open}=require('./lib');const SHOT=process.env.SHOT,want=process.argv.slice(2);let bad=0;
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
async function run(mode){const {browser,page,errors}=await open({q:'?debug&skiff&'+mode}),out=[];
 try{await page.waitForFunction(()=>__astroRush.freeLook().on,null,{timeout:45000});
  const r=await page.evaluate(()=>{const g=buildShip(),box=o=>{let b=null;o.updateMatrixWorld(true);o.traverse(m=>{if(!m.isMesh||m.material.blending===THREE.AdditiveBlending)return;const q=new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrixWorld);b=b?b.union(q):q});return b};
   const {pilot,canopy}=g.userData,p=pilot&&box(pilot),c=canopy&&box(canopy),size=box(g).getSize(new THREE.Vector3()).toArray().map(v=>+v.toFixed(3));
   /* every corner of the figure above the sill is under the glass ellipsoid */
   let out=0;if(p){const a=pilot.geometry.attributes.position,q=canopy.position,R=canopy.geometry.parameters.radius,k=canopy.scale;for(let i=0;i<a.count;i++){if(a.getY(i)<.1325)continue;const d=((a.getX(i)-q.x)/(R*k.x))**2+((a.getY(i)-q.y)/(R*k.y))**2+((a.getZ(i)-q.z)/(R*k.z))**2;if(d>1)out++}}
   return{mode:__astroRush.graphicsMode,pilot:!!p,out,see:canopy&&canopy.material.transparent&&canopy.material.opacity<.6,one:pilot&&pilot.isMesh&&!pilot.children.length&&!pilot.castShadow,size,phase:__astroRush.S.phase}});
  out.push([r.mode===mode&&r.pilot,mode+': the Skiff has a pilot'],[r.out===0,mode+': nothing pokes through the canopy ('+r.out+' points outside)'],[r.see,mode+': the canopy is see-through'],[r.one,mode+': the cockpit is one mesh with no shadow pass'],
   [r.size[0]<1&&r.size[1]<.33&&r.size[2]<.92,mode+': the Skiff keeps its size ('+r.size.join(' x ')+')']);
  if(SHOT){await page.waitForTimeout(1500);await page.screenshot({path:SHOT+mode+'.png'})}
  await page.evaluate(()=>document.getElementById('zF').click());await page.waitForFunction(()=>!__astroRush.freeLook().on,null,{timeout:20000});
  out.push([await page.evaluate(()=>__astroRush.S.phase==='move'&&__astroRush.options().length>1),mode+': Reset view returns to a playable turn'],[!errors.length,mode+': no page errors '+errors.join(' / ')])}
 catch(e){out.push([false,mode+': '+e.message])}
 await browser.close();out.forEach(o=>ok(...o))}
(async()=>{await Promise.all((want.length?want:['full','standard','lite']).map(run));process.exit(bad?1:0)})();
