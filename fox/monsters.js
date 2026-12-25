// 몬스터 모델: 통통 튀는 것(blob), 두 발로 걷는 것(bi), 네 발 괴물(동물 틀을 바꿔 씀)
const quadM=(base,o)=>({...SP[base],N:undefined,...o});
Object.assign(SP,{
 slime:{n:'슬라임',kind:'blob',R:.42,c:'#58c64a',eye:'#16351a',jelly:1},
 gold:{n:'보물 슬라임',kind:'blob',R:.36,c:'#ffc21f',eye:'#5a3200',jelly:1,crown:1},
 ice:{n:'얼음 슬라임',kind:'blob',R:.52,c:'#7fd0f5',eye:'#123a66',jelly:1,shard:1},
 mush:{n:'독버섯돌이',kind:'blob',R:.4,c:'#efe0c0',eye:'#2a1208',cap:'#c5301f'},
 wisp:{n:'도깨비불',kind:'blob',R:.36,c:'#5aa8ff',eye:'#ffffff',flame:1,fly:.55},
 dok:{n:'도깨비',kind:'bi',leg:.46,tor:.5,br:.235,arm:.56,ar:.075,hr:.225,c:'#c8452f',eye:'#ffd23e',cloth:'#7a5a2a',horn:1,club:1},
 yeti:{n:'예티',kind:'bi',leg:.5,tor:.78,br:.42,arm:.95,ar:.15,hr:.27,c:'#e9f1f7',face:'#6f93b8',eye:'#ff5a3a',fur:.085,horn:2},
 golem:{n:'돌 골렘',kind:'bi',leg:.5,tor:.8,br:.46,arm:1.02,ar:.19,hr:.26,c:'#6c7088',eye:'#54f0ff',rock:1},
 thorn:quadM('boar',{n:'가시돼지',c:'#3f5a34',eye:'#ff7a1a',glow:1,es:.7,spike:'#d8c48a',col:(x,y,z,n,p,c,S)=>p.t==='leg'?mixc(K_,c,sstep(.2,.45,y)):p.t==='head'?mixc(c,C('#7d8a4a'),sstep(S.N[2]+.14,S.N[2]+.36,z)):mixc(c,C('#1d2f1a'),sstep(.4,.9,n[1]))}),
 swolf:quadM('wolf',{n:'그림자 늑대',c:'#33254d',eye:'#ff2f4a',glow:1,spike:'#8a4dff',col:(x,y,z,n,p,c,S)=>p.t==='tail'?mixc(c,C('#8a4dff'),sstep(.5,.95,p.u)):p.t==='leg'?mixc(C('#120c1c'),c,sstep(.2,.6,y)):mixc(c,C('#120c1c'),sstep(.3,.9,n[1])*.9)}),
 stiger:quadM('tiger',{n:'그림자 호랑이',c:'#1c2238',eye:'#40f0ff',glow:1,spike:'#40d8ff',col:(x,y,z,n,p,c)=>mixc(c,C('#0a0d18'),sstep(.3,.9,-n[1])),pat:SP.tiger.pat.replace('vec3(.018,.013,.012)','vec3(.1,.75,1.1)')}),
});
const MONS=['slime','gold','ice','mush','wisp','dok','yeti','golem','thorn','swolf','stiger'];
function eyesRig(S,o={}){const hr=S.hr;return {bn:'hea',make(){const g=new THREE.Group(),e0=hr*(o.r||.2);
  for(const s of [-1,1]){const e=new THREE.Group();e.position.set(s*hr*(o.x||.4),hr*(o.y||.12),hr*(o.z||.9));e.rotation.y=s*.3;
    const a=new THREE.Mesh(EYEG,o.glow?new THREE.MeshBasicMaterial({color:new THREE.Color(S.eye).multiplyScalar(1.6)}):new THREE.MeshStandardMaterial({color:0xffffff,roughness:.2}));a.scale.set(e0,e0*(o.glow?.7:1.15),e0*.5);e.add(a);
    if(!o.glow){const p=new THREE.Mesh(EYEG,new THREE.MeshStandardMaterial({color:S.eye,roughness:.1}));p.scale.set(e0*.6,e0*.78,e0*.3);p.position.set(-s*e0*.1,-e0*.08,e0*.36);const l=new THREE.Mesh(EYEG,new THREE.MeshBasicMaterial({color:0xffffff}));l.scale.setScalar(e0*.2);l.position.set(e0*.16,e0*.26,e0*.64);e.add(p,l)}
    if(o.brow){const b=new THREE.Mesh(EYEG,new THREE.MeshStandardMaterial({color:o.brow,roughness:.8}));b.scale.set(e0*1.35,e0*.32,e0*.5);b.position.set(0,e0*1.05,e0*.25);b.rotation.z=s*.42;e.add(b)}g.add(e)}
  if(o.mouth){const m=new THREE.Mesh(EYEG,new THREE.MeshStandardMaterial({color:0x3a0c10,roughness:.6}));m.scale.set(hr*.3,hr*.15,hr*.1);m.position.set(0,-hr*.3,hr*(o.z||.9)*1.03);g.add(m);
    for(const s of [-1,1]){const t=new THREE.Mesh(new THREE.ConeGeometry(hr*.055,hr*.17,8),new THREE.MeshStandardMaterial({color:0xfff6e0,roughness:.4}));t.position.set(s*hr*.17,-hr*(o.tusk?.24:.27),hr*(o.z||.9)*1.12);t.rotation.x=o.tusk?0:Math.PI;g.add(t)}}
  return g}}}
