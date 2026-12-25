// 동물 모델: 둥근 덩어리들을 매끈하게 이어 붙여 하나의 몸으로 만들고 뼈대를 심는다
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const _cc={}; const C=h=>_cc[h]||(_cc[h]=(c=>[c.r,c.g,c.b])(new THREE.Color(h)));
const mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let LOWQ=false;

/* ---------- 매끈한 덩어리 → 메시 ---------- */
// 덩어리: {a,b,r1,r2} 캡슐 또는 {c,r:[x,y,z]} 타원. fl:[nx,ny,nz,배율] 납작하게. bn:뼈 이름, col:색
function primD(p,x,y,z){
  if(p.c){
    const r=p.r,dx=x-p.c[0],dy=y-p.c[1],dz=z-p.c[2];
    const a=dx/r[0],b=dy/r[1],c=dz/r[2],k0=Math.sqrt(a*a+b*b+c*c);
    const e=a/r[0],f=b/r[1],g=c/r[2],k1=Math.sqrt(e*e+f*f+g*g);
    return k1<1e-6?-Math.min(r[0],r[1],r[2]):k0*(k0-1)/k1;
  }
  const a=p.a,b=p.b;
  let dx=x-a[0],dy=y-a[1],dz=z-a[2];
  const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2];
  const t=clamp((dx*bx+dy*by+dz*bz)/(bx*bx+by*by+bz*bz+1e-9),0,1);
  dx-=bx*t;dy-=by*t;dz-=bz*t;
  const r=p.r1+(p.r2-p.r1)*t;
  if(p.fl){const f=p.fl,q=(dx*f[0]+dy*f[1]+dz*f[2])*(f[3]-1);dx+=f[0]*q;dy+=f[1]*q;dz+=f[2]*q;
    return (Math.sqrt(dx*dx+dy*dy+dz*dz)-r)/Math.sqrt(f[3])}
  return Math.sqrt(dx*dx+dy*dy+dz*dz)-r;
}
function meshPart(part,bi,colf){
  const P=part.p,h=part.h,K=part.k;
  const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
  for(const p of P)for(let i=0;i<3;i++){
    if(p.c){mn[i]=Math.min(mn[i],p.c[i]-p.r[i]);mx[i]=Math.max(mx[i],p.c[i]+p.r[i])}
    else{mn[i]=Math.min(mn[i],p.a[i]-p.r1,p.b[i]-p.r2);mx[i]=Math.max(mx[i],p.a[i]+p.r1,p.b[i]+p.r2)}
  }
  const pad=K*.3+h*1.6,n=[0,0,0],o=[0,0,0];
  for(let i=0;i<3;i++){o[i]=mn[i]-pad;n[i]=Math.ceil((mx[i]-mn[i]+pad*2)/h)+1}
  const f=(x,y,z)=>{let d=1e3;for(let i=0;i<P.length;i++){const e=primD(P[i],x,y,z),k=P[i].k||K,q=Math.max(k-Math.abs(d-e),0)/k;d=Math.min(d,e)-q*q*k*.25}return d};
  const X=n[0],Y=n[1],Z=n[2],XY=X*Y,F=new Float32Array(XY*Z);
  for(let k=0,q=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;){
    const d=f(o[0]+i*h,o[1]+j*h,o[2]+k*h);F[q++]=d;i++;
    // 표면에서 멀면 건너뛴다
    let s=Math.floor((Math.abs(d)-K)/h/1.6);while(s-->1&&i<X){F[q++]=d;i++}
  }
  const id=new Int32Array(XY*Z).fill(-1),pos=[],nor=[],col=[],si=[],sw=[],fl=[],idx=[];
  const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],cv=new Float32Array(8),eps=h*.5,W=part.w||.05;
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){
    const b=i+j*X+k*XY;let m=0;
    for(let c=0;c<8;c++){cv[c]=F[b+(c&1)+((c>>1)&1)*X+(c>>2)*XY];if(cv[c]<0)m|=1<<c}
    if(m===0||m===255)continue;
    let sx=0,sy=0,sz=0,ct=0;
    for(const e of E){const A=cv[e[0]],B=cv[e[1]];if((A<0)===(B<0))continue;const t=A/(A-B);
      sx+=lerp(e[0]&1,e[1]&1,t);sy+=lerp((e[0]>>1)&1,(e[1]>>1)&1,t);sz+=lerp(e[0]>>2,e[1]>>2,t);ct++}
    let x=o[0]+(i+sx/ct)*h,y=o[1]+(j+sy/ct)*h,z=o[2]+(k+sz/ct)*h,nx,ny,nz;
    for(let r=0;r<2;r++){
      nx=f(x+eps,y,z)-f(x-eps,y,z);ny=f(x,y+eps,z)-f(x,y-eps,z);nz=f(x,y,z+eps)-f(x,y,z-eps);
      const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
      if(!r){const d=clamp(f(x,y,z),-h*.6,h*.6);x-=nx*d;y-=ny*d;z-=nz*d}
    }
    const bw={};let cr=0,cg=0,cb=0,cw=0,best=1e9,bp=P[0];
    for(const p of P){const d=Math.max(primD(p,x,y,z),0),w=1/Math.pow(d+W,4),c=1/Math.pow(d+W*.3,4);
      if(!(bw[p.bn]>w))bw[p.bn]=w;const q=p.col||part.col;cr+=q[0]*c;cg+=q[1]*c;cb+=q[2]*c;cw+=c;if(d<best){best=d;bp=p}}
    const s=Object.entries(bw).sort((a,b)=>b[1]-a[1]).slice(0,4);let t=0;for(const e of s)t+=e[1];
    for(let q=0;q<4;q++){si.push(s[q]?bi[s[q][0]]:0);sw.push(s[q]?s[q][1]/t:0)}
    let c=[cr/cw,cg/cw,cb/cw];if(colf&&!part.raw)c=colf(x,y,z,[nx,ny,nz],bp,c)||c;
    id[b]=pos.length/3;pos.push(x,y,z);nor.push(nx,ny,nz);col.push(c[0],c[1],c[2]);fl.push(bp.fur===undefined?1:bp.fur);
  }
  const st=[1,X,XY];
  for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){
    const b=i+j*X+k*XY,s0=F[b]<0;
    for(let a=0;a<3;a++){if(s0===(F[b+st[a]]<0))continue;
      const u=st[(a+1)%3],v=st[(a+2)%3],q=[id[b],id[b-u],id[b-u-v],id[b-v]];
      if(q[0]<0||q[1]<0||q[2]<0||q[3]<0)continue;
      if(s0)idx.push(q[0],q[1],q[2],q[0],q[2],q[3]);else idx.push(q[0],q[2],q[1],q[0],q[3],q[2]);}
  }
  return {pos,nor,col,si,sw,fl,idx};
}
function toGeo(list,shells){
  const o={pos:[],nor:[],col:[],si:[],sw:[],fl:[],idx:[]},sh=[];
  const reps=shells||1;
  for(let s=0;s<reps;s++)for(const m of list){
    const b=o.pos.length/3;for(const k of ['pos','nor','col','si','sw','fl']){const A=o[k],M=m[k];for(let i=0;i<M.length;i++)A.push(M[i])}
    for(let i=0;i<m.idx.length;i++)o.idx.push(m.idx[i]+b);
    if(shells)for(let i=0;i<m.fl.length;i++)sh.push((s+1)/shells);
  }
  const g=new THREE.BufferGeometry(),F=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));
  F('position',o.pos,3);F('normal',o.nor,3);F('color',o.col,3);F('skinWeight',o.sw,4);
  g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(o.si,4));
  if(shells){F('aS',sh,1);F('aL',o.fl,1)}
  g.setIndex(o.idx);return g;
}
const GN=`float fh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float fn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(fh(i),fh(i+vec3(1,0,0)),f.x),mix(fh(i+vec3(0,1,0)),fh(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh(i+vec3(0,0,1)),fh(i+vec3(1,0,1)),f.x),mix(fh(i+vec3(0,1,1)),fh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n`;
function bodyMat(o){
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:o.rough===undefined?.88:o.rough,metalness:0,emissive:o.glow||0x000000});if(o.op){m.transparent=true;m.opacity=o.op}if(o.glow){m.emissiveIntensity=.75;m.userData.glow=1}
  const fur=o.fur||0,pat=o.pat||'',nv=o.noise===undefined?.16:o.noise;
  m.onBeforeCompile=s=>{
    s.uniforms.uL={value:fur};s.uniforms.uD={value:o.dens||100};s.uniforms.uN={value:nv};
    s.vertexShader='varying vec3 vFP;varying float vS;uniform float uL;\n'+(fur?'attribute float aS;attribute float aL;\n':'')+s.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvFP=position;vS=0.;'+(fur?'vS=aS;transformed+=(normal+vec3(0.,-.3,-.55)*aS)*aS*aL*uL;':''));
    s.fragmentShader='varying vec3 vFP;varying float vS;uniform float uD,uN;\n'+GN+s.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+(fur?`vec3 g_=vFP*uD;float hr_=fh(floor(g_));vec3 fp_=fract(g_)-.5;
      if(hr_<vS*.93||dot(fp_,fp_)>.42*(1.12-vS))discard;
      `:'')+pat+'\n'+(fur?'diffuseColor.rgb*=mix(.66,1.14,vS)*(.86+.26*hr_);':'')+'diffuseColor.rgb*=1.-uN*.5+uN*fn(vFP*uD*.35);');
  };
  m.customProgramCacheKey=()=>'b'+(fur?1:0)+pat;
  return m;
}
function makeSkel(defs){
  const B={},list=[];
  for(const [n,p,v] of defs){const b=new THREE.Bone();b.name=n;b.userData.r=v;
    if(p){const q=B[p].userData.r;b.position.set(v[0]-q[0],v[1]-q[1],v[2]-q[2]);B[p].add(b)}else b.position.set(...v);
    B[n]=b;list.push(b)}
  return {B,list};
}
// 모델 설계도(한 번만) → 개체(여러 번)
function instance(D){
  const g=new THREE.Group(),{B,list}=makeSkel(D.defs);g.add(list[0]);list[0].updateMatrixWorld(true);
  const sk=new THREE.Skeleton(list),mats=[];let furM=null;
  for(const p of D.parts){
    if(p.fur&&LOWQ)continue;
    const mt=bodyMat(p.mat);mats.push(mt);
    const m=new THREE.SkinnedMesh(p.geo,mt);m.bind(sk,new THREE.Matrix4());m.frustumCulled=false;m.castShadow=!p.fur;if(p.fur)furM=m;m.receiveShadow=true;g.add(m);
  }
  for(const r of D.rigid||[]){const m=r.make();B[r.bn].add(m)}
  return {g,B,mats,D,furM,stn:0,ph:rnd(6),sp:0,t:rnd(9),atk:0,eat:0,al:0,dead:0,rest:0};
}

