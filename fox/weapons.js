// 동물 등에 메는 활과 총
// 화살: 앞(+z)이 촉
let _am;function arrowMesh(){
  _am=_am||{s:new THREE.CylinderGeometry(.006,.006,.74,6).rotateX(Math.PI/2),h:new THREE.ConeGeometry(.014,.06,6).rotateX(Math.PI/2),f:new THREE.PlaneGeometry(.045,.12).rotateX(Math.PI/2),
    w:new THREE.MeshStandardMaterial({color:0xb98a54,roughness:.7}),m:new THREE.MeshStandardMaterial({color:0xb9c0c8,roughness:.3,metalness:.8}),r:new THREE.MeshStandardMaterial({color:0xe04a32,roughness:.9,side:THREE.DoubleSide})};
  const g=new THREE.Group(),h=new THREE.Mesh(_am.h,_am.m);h.position.z=.39;g.add(new THREE.Mesh(_am.s,_am.w),h);
  for(let i=0;i<3;i++){const p=new THREE.Group(),f=new THREE.Mesh(_am.f,_am.r);f.position.set(.024,0,-.3);p.add(f);p.rotation.z=i*2.094+.5;g.add(p)}
  return g;
}
function bowMesh(){
  const g=new THREE.Group(),pts=[];for(let i=0;i<=20;i++){const t=i/10-1;pts.push(new THREE.Vector3(0,t*.62,-.2*t*t+.12*Math.pow(Math.abs(t),5)))}
  const w=new THREE.MeshStandardMaterial({color:0x7a4522,roughness:.45}),tu=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.0135,8),w);
  const gr=new THREE.Mesh(new THREE.CylinderGeometry(.021,.021,.15,12),new THREE.MeshStandardMaterial({color:0x2c1a10,roughness:.9}));g.add(tu,gr);
  for(const s of [-1,1])for(const y of [.1,.42]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.022,10),new THREE.MeshStandardMaterial({color:0xd8ae52,metalness:.6,roughness:.35}));r.position.set(0,s*y,-.2*(y/.62)**2);r.rotation.x=s*.25;g.add(r)}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute([0,.62,-.08,0,0,-.08,0,-.62,-.08],3));
  const st=new THREE.Line(sg,new THREE.LineBasicMaterial({color:0xf5ead2}));g.add(st);
  const ar=arrowMesh();g.add(ar);g.traverse(o=>{if(o.isMesh)o.castShadow=true});
  g.userData={draw(d,show){sg.attributes.position.setZ(1,-.08-d*.42);sg.attributes.position.needsUpdate=true;ar.visible=show;ar.position.set(0,.02,.3-d*.42)}};g.userData.draw(0,false);return g;
}
function gunMesh(){
  const g=new THREE.Group(),wd=new THREE.MeshStandardMaterial({color:0x6e3d1e,roughness:.42}),st=new THREE.MeshStandardMaterial({color:0x2b2f35,roughness:.32,metalness:.85}),br=new THREE.MeshStandardMaterial({color:0xc9a04a,roughness:.3,metalness:.8});
  const s=new THREE.Shape();s.moveTo(-.46,-.13);s.quadraticCurveTo(-.47,-.02,-.44,.0);s.quadraticCurveTo(-.3,.02,-.2,-.005);s.quadraticCurveTo(-.12,-.02,-.05,.015);s.lineTo(.46,.012);s.quadraticCurveTo(.5,-.005,.46,-.022);s.lineTo(.0,-.035);s.quadraticCurveTo(-.08,-.035,-.11,-.085);s.quadraticCurveTo(-.15,-.11,-.18,-.065);s.quadraticCurveTo(-.3,-.09,-.46,-.13);
  const eg=new THREE.ExtrudeGeometry(s,{depth:.026,bevelEnabled:true,bevelSize:.007,bevelThickness:.007,bevelSegments:3,curveSegments:10});eg.translate(0,0,-.013);eg.rotateY(-Math.PI/2);g.add(new THREE.Mesh(eg,wd));
  const cy=(r1,r2,l,z,y,m)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,l,14).rotateX(Math.PI/2),m);c.position.set(0,y,z);g.add(c);return c};
  cy(.011,.014,.72,.42,.03,st);cy(.0165,.0165,.03,.77,.03,br);cy(.017,.017,.2,.0,.03,st);cy(.018,.018,.018,.2,.028,br);cy(.018,.018,.018,.4,.028,br);
  cy(.017,.014,.2,.0,.075,st);cy(.023,.017,.05,.11,.075,st);cy(.02,.02,.04,-.11,.075,st);for(const z of [-.05,.05]){const m=new THREE.Mesh(new THREE.BoxGeometry(.012,.03,.018),st);m.position.set(0,.05,z);g.add(m)}
  const bo=new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.05,8),st);bo.rotation.z=1.2;bo.position.set(-.032,.025,-.06);const bk=new THREE.Mesh(EYEG,st);bk.scale.setScalar(.011);bk.position.set(-.056,.017,-.06);g.add(bo,bk);
  const tg=new THREE.Mesh(new THREE.TorusGeometry(.026,.0035,6,18),st);tg.rotation.y=Math.PI/2;tg.position.set(0,-.05,-.055);g.add(tg);
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g;
}
// 등에 얹는 받침과 끈. aim 은 조준 방향으로 도는 부분
function mountWeapons(m,k){
  const S=m.S,g=new THREE.Group(),aim=new THREE.Group(),le=new THREE.MeshStandardMaterial({color:0x5a3520,roughness:.7}),br=new THREE.MeshStandardMaterial({color:0xd0a350,roughness:.35,metalness:.6});
  const u=(S.H>.6?1:.78)/k,y=S.ys+S.ch*1.02,z=S.L*.16;
  const st=new THREE.Mesh(new THREE.TorusGeometry(S.ch*1.12,S.ch*.1,8,36),le);st.scale.z=2;st.position.set(0,S.ys-S.ch*.06,z);
  const pad=new THREE.Mesh(new THREE.CylinderGeometry(.075*u,.11*u,.05*u,18),le);pad.position.set(0,y+S.ch*.1,z);
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.018*u,.026*u,.2*u,10),br);post.position.set(0,y+S.ch*.1+.1*u,z);
  aim.position.set(0,y+S.ch*.1+.24*u,z);aim.scale.setScalar(u);
  const bow=bowMesh(),gun=gunMesh();bow.rotation.z=Math.PI/2;const gx=-(S.hr*1.05+.035)/u;gun.position.x=gx;const arm=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,-gx,10).rotateZ(Math.PI/2),br);arm.position.set(gx/2,-.03,0);gun.userData.arm=arm;aim.add(bow,gun,arm);g.add(st,pad,post,aim);g.traverse(o=>{if(o.isMesh)o.castShadow=true});
  m.g.add(g);m.wpn={g,aim,bow,gun,h:(y+S.ch*.1+.24*u)*k,z:z*k};g.visible=false;return m.wpn;
}
