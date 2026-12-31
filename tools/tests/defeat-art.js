// Bake transparent defeat portraits from the game models once, off the player's GPU.
// Run from the repo root with the same Playwright setup as cover.js. Name pieces to bake only those: node defeat-art.js keeper
const {open,ROOT}=require('./lib'),path=require('path'),fs=require('fs');
const assert=require('node:assert/strict');
(async()=>{
 const {browser,page,errors}=await open({q:'?debug&full'});
 try{
  const art=await page.evaluate(()=>{
   const T=THREE,r=new T.WebGLRenderer({alpha:true,antialias:true}),out={};
   r.setSize(1536,1024);
   const sc=new T.Scene(),cam=new T.OrthographicCamera(-1.5,1.5,1,-1,.01,100);
   sc.add(new T.AmbientLight(0xc6c2ff,.45));
   sc.add(new T.HemisphereLight(0xffeaff,0x653368,1.1));
   for(const [hex,n,x,y,z] of [[0xffe5cf,2.8,-4,5,4],[0xff144a,6,0,2,-3],[0x66ddff,3,4,3,1]]){
    const light=new T.DirectionalLight(hex,n);light.position.set(x,y,z);sc.add(light)
   }
   for(const type of ['keeper','turret','flak','fighter','ship']){
    const obj=({keeper:buildKeeper,fighter:buildDart,ship:buildShip,flak:buildFlak,turret:buildTurret})[type](),u=obj.userData;
    if(u.pips)u.pips.visible=false;
    if(u.shaft)u.shaft.visible=false;
    if(type==='ship'){
     u.eng.forEach(e=>e.visible=false);
     obj.rotation.set(-.58,2.72,.38,'YXZ')
    }else obj.rotation.y=({fighter:-.55,turret:-.2,flak:-.35,keeper:-.3})[type]||0;
    sc.add(obj);obj.updateMatrixWorld(true);
    cam.position.set(.56,type==='ship'?.63:type==='keeper'?.22:.43,1).normalize().multiplyScalar(10);
    cam.lookAt(0,0,0);cam.updateMatrixWorld(true);
    const bounds=new T.Box3(),point=new T.Vector3();
    obj.traverseVisible(m=>{
     if(!m.isMesh||m.material.blending===T.AdditiveBlending)return;
     const p=m.geometry.attributes.position;
     for(let i=0;i<p.count;i++)bounds.expandByPoint(point.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).applyMatrix4(cam.matrixWorldInverse))
    });
    const c=bounds.getCenter(point),size=bounds.getSize(new T.Vector3());
    const h=Math.max(size.y/2,size.x/3)*1.09;
    Object.assign(cam,{left:c.x-1.5*h,right:c.x+1.5*h,top:c.y+h,bottom:c.y-h});cam.updateProjectionMatrix();
    r.render(sc,cam);
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=512;
    canvas.getContext('2d').drawImage(r.domElement,0,0,768,512);
    out[type]=canvas.toDataURL('image/webp',.94);sc.remove(obj)
   }
   r.dispose();return out
  });
  assert.deepEqual(errors,[]);
  for(const [type,data] of Object.entries(art)){
   if(process.argv.length>2&&!process.argv.includes(type))continue;
   assert(data.startsWith('data:image/webp;'));
   fs.writeFileSync(path.join(ROOT,'assets','defeat-'+type+'.webp'),Buffer.from(data.split(',')[1],'base64'))
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