/* ---------- 네발짐승 ---------- */
const W_=C('#fbf4e8'),K_=C('#1d1715');
const SP={
 fox:{n:'여우',H:.42,L:.46,W:.07,ch:.118,wa:.092,hi:.105,nk:[.18,.17,.07],hr:.09,sn:[.105,.045,.019],lg:.028,tail:[.56,.04,.095,.02,-.22],ear:'pt',es:1.15,ck:.55,fur:.034,eye:'#c77a18',
  c:'#d9621e',col(x,y,z,n,p,c,S){if(p.t==='tail')return mixc(c,W_,sstep(.72,.84,p.u));if(p.t==='ear')return n[2]>.35?C('#e9cdb4'):sstep(.3,.9,(y-S.N[1])/S.hr-.7)>.35?K_:c;
   if(p.t==='leg')return mixc(K_,c,sstep(.38*S.H,.58*S.H,y));if(p.t==='head')return mixc(c,W_,sstep(-.006,.012,-(y-S.N[1]+.34*S.hr)+Math.abs(x)*.16-Math.max(0,z-S.N[2]-S.hr*.9)*.12));return mixc(c,W_,Math.max(sstep(.45,.8,-n[1]),z>.1?sstep(.35,.75,n[2])*sstep(.0,.05,S.ys+.05-y):0))}},
 rabbit:{n:'토끼',H:.2,L:.19,W:.055,ch:.085,wa:.095,hi:.12,nk:[.1,.09,.055],hr:.075,sn:[.02,.042,.03],lg:.02,tail:[.05,.03,.045,.03,.5],ear:'lg',es:1,ck:.5,fur:.02,eye:'#2a1a10',
  c:'#a98a68',col(x,y,z,n,p,c,S){if(p.t==='tail')return W_;if(p.t==='ear')return n[2]>.4?C('#e2a99a'):c;return mixc(c,W_,sstep(.25,.7,-n[1]))}},
 raccoon:{n:'너구리',H:.29,L:.34,W:.08,ch:.135,wa:.14,hi:.14,nk:[.1,.16,.09],hr:.095,sn:[.065,.045,.022],lg:.032,tail:[.3,.05,.085,.04,-.25],ear:'rd',es:.8,ck:.75,fur:.042,eye:'#1a0d08',
  c:'#8b7355',col(x,y,z,n,p,c,S){if(p.t==='leg')return mixc(K_,c,sstep(.5*S.H,.9*S.H,y));if(p.t==='ear')return C('#3a2d24');
   if(p.t==='head'){const dy=(y-S.N[1])/S.hr,ax=Math.abs(x)/S.hr;if(ax>.24&&dy<.42&&dy>-.5&&z>S.N[2]-.01)return K_;return dy>.3||z>S.N[2]+S.hr*.9?C('#cdbb9c'):c}
   if(p.t==='tail')return mixc(c,K_,sstep(.6,.9,p.u));return mixc(mixc(c,C('#4a3b2e'),sstep(.4,.95,n[1])*.75),C('#4a3b2e'),sstep(.4,.9,-n[1]))}},
 deer:{n:'사슴',H:.95,L:.8,W:.115,ch:.205,wa:.18,hi:.19,nk:[.5,.33,.1],hr:.115,sn:[.17,.062,.042],lg:.036,tail:[.16,.04,.05,.02,-.5],ear:'sd',es:1.15,ck:.3,fur:.02,horn:'antler',hoof:1,eye:'#1a0f08',
  c:'#a8693a',col(x,y,z,n,p,c,S){if(p.t==='ear')return n[2]>.4?C('#e6cdb2'):c;if(p.t==='leg'&&y<.06)return K_;if(p.t==='tail')return n[1]<0?W_:c;if(p.t==='head')return y<S.N[1]-.5*S.hr&&z<S.N[2]+.2?W_:c;return mixc(c,W_,sstep(.45,.8,-n[1]))},
  pat:`{vec3 q=vFP*7.5;vec3 i=floor(q);vec3 f=fract(q)-.5-(vec3(fh(i),fh(i+3.),fh(i+7.))-.5)*.4;float m=(1.-smoothstep(.13,.2,length(f)))*smoothstep(.85,1.,vFP.y)*(1.-smoothstep(.36,.42,vFP.z));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.86,.72),m*.85);}`},
 boar:{n:'멧돼지',H:.62,L:.68,W:.14,ch:.29,wa:.26,hi:.225,nk:[.0,.32,.22],hr:.19,sn:[.25,.115,.075],lg:.046,tail:[.24,.018,.015,.028,-.8],ear:'pt',es:.62,ck:.3,fur:.05,horn:'tusk',hoof:1,mane:1,eye:'#160a05',
  c:'#4f3d31',col(x,y,z,n,p,c,S){if(p.t==='leg')return mixc(K_,c,sstep(.2,.45,y));if(p.t==='head')return mixc(c,C('#8a7462'),sstep(S.N[2]+.14,S.N[2]+.36,z));return mixc(c,C('#2c211b'),sstep(.4,.9,n[1]))}},
 wolf:{n:'늑대',H:.7,L:.7,W:.1,ch:.185,wa:.145,hi:.155,nk:[.2,.27,.125],hr:.13,sn:[.155,.066,.032],lg:.042,tail:[.52,.045,.095,.025,-.7],ear:'pt',es:.9,ck:.6,fur:.05,eye:'#e8b62c',
  c:'#7d8088',col(x,y,z,n,p,c,S){const L=C('#b5b2ab'),D=C('#3b3d44');if(p.t==='tail')return mixc(c,D,sstep(.6,.95,p.u));if(p.t==='ear')return n[2]>.4?L:D;if(p.t==='leg')return mixc(L,c,sstep(.4,.62,y));
   if(p.t==='head')return mixc(c,L,sstep(-.02,.05,-(y-S.N[1]+.15*S.hr)+Math.abs(x)*.2));return mixc(mixc(c,D,sstep(.35,.95,n[1])*.85),L,sstep(.2,.7,-n[1]))}},
 goat:{n:'산양',H:.72,L:.62,W:.12,ch:.235,wa:.215,hi:.215,nk:[.28,.25,.125],hr:.115,sn:[.13,.066,.045],lg:.042,tail:[.14,.04,.045,.02,.2],ear:'sd',es:.8,ck:.35,fur:.055,horn:'curl',hoof:1,eye:'#3a2a10',
  c:'#b9ad9b',col(x,y,z,n,p,c,S){if(p.t==='leg')return y<.07?K_:mixc(C('#5b4d40'),c,sstep(.25,.55,y));return mixc(c,C('#7b6d5d'),sstep(.5,.95,n[1])*.8)}},
 arctic:{n:'흰여우',H:.36,L:.4,W:.07,ch:.13,wa:.115,hi:.125,nk:[.15,.16,.085],hr:.093,sn:[.075,.043,.021],lg:.031,tail:[.52,.05,.11,.04,-.2],ear:'pt',es:.75,ck:.65,fur:.046,eye:'#3a6f9c',
  c:'#eef3f7',col(x,y,z,n,p,c,S){if(p.t==='ear'&&n[2]>.4)return C('#cfc4c8');return mixc(c,C('#b9c8d6'),sstep(.2,.9,-n[1])*.5)}},
 leopard:{n:'눈표범',H:.6,L:.74,W:.105,ch:.175,wa:.155,hi:.165,nk:[.13,.25,.12],hr:.13,sn:[.05,.068,.05],lg:.054,tail:[.95,.05,.075,.06,-.5],ear:'rd',es:.7,ck:.5,fur:.036,eye:'#9fc4b0',
  c:'#c9c6c0',col(x,y,z,n,p,c,S){if(p.t==='ear')return n[2]>.4?W_:K_;return mixc(c,W_,sstep(.2,.7,-n[1]))},
  pat:`{vec3 q=vFP*vec3(9.,9.,8.);vec3 i=floor(q);vec3 f=fract(q)-.5-(vec3(fh(i),fh(i+5.),fh(i+9.))-.5)*.35;float d=length(f);float m=smoothstep(.15,.21,d)*(1.-smoothstep(.33,.4,d))*step(.12,fh(i+2.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.04,.045),m*.9);}`},
 bear:{n:'반달곰',H:.86,L:.86,W:.2,ch:.37,wa:.38,hi:.36,nk:[.13,.42,.25],hr:.22,sn:[.15,.105,.06],lg:.1,tail:[.1,.05,.06,.04,-.3],ear:'rd',es:.72,ck:.45,fur:.075,eye:'#1a0d06',
  c:'#2a211e',col(x,y,z,n,p,c,S){if(p.t==='head')return mixc(c,C('#a07c5a'),sstep(S.N[2]+.17,S.N[2]+.27,z));
   const vy=S.ys-.2+Math.abs(x)*.75;if(p.t!=='leg'&&n[2]>.15&&z>S.L*.5&&Math.abs(y-vy)<.055&&Math.abs(x)<.24)return C('#fff1cf');return c}},
 tiger:{n:'호랑이',H:.86,L:1.02,W:.15,ch:.265,wa:.235,hi:.245,nk:[.17,.35,.185],hr:.2,sn:[.08,.1,.075],lg:.08,tail:[1,.05,.055,.045,-.55],ear:'rd',es:.62,ck:.55,fur:.034,eye:'#f0b528',
  c:'#e0761b',col(x,y,z,n,p,c,S){if(p.t==='ear')return n[2]>.4?W_:K_;if(p.t==='tail')return mixc(c,K_,sstep(.88,.95,p.u));if(p.t==='head')return mixc(c,W_,Math.max(sstep(.0,.05,-(y-S.N[1]+.32*S.hr)+Math.abs(x)*.12),sstep(.03,.0,Math.abs(y-S.N[1]-.42*S.hr))*sstep(.02,.05,Math.abs(x))*.9*(z>S.N[2]?1:0)));return mixc(c,W_,sstep(.25,.65,-n[1]))},
  pat:`{float leg=1.-smoothstep(.5,.68,vFP.y);float w=fn(vFP*6.)*2.6;float s=mix(sin(vFP.z*30.+w+sin(vFP.y*12.)*.9),sin(vFP.y*38.+w),leg);float m=smoothstep(.5,.72,s+fn(vFP*13.)*.35-.15)*(1.-smoothstep(.9,1.,vFP.z)*.85);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.013,.012),m);}`},
 gumiho:{n:'구미호',H:.46,L:.5,W:.072,ch:.125,wa:.095,hi:.11,nk:[.22,.17,.072],hr:.093,sn:[.11,.044,.018],lg:.029,tail:[.85,.03,.085,.012,.45],tails:9,ear:'pt',es:1.35,ck:.6,fur:.036,eye:'#ff3b52',glow:1,
  c:'#fdfaff',col(x,y,z,n,p,c,S){const R=C('#d02a48'),B=C('#6fb7ff');if(p.t==='tail')return mixc(c,B,sstep(.65,.98,p.u));if(p.t==='ear')return n[2]>.35?R:mixc(c,R,sstep(.9,1.7,(y-S.N[1])/S.hr));if(p.t==='leg')return mixc(R,c,sstep(.12,.2,y));
   if(p.t==='head'){const ax=Math.abs(x),dy=(y-S.N[1])/S.hr;if(ax<.013&&dy>.35&&dy<.85)return R;if(ax>.04&&Math.abs(dy+.12)<.09&&z>S.N[2])return R}return c}},
};
const _D={};
function quadDesign(k){
  if(_D[k])return _D[k];
  const S=SP[k],H=S.H,L=S.L,W=S.W,zF=L/2,zB=-L/2,ys=S.ys=H*.98,hr=S.hr,lr=S.lg,c=C(S.c);
  const N=S.N=[0,ys+S.nk[0],zF+S.nk[1]],defs=[],p=[],ear=[],dark=[],bone=[];
  const D=(n,q,v)=>defs.push([n,q,v]);
  D('pel',null,[0,ys,zB]);D('che','pel',[0,ys,0]);D('nec','che',[0,ys+S.ch*.25,zF+S.ch*.3]);D('hea','nec',[0,N[1],N[2]]);
  // 몸통
  p.push({a:[0,ys-S.ch*.12,zF+S.ch*.12],b:[0,ys,0],r1:S.ch,r2:S.wa,bn:'che',t:'body'},{a:[0,ys,0],b:[0,ys-.01,zB],r1:S.wa,r2:S.hi,bn:'pel',t:'body'});
  p.push({a:[0,ys+S.ch*.18,zF+S.ch*.25],b:[0,N[1]-hr*.15,N[2]-hr*.35],r1:Math.max(S.nk[2]*1.35,S.ch*.72),r2:S.nk[2],bn:'nec',t:'body'});
  if(S.mane)p.push({a:[0,ys+S.ch*.55,zF*.9],b:[0,ys+S.wa*.4,0],r1:S.ch*.62,r2:S.wa*.7,bn:'che',t:'body',fur:1.7});
  // 머리
  p.push({c:N,r:[hr*.95,hr*.92,hr],bn:'hea',t:'head',fur:.45});
  const sn=S.sn,st=[0,N[1]-hr*.42,N[2]+hr*.72+sn[0]];
  p.push({a:[0,N[1]-hr*.22,N[2]+hr*.5],b:st,r1:sn[1],r2:sn[2],bn:'hea',t:'head',fur:.12,k:hr*.55});
  p.push({a:[0,N[1]-hr*.62,N[2]+hr*.35],b:[0,st[1]-sn[2]*.95,st[2]-sn[0]*.28],r1:sn[1]*.72,r2:sn[2]*.72,bn:'hea',t:'head',fur:.12,k:hr*.2});
  for(const s of [-1,1]){
    p.push({c:[s*hr*.52,N[1]-hr*.32,N[2]+hr*.12],r:[hr*S.ck,hr*.55,hr*.6],bn:'hea',t:'head',fur:.8});
    // 눈썹뼈
    p.push({a:[s*hr*.28,N[1]+hr*.4,N[2]+hr*.72],b:[s*hr*.62,N[1]+hr*.42,N[2]+hr*.42],r1:hr*.15,r2:hr*.15,bn:'hea',t:'head',fur:.2});
    const e=S.es*hr,E={bn:'hea',t:'ear',fur:.4};
    if(S.ear==='pt')ear.push({a:[s*hr*.52,N[1]+hr*.55,N[2]-hr*.12],b:[s*(hr*.62+e*.22),N[1]+hr*.62+e*1.12,N[2]-hr*.12],r1:e*.46,r2:e*.07,fl:[0,0,1,2.6],...E});
    if(S.ear==='lg')ear.push({a:[s*hr*.35,N[1]+hr*.7,N[2]-hr*.25],b:[s*hr*.55,N[1]+hr*1.7,N[2]-hr*.5],r1:e*.26,r2:e*.36,fl:[0,0,1,2.4],...E},{a:[s*hr*.55,N[1]+hr*1.7,N[2]-hr*.5],b:[s*hr*.68,N[1]+hr*2.55,N[2]-hr*.7],r1:e*.36,r2:e*.14,fl:[0,0,1,2.4],...E});
    if(S.ear==='rd')ear.push({c:[s*hr*.72,N[1]+hr*.82,N[2]-hr*.12],r:[e*.5,e*.55,e*.24],...E});
    if(S.ear==='sd')ear.push({a:[s*hr*.6,N[1]+hr*.55,N[2]-hr*.2],b:[s*(hr*.75+e*.95),N[1]+hr*.8,N[2]-hr*.35],r1:e*.26,r2:e*.12,fl:[0,0,1,2.2],...E},{c:[s*(hr*.7+e*.5),N[1]+hr*.7,N[2]-hr*.28],r:[e*.42,e*.27,e*.12],...E});
  }
  // 다리
  for(const [q,s] of [['L',1],['R',-1]]){
    const w=s*W,leg={t:'leg'};
    const f=[[w*.9,ys-S.ch*.35,zF],[w,.56*H,zF-.07*H],[w,.25*H,zF+.01*H],[w,lr*.95,zF+.015*H]];
    D('F'+q+'u','che',f[0]);D('F'+q+'l','F'+q+'u',f[1]);D('F'+q+'p','F'+q+'l',f[2]);
    p.push({a:f[0],b:f[1],r1:lr*2.1,r2:lr*1.25,bn:'F'+q+'u',t:'body',fur:.7},{a:f[1],b:f[2],r1:lr*1.2,r2:lr*.82,bn:'F'+q+'l',fur:.35,...leg},{a:f[2],b:f[3],r1:lr*.82,r2:lr*.9,bn:'F'+q+'p',fur:.2,...leg});
    const b=[[w*.85,ys-S.hi*.15,zB],[w*1.08,.57*H,zB+.14*H],[w,.29*H,zB-.13*H],[w,lr*.95,zB-.06*H]];
    D('B'+q+'u','pel',b[0]);D('B'+q+'l','B'+q+'u',b[1]);D('B'+q+'p','B'+q+'l',b[2]);
    p.push({a:b[0],b:b[1],r1:lr*2.7,r2:lr*1.65,bn:'B'+q+'u',t:'body',fur:.8},{a:b[1],b:b[2],r1:lr*1.5,r2:lr*.85,bn:'B'+q+'l',fur:.4,...leg},{a:b[2],b:b[3],r1:lr*.85,r2:lr*.9,bn:'B'+q+'p',fur:.2,...leg});
    for(const [P3,bn] of [[f[3],'F'+q+'p'],[b[3],'B'+q+'p']]){
      if(S.hoof)p.push({a:[P3[0]-lr*.35,lr*.5,P3[2]+lr*.5],b:[P3[0]-lr*.35,lr*.45,P3[2]+lr*1.3],r1:lr*.62,r2:lr*.4,bn,fur:0,k:lr*.4,...leg},{a:[P3[0]+lr*.35,lr*.5,P3[2]+lr*.5],b:[P3[0]+lr*.35,lr*.45,P3[2]+lr*1.3],r1:lr*.62,r2:lr*.4,bn,fur:0,k:lr*.4,...leg});
      else for(const x of [-.6,0,.6])p.push({c:[P3[0]+x*lr,lr*.62,P3[2]+lr*(1.35-Math.abs(x)*.4)],r:[lr*.48,lr*.6,lr*.8],bn,fur:.12,k:lr*.45,...leg});
    }
  }
  // 꼬리
  const T=S.tail,nt=S.tails||1;S.tb=[];
  for(let i=0;i<nt;i++){
    const u=nt>1?(i/(nt-1)-.5)*2:0,az=u*1.25,pts=[[0,ys+S.hi*.4,zB-S.hi*.7]];let an=T[4]+(nt>1?(1-Math.abs(u))*.55:0);
    for(let j=1;j<=6;j++){const q=pts[j-1],l=T[0]/6;pts.push([q[0]+Math.sin(az)*Math.cos(an)*l,q[1]+Math.sin(an)*l,q[2]-Math.cos(az)*Math.cos(an)*l]);an+=nt>1?.13:(T[4]<-.3&&T[0]>.7?(j>2?.38:-.12):.05)}
    const names=['t'+i+'a','t'+i+'b','t'+i+'c'];S.tb.push(names);
    D(names[0],'pel',pts[0]);D(names[1],names[0],pts[2]);D(names[2],names[1],pts[4]);
    const R=v=>v<.55?lerp(T[1],T[2],sstep(0,.55,v)):lerp(T[2],T[3],sstep(.55,1,v));
    for(let j=0;j<6;j++)p.push({a:pts[j],b:pts[j+1],r1:R(j/6),r2:R((j+1)/6),bn:names[j>>1],t:'tail',u:(j+.6)/6,fur:T[2]>.06?1.5:.5,k:.03});
  }
  // 뿔·엄니
  const B=(a,b,r1,r2,col)=>bone.push({a,b,r1,r2,bn:'hea',col:C(col)});
  for(const s of [-1,1]){
    if(S.horn==='antler'){const q=(x,y,z)=>[s*x,N[1]+y,N[2]+z];
      const a=q(.05,.09,-.03),b=q(.13,.28,-.12),d=q(.25,.46,-.1),e=q(.24,.68,.02);B(a,b,.02,.016,'#7a5a3c');B(b,d,.016,.014,'#8b6a48');B(d,e,.014,.006,'#d8c3a0');
      B(q(.075,.14,-.05),q(.1,.25,.1),.013,.005,'#c9b08a');B(b,q(.15,.4,.04),.013,.005,'#c9b08a');B(d,q(.37,.6,-.14),.012,.005,'#d8c3a0')}
    if(S.horn==='curl'){let q=[s*.045,N[1]+.09,N[2]-.02];for(let i=0;i<9;i++){const a=1.25+i*.33,r=.075,n=[q[0]+s*.012,q[1]+Math.sin(a)*r,q[2]+Math.cos(a)*r-.0];B(q,n,.034-i*.0032,.031-i*.0032,i%2?'#6b5a45':'#8d7a60');q=n}}
    if(S.horn==='tusk'){const a=[s*.075,N[1]-.12,N[2]+.27],b=[s*.125,N[1]-.07,N[2]+.31],d=[s*.13,N[1]+.03,N[2]+.31];B(a,b,.02,.016,'#f3e8cf');B(b,d,.016,.004,'#fffaf0')}
  }
  if(S.spike)for(let i=0;i<7;i++){const f=i/6,z=lerp(zF*1.1,zB*1.1,f),y=ys+lerp(S.ch,S.hi,f)*(S.mane?1.05:.8),l=S.ch*(.95-.35*Math.abs(f-.35));for(const x of (S.mane?[-.45,0,.45]:[0]))bone.push({a:[x*S.ch,y-Math.abs(x)*S.ch*.35,z],b:[x*S.ch*2,y+l*(1-Math.abs(x)*.4),z-l*.55],r1:S.ch*.13,r2:.004,bn:z>0?'che':'pel',col:C(S.spike)})}
  // 코
  dark.push({c:[0,st[1]+sn[2]*.45,st[2]+sn[2]*.62],r:S.horn==='tusk'?[sn[2]*.95,sn[2]*.9,sn[2]*.35]:[sn[2]*.72,sn[2]*.55,sn[2]*.5],bn:'hea',col:S.horn==='tusk'?C('#a5796b'):C('#120d0d')});
  const bi={};defs.forEach((d,i)=>bi[d[0]]=i);
  const sz=Math.max(L+S.ch*2,H*1.2),h=sz/(LOWQ?42:58),w=S.ch*.35;
  const colf=(x,y,z,n,q,b)=>S.col(x,y,z,n,q,b,S);
  const furry=[meshPart({p,h,k:S.ch*.34,col:c,w},bi,colf),meshPart({p:ear,h:hr*.115,k:hr*.1,col:c,w},bi,colf)];
  const parts=[{geo:toGeo(furry),mat:{pat:S.pat,dens:3.2/S.fur}}];
  if(!LOWQ)parts.push({geo:toGeo(furry,7),fur:1,mat:{pat:S.pat,fur:S.fur,dens:Math.max(48,2.9/S.fur+20)}});
  parts.push({geo:toGeo([meshPart({p:dark,h:sn[2]*.2,k:.004,col:K_,w,raw:1},bi)]),mat:{rough:.3,noise:0}});
  if(bone.length)parts.push({geo:toGeo([meshPart({p:bone,h:.0085,k:.012,col:W_,w,raw:1},bi)]),mat:{rough:.5,noise:.3,dens:60}});
  const er=hr*(S.H<.5?.2:.17),rigid=[{bn:'hea',make(){
    const g=new THREE.Group();
    for(const s of [-1,1]){const e=new THREE.Group(),dx=.5,dy=.14,dz=.82;e.position.set(s*dx*hr*.98,dy*hr,dz*hr*.98);
      const m=new THREE.Mesh(EYEG,new THREE.MeshStandardMaterial({color:0x0b0706,roughness:.08}));m.scale.setScalar(er*1.12);
      const i=new THREE.Mesh(EYEG,new THREE.MeshStandardMaterial({color:S.eye,roughness:.12,emissive:S.eye,emissiveIntensity:S.glow?1.4:.25}));i.scale.setScalar(er*.93);i.position.set(s*er*.16,0,er*.3);
      const u=new THREE.Mesh(EYEG,new THREE.MeshBasicMaterial({color:0x050303}));u.scale.set(er*.42,er*.6,er*.4);u.position.set(s*er*.36,0,er*.92);
      const l=new THREE.Mesh(EYEG,new THREE.MeshBasicMaterial({color:0xffffff}));l.scale.setScalar(er*.2);l.position.set(s*er*.3+er*.22,er*.42,er*1.12);
      e.add(m,i,u,l);g.add(e)}
    return g}}];
  return _D[k]={defs,parts,rigid,S,k};
}
const EYEG=new THREE.SphereGeometry(1,14,10);
function makeAnimal(k){const m=instance(design(k));m.S=SP[k];return m}
// 움직임
function animAnimal(m,dt,v){
  if(m.S.kind)return animMon(m,dt,v);
  const B=m.B,S=m.S;m.t+=dt;m.sp=lerp(m.sp,v,Math.min(1,dt*9));
  const stride=S.H*2.1+.12,run=clamp((m.sp-S.H*3.2)/(S.H*4),0,1),A=clamp(m.sp/(S.H*3.2),0,1)*(.45+.4*run);
  m.ph+=dt*m.sp/stride*Math.PI*(1.35-.45*run);
  const ph=m.ph,d=m.dead,e=m.eat,at=m.atk;
  const leg=(n,o,front)=>{const a=ph+o,s=Math.sin(a),c=Math.max(0,Math.cos(a)),u=B[n+'u'],l=B[n+'l'],p=B[n+'p'];
    u.rotation.x=-s*A*(1-d)+(front?-.5:.45)*d*.7-(front?at*.9:-at*.25);
    l.rotation.x=(c*A*(front?1.15:1))*(1-d)+(front?.5:.2)*d+(front?at*.4:0);
    p.rotation.x=(front?c*A*.9:-c*A*.55)*(1-d);const w=(m.low||0)*(1-d);u.rotation.x+=w*(front?.62:-.5);l.rotation.x+=w*(front?-1.05:.95);p.rotation.x+=w*(front?.42:-.45)};
  const P=Math.PI;
  leg('FL',0,1);leg('FR',lerp(P,.7,run),1);leg('BL',lerp(P,P*.92,run),0);leg('BR',lerp(0,P*.92+.6,run),0);
  const br=Math.sin(m.t*2.1)*.012,gal=Math.sin(ph)*run*.16;
  B.pel.position.y=S.ys+Math.abs(Math.sin(ph))*A*S.H*(.05+.12*run)*(1-d)-at*S.H*.05-m.rest*S.H*.06-(m.low||0)*S.H*.17;
  B.pel.rotation.x=gal-at*.12;B.che.rotation.x=-gal*1.7+br+at*.1;
  const look=Math.sin(m.t*.43)*Math.sin(m.t*.91)*.55*(1-Math.min(1,m.sp))*(1-e);
  B.nec.rotation.x=e*(S.H>.6?1.35:.95)-m.al*.22+gal*.8+at*.25+run*.12+m.rest*.35+(m.low||0)*.45;B.nec.rotation.y=look*.5;
  B.hea.rotation.x=-(m.low||0)*.35+e*(.1+Math.sin(m.t*7)*.06)-gal*.5-at*.45+br*2+m.rest*.1+(m.rest?Math.sin(m.t*8)*.05:0);B.hea.rotation.y=look*.6;
  const T=S.tb;for(let i=0;i<T.length;i++){const w=Math.sin(m.t*(2+run*3)+i*.8)*(T.length>1?.14:.22),up=run*.35*(S.tail[4]<0?1:0)+(T.length>1?Math.sin(m.t*1.3+i)*.06:0);
    B[T[i][0]].rotation.set(up,w,0);B[T[i][1]].rotation.set(up*.4,w*1.2,0);B[T[i][2]].rotation.set(0,w*1.4,0)}
}