function coneR(bn,list,col,glow){return {bn,make(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:col,roughness:.35,emissive:glow?col:0,emissiveIntensity:glow||0});for(const [x,y,z,r,h,rx,rz] of list){const c=new THREE.Mesh(new THREE.ConeGeometry(r,h,9).translate(0,h/2,0),m);c.position.set(x,y,z);c.rotation.set(rx,0,rz);c.castShadow=true;g.add(c)}return g}}}
function blobDesign(k){
  const S=SP[k],R=S.R,f=S.fly||0,c=C(S.c),bi={pel:0,hea:1},rigid=[],parts=[],w=R*.3;
  const cy=f+R*(S.cap?.95:.78);S.N=[0,cy+R*.12,0];S.hr=R*(S.cap?.72:.95);S.H=R*1.5;S.ys=cy;S.L=R*.9;S.W=R*.5;S.ch=S.wa=S.hi=R;S.tail=[0,0,0,0,0];S.tb=[];
  const defs=[['pel',null,[0,0,0]],['hea','pel',S.N]],p=[];
  if(S.cap){p.push({a:[0,R*.35,0],b:[0,R*1.35,0],r1:R*.62,r2:R*.5,bn:'pel'},{c:[-R*.34,R*.13,R*.16],r:[R*.24,R*.16,R*.36],bn:'pel'},{c:[R*.34,R*.13,R*.16],r:[R*.24,R*.16,R*.36],bn:'pel'},{a:[-R*.55,R*.8,0],b:[-R*.85,R*.6,R*.2],r1:R*.13,r2:R*.13,bn:'pel'},{a:[R*.55,R*.8,0],b:[R*.85,R*.6,R*.2],r1:R*.13,r2:R*.13,bn:'pel'});
    parts.push({geo:toGeo([meshPart({p:[{c:[0,R*1.62,0],r:[R*1.25,R*.62,R*1.25],bn:'hea'},{c:[0,R*1.32,0],r:[R*1.3,R*.16,R*1.3],bn:'hea'}],h:R/15,k:R*.15,col:C(S.cap),w},bi,(x,y,z,n,q,b)=>n[1]<-.35?C('#f3dcb4'):b)]),mat:{rough:.4,noise:.1,pat:`{vec3 q=vFP*5.2;vec3 i=floor(q);vec3 f=fract(q)-.5-(vec3(fh(i),fh(i+3.),fh(i+7.))-.5)*.35;float m=(1.-smoothstep(.3,.35,length(f)))*step(.4,vFP.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.9,.8),m*step(vFP.y,2.)*step(.58,vFP.y));}`}});
    S.H=R*1.6;S.N=[0,R*.95,0];defs[1][2]=S.N;S.hr=R*.66}
  else if(S.flame){p.push({c:[0,cy,0],r:[R,R*.98,R],bn:'pel'});let q=[0,cy+R*.5,0];for(let i=0;i<4;i++){const n=[Math.sin(i*1.4)*R*.2,q[1]+R*.42,-i*R*.13];p.push({a:q,b:n,r1:R*(.72-i*.19),r2:R*(.53-i*.17),bn:'hea'});q=n}for(const s of [-1,1])p.push({a:[s*R*.6,cy+R*.2,0],b:[s*R*.98,cy+R*.95,-R*.1],r1:R*.35,r2:R*.05,bn:'hea'})}
  else p.push({c:[0,R*.72,0],r:[R*1.02,R*.8,R],bn:'pel'},{c:[0,R*.24,0],r:[R*1.14,R*.26,R*1.12],bn:'pel'},{a:[0,R*1.2,0],b:[R*.05,R*1.78,-R*.08],r1:R*.42,r2:R*.06,bn:'hea'});
  parts.unshift({geo:toGeo([meshPart({p,h:R/15,k:R*.28,col:c,w},bi,(x,y,z,n,q,b)=>S.cap?b:S.flame?mixc(C('#eaf6ff'),b,sstep(cy-R*.2,cy+R*1.3,y)):mixc(mixc(b,[0,0,0],.3),mixc(b,[1,1,1],.22),sstep(0,R*1.4,y)))]),mat:S.jelly?{rough:.1,noise:.06,op:.88}:S.flame?{rough:.5,noise:.1,glow:'#2f7dff',op:.9}:{rough:.8,noise:.12}});
  rigid.push(eyesRig(S,{r:.24,x:.42,y:.12,z:S.cap?.86:.93,mouth:1,brow:S.flame?'#1c4fb0':S.cap?'#7a4a2a':mix3(S.c)}));
  if(S.crown){const l=[];for(let i=0;i<6;i++){const a=i/6*6.28;l.push([Math.cos(a)*R*.42,R*.62,Math.sin(a)*R*.42,R*.13,R*.42,Math.sin(a)*.25,-Math.cos(a)*.25])}rigid.push(coneR('hea',l,'#fff0a0',.5))}
  if(S.shard)rigid.push(coneR('hea',[[-R*.45,R*.42,-R*.1,R*.16,R*.62,-.2,.5],[R*.45,R*.42,-R*.15,R*.18,R*.7,-.3,-.5],[0,R*.35,-R*.55,R*.2,R*.75,-.7,0],[-R*.75,-.05,-R*.45,R*.13,R*.5,-.6,.9],[R*.78,-.05,-R*.4,R*.13,R*.5,-.6,-.9]],'#d5f4ff',.35));
  return {defs,parts,rigid,S};
}
const mix3=c=>'#'+new THREE.Color(c).multiplyScalar(.35).getHexString();
function biDesign(k){
  const S=SP[k],l=S.leg,t=S.tor,b=S.br,A=S.arm,a=S.ar,hr=S.hr,c=C(S.c),top=l+t,defs=[],p=[],rigid=[],parts=[],rk=S.rock;
  S.H=l*1.3;S.ys=l+t*.55;S.N=[0,top+hr*(rk||S.fur?.5:.85),hr*(S.fur?.55:.2)];S.L=b*1.1;S.W=b*.5;S.ch=b*1.1;S.wa=S.hi=b*1.1;S.tail=[0,0,0,0,0];S.tb=[];
  const D=(n,q,v)=>defs.push([n,q,v]);D('pel',null,[0,l,0]);D('che','pel',[0,l+t*.4,0]);D('hea','che',S.N);
  const sx=b+a*.55,sy=top-a*.8;
  if(rk){const r=rng(7);p.push({c:[0,l+t*.62,0],r:[b*1.1,t*.4,b*.8],bn:'che'},{c:[0,l+t*.12,0],r:[b*.75,t*.22,b*.62],bn:'pel'});for(let i=0;i<9;i++){const q=r()*6.28;p.push({c:[Math.cos(q)*b*.75,l+t*(.4+r()*.5),Math.sin(q)*b*.5],r:[b*.34,b*.3,b*.34],bn:'che'})}}
  else p.push({c:[0,l+t*.68,0],r:[b*1.05,t*.38,b*.85],bn:'che'},{c:[0,l+t*.25,b*.08],r:[b*1.02,t*.34,b*.95],bn:'pel'});
  p.push({c:S.N,r:[hr*(rk?1.05:.95),hr*(rk?.85:1),hr*.95],bn:'hea',t:'head',fur:.35});if(!rk&&!S.fur)p.push({c:[0,S.N[1]-hr*.45,hr*.55],r:[hr*.62,hr*.42,hr*.5],bn:'hea',t:'head'},{c:[0,S.N[1]-hr*.02,S.N[2]+hr*.98],r:[hr*.2,hr*.17,hr*.2],bn:'hea',t:'head',k:hr*.15});
  for(const [n,s] of [['L',1],['R',-1]]){
    const e=[s*(sx+a*.7),sy-A*.48,0],h=[s*(sx+a*.75),sy-A*.95,a*.4],kn=[s*b*.55,l*.52,b*.08],ft=[s*b*.58,l*.13,0];
    D('A'+n+'u','che',[s*sx,sy,0]);D('A'+n+'l','A'+n+'u',e);D('L'+n+'u','pel',[s*b*.48,l*.98,0]);D('L'+n+'l','L'+n+'u',kn);
    if(rk){p.push({c:[s*sx,sy-a*.1,0],r:[a*1.35,a*1.2,a*1.3],bn:'A'+n+'u'},{a:[s*sx,sy,0],b:e,r1:a*.85,r2:a*.7,bn:'A'+n+'u'},{a:e,b:h,r1:a*.85,r2:a*1.15,bn:'A'+n+'l'},{c:h,r:[a*1.35,a*1.3,a*1.35],bn:'A'+n+'l'})}
    else{p.push({a:[s*sx,sy,0],b:e,r1:a*1.2,r2:a*.95,bn:'A'+n+'u'},{a:e,b:h,r1:a*1.05,r2:a*.85,bn:'A'+n+'l'},{c:[h[0],h[1]-a*.4,h[2]],r:[a*.95,a*1.15,a*1.05],bn:'A'+n+'l',t:'hand',fur:.2});for(const q of [-.5,0,.5])p.push({a:[h[0]+q*a*.3,h[1]-a*1.1,h[2]+q*a],b:[h[0]-s*a*.2,h[1]-a*1.9,h[2]+q*a*1.1+a*.2],r1:a*.36,r2:a*.24,bn:'A'+n+'l',t:'hand',fur:.1,k:a*.3})}
    p.push({a:[s*b*.48,l*.98,0],b:kn,r1:b*.46,r2:b*.34,bn:'L'+n+'u'},{a:kn,b:ft,r1:b*.34,r2:b*.27,bn:'L'+n+'l',fur:.6},{c:[ft[0],l*.12,b*.2],r:[b*.33,l*.13,b*.5],bn:'L'+n+'l',t:'hand',fur:.25});
  }
  const bi={};defs.forEach((d,i)=>bi[d[0]]=i);
  const fc=S.face&&C(S.face),colf=(x,y,z,n,q,m)=>fc&&((q.t==='head'&&n[2]>.35&&y<S.N[1]+hr*.55)||q.t==='hand')?fc:S.fur?mixc(m,C('#a9bfd2'),sstep(.2,.9,-n[1])*.6):rk?mixc(m,C('#4d6b3f'),sstep(.55,.9,n[1])*.75):mixc(m,mixc(m,[0,0,0],.45),sstep(.1,.9,-n[1])*.6);
  const G0=[meshPart({p,h:Math.max(top/62,.016),k:rk?b*.07:b*.24,col:c,w:b*.16},bi,colf)];
  parts.push({geo:toGeo(G0),mat:rk?{rough:.95,noise:.5,dens:34,pat:`{float v=abs(fn(vFP*4.5)-.5);float m=1.-smoothstep(.0,.028,v);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,1.3,1.5),m*.85);}`}:{rough:S.fur?.9:.6,noise:.2,dens:60}});
  if(S.fur&&!LOWQ)parts.push({geo:toGeo(G0,7),fur:1,mat:{fur:S.fur,dens:52}});
  if(S.cloth){const q=[{c:[0,l+t*.02,b*.04],r:[b*1.12,t*.2,b*1.02],bn:'pel'},{c:[-b*.45,l*.82,0],r:[b*.58,l*.27,b*.6],bn:'LRu'},{c:[b*.45,l*.82,0],r:[b*.58,l*.27,b*.6],bn:'LLu'}];parts.push({geo:toGeo([meshPart({p:q,h:.017,k:.03,col:C('#c99a3a'),w:.04},bi)]),mat:{rough:.95,noise:.2,pat:SP.leopard.pat}})}
  rigid.push(eyesRig(S,rk?{glow:1,r:.2,x:.38,y:.08,z:.98}:{r:.2,x:.36,y:.2,z:.9,mouth:1,tusk:1,brow:S.fur?'#dfeaf2':'#2a0e08'}));
  const ho=[];if(S.horn===1)ho.push([0,hr*.8,hr*.1,hr*.2,hr*.85,.12,0]);if(S.horn===2)for(const s of [-1,1])ho.push([s*hr*.72,hr*.6,0,hr*.2,hr*.95,0,-s*.7]);if(ho.length)rigid.push(coneR('hea',ho,S.fur?'#4a5668':'#f2e2b8'));
  if(S.horn===1)rigid.push({bn:'hea',make(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0x1a1210,roughness:.9});for(let i=0;i<22;i++){const q=i*2.4,r=.25+.6*Math.sqrt(i/22),c=new THREE.Mesh(new THREE.ConeGeometry(hr*.2,hr*.5,6),m);c.position.set(Math.cos(q)*r*hr*.95,hr*(.95-r*r*.45),Math.sin(q)*r*hr*.9-hr*.18);c.rotation.set(Math.sin(q)*r*1.3-.3,0,-Math.cos(q)*r*1.3);if(c.position.z<hr*.55)g.add(c)}return g}});
  if(S.club)rigid.push({bn:'ARl',make(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0x5a3a20,roughness:.8}),q=new THREE.MeshStandardMaterial({color:0xb9b4a8,roughness:.4,metalness:.6}),b1=new THREE.Mesh(new THREE.CylinderGeometry(.095,.035,.78,14).rotateX(Math.PI/2),m);b1.position.z=.36;g.add(b1);for(let i=0;i<14;i++){const a=i*2.4,z=.42+(i%5)*.075,s=new THREE.Mesh(new THREE.ConeGeometry(.02,.055,6),q),r=.05+z*.07;s.position.set(Math.cos(a)*r,Math.sin(a)*r,z);s.rotation.z=a-Math.PI/2;g.add(s)}g.position.set(-.01,-A*.55,.05);g.rotation.x=-.5;g.traverse(o=>o.castShadow=true);return g}});
  return {defs,parts,rigid,S};
}
function design(k){return _D[k]||(SP[k].kind?(_D[k]=(SP[k].kind==='blob'?blobDesign:biDesign)(k)):quadDesign(k))}
function animMon(m,dt,v){
  const B=m.B,S=m.S,at=m.atk,P=Math.PI;m.t+=dt;m.sp=lerp(m.sp,v,Math.min(1,dt*9));const A=clamp(m.sp/3,0,1),d=m.dead;
  if(S.kind==='blob'){m.ph+=dt*(3.2+m.sp*1.3)*(A>.05?1:.7);const s=Math.sin(m.ph),h=Math.max(0,s)*A,q=(A>.1?s*.17*A:Math.sin(m.t*2.4)*.045)+(at<0?at*.75:at*.22)-d*.72+m.stn*Math.sin(m.t*30)*.04;
    B.pel.scale.set(1-q*.5,1+q,1-q*.5+Math.max(0,at)*.25);B.pel.position.y=h*S.R*.75+(S.fly?Math.sin(m.t*2.2)*.09:0);B.pel.rotation.set(at*.28,0,Math.sin(m.ph*.5)*A*.08);B.hea.rotation.set(-B.pel.rotation.x*.4+Math.sin(m.t*1.7)*.04,Math.sin(m.t*.6)*.25*(1-A),Math.sin(m.t*2.1)*.06);return}
  m.ph+=dt*m.sp/(S.leg*2.6)*P*.8;const s=Math.sin(m.ph),c=Math.cos(m.ph);
  for(const [n,k] of [['L',1],['R',-1]]){B['L'+n+'u'].rotation.x=-s*k*A*.65;B['L'+n+'l'].rotation.x=Math.max(0,c*k)*A*.9;
    const up=at<0?at*5.8:-at*1.25;B['A'+n+'u'].rotation.set(s*k*A*.55*(1-Math.min(1,Math.abs(at)*2))+up+Math.sin(m.t*1.6)*.04,0,k*(.1+(at<0?at*.3:0)));B['A'+n+'l'].rotation.x=-.28-A*.25+(at<0?at*.9:0)}
  B.pel.position.y=S.leg+Math.abs(c)*A*S.leg*.08;B.pel.rotation.set(A*.1+(at<0?at*.25:at*.4),0,s*A*.05);B.che.rotation.set(Math.sin(m.t*1.9)*.02+(at<0?at*.3:at*.3),s*A*.16,0);B.hea.rotation.set(-B.pel.rotation.x*.8,Math.sin(m.t*.5)*.4*(1-A),0);
}
