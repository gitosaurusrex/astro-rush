// Load after Three.js r158. Width 2, front +Z, spin the returned group about Y.
function makePerkBadge(id) {
  const T = THREE;
  const colors = {overcharge:0xffa000, lock:0xff1940, deflector:0x00ebbf,
                  coldburn:0x00caff, ghost:0xe521ff};
  if (!Object.hasOwn(colors,id)) throw new RangeError('Unknown perk '+id);
  const root = new T.Group(), front = new T.Group();
  root.name = 'perk-'+id;
  const metal = (color,metalness,roughness,light=0) =>
    new T.MeshStandardMaterial({color,metalness,roughness,emissive:color,emissiveIntensity:light});
  const chrome = metal(0xd1def4,.72,.21);
  const steel = metal(0x485672,.65,.32);
  const dial = metal(0x101930,.28,.44,.28);
  const enamel = metal(colors[id],.38,.22,.35);
  const glow = new T.MeshBasicMaterial({color:colors[id],toneMapped:false});
  const white = new T.MeshBasicMaterial({color:0xf1ffff,toneMapped:false});
  const polygon = pts => new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));
  function solid(parent,path,z,depth,bevel,mat) {
    const shape = Array.isArray(path) ? polygon(path) : path;
    const mesh = new T.Mesh(new T.ExtrudeGeometry(shape,{
      depth,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,
      bevelSegments:2,curveSegments:24
    }),mat);
    mesh.position.z=z;
    parent.add(mesh);
    return mesh;
  }
  const mark = (p,z=.147,d=.05,b=.014,m=enamel)=>solid(front,p,z,d,b,m);
  const hex = r => polygon(Array.from({length:6},(_,i)=>
    [r*Math.cos(i*Math.PI/3),r*Math.sin(i*Math.PI/3)]));
  function bezel(outer,inner,z,d,b,m) {
    const s=hex(outer);
    s.holes.push(hex(inner));
    mark(s,z,d,b,m);
  }
  // Recessed equatorial light strip between two machined shells.
  solid(root,hex(.978),-.028,.056,0,glow);
  mark(hex(.977),.038,.057,.019,steel);
  mark(hex(.923),.109,.019,.006,dial);
  bezel(.964,.87,.09,.055,.027,chrome);
  bezel(.854,.823,.145,.015,.003,glow);
  bezel(.817,.802,.13,.01,.004,steel);

  // Triangular planes meeting at a raised apex give the gems a true ridge.
  function facets(points,apex,z) {
    const vertices=[];
    points.forEach(([x,y],i)=>vertices.push(x,y,z,...points[(i+1)%points.length],z,...apex));
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.computeVertexNormals();
    front.add(new T.Mesh(geo,enamel));
  }
  if (id==='overcharge') {
    for(let i=0;i<4;i++) {
      const s=new T.Shape();
      s.absarc(0,0,.526,.1,Math.PI/2-.1,false);
      s.absarc(0,0,.417,Math.PI/2-.1,.1,true);
      mark(s).rotation.z=Math.PI/4+i*Math.PI/2;
    }
    mark([[.48,.555],[-.33,.005],[-.06,.005],[-.48,-.555],
          [.345,.075],[.08,.075]],.219,.055,.021);
  } else if (id==='lock') {
    for(let i=0;i<4;i++)
      mark([[.21,.51],[.51,.51],[.51,.21],[.405,.21],[.405,.405],[.21,.405]],
           .154,.066,.022).rotation.z=i*Math.PI/2;
    const gem=[[0,.265],[-.265,0],[0,-.265],[.265,0]];
    mark(gem,.15,.045,.012);
    facets(gem,[0,0,.32],.207);
  } else if (id==='deflector') {
    // Slight optical lift. Both ends of the ray stand proud of the impact.
    const shield=[[0,.568],[-.47,.387],[-.41,-.12],[-.27,-.355],
                  [0,-.573],[.27,-.355],[.41,-.12],[.47,.387]].map(([x,y])=>[x,y+.035]);
    mark(shield,.15,.048,.018);
    facets(shield,[0,.035,.29],.216);
    function ray(p) {
      const mesh=mark(p,0,.009,0,white);
      const pos=mesh.geometry.attributes.position;
      for(let i=0;i<pos.count;i++)
        pos.setZ(i,pos.getZ(i)+.301+.125*Math.abs(pos.getX(i)));
      mesh.geometry.computeVertexNormals();
    }
    ray([[-.53,-.405],[-.425,-.505],[.01,.04]]);
    ray([[0,.035],[.438,.309],[.418,.231],[.603,.424],[.346,.364],[.415,.351]]);
    mark(Array.from({length:16},(_,i)=>{
      const r=i%2?.026:i%4?.09:.141;
      return [r*Math.cos(i*Math.PI/8),.035+r*Math.sin(i*Math.PI/8)];
    }),.307,.012,0,white);
  } else if (id==='coldburn') {
    const flame=[[0,.07],[-.145,-.07],[-.239,-.338],[-.128,-.245],
      [-.157,-.49],[-.054,-.368],[-.079,-.625],[.129,-.398],
      [.184,-.261],[.209,-.342],[.175,-.098]];
    mark(flame,.147,.035,.009);
    mark(flame.map(([x,y])=>[x*.55,y*.72]),.195,.012,0,white);
    for(const y of [0,.283])
      mark([[0,.295],[-.397,.04],[-.438,-.14],[0,.097],[.438,-.14],[.397,.04]],
           .214,.045,.017).position.y=y;
  } else {
    const s=new T.Shape();
    s.moveTo(-.535,-.34);
    s.lineTo(-.535,.05);
    s.bezierCurveTo(-.535,.49,-.075,.638,.229,.358);
    for(const p of [[.02,.358],[.02,.303],[.32,.303],[.32,.215],[.146,.215],
      [.146,.14],[.412,.14],[.412,.04],[.22,.04],[.22,-.04],[.32,-.04],
      [.32,-.139],[.119,-.139],[.119,-.22],[.247,-.22],[.247,-.327]]) s.lineTo(...p);
    for(let i=0;i<3;i++) {
      const x=.247-i*.261;
      s.bezierCurveTo(x-.07,-.59,x-.17,-.182,x-.261,-.34);
    }
    for(const x of [-.329,-.087]) {
      const hole=new T.Path();
      hole.absellipse(x,.071,.062,.127,0,Math.PI*2);
      s.holes.push(hole);
    }
    mark(s,.152,.085,.014);
    for(const [x,y,w] of [[.31,.389,.142],[.408,.24,.159],[.51,.075,.11],
      [.401,-.114,.167],[.34,-.275,.087],[.19,-.406,.131]])
      mark([[x,y],[x+w,y],[x+w,y+.032],[x,y+.032]],.166,.058,.006);
  }
  const back=front.clone();
  back.rotation.y=Math.PI;
  root.add(front,back);
  return root;
}
