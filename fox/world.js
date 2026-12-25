// 자연: 땅, 풀, 나무, 바위, 물, 하늘, 날씨
const SIZE=300,GN_=256,RMAX=112;
const REG=[
 {n:'푸른 숲',sub:'햇살 좋은 초보 사냥터',lv:[1,3],seed:11,amp:7,g:['#7da247','#5c8636'],d:'#8a6d47',r:'#8b8a80',gr:['#3f6a22','#a3c85a'],fl:['#ffffff','#ffd84a','#e87fb0'],
  sky:['#3f86cf','#cfe6ef'],fog:'#c3dbe0',fd:[45,175],sun:'#fff0cf',si:3.3,sd:[.5,.75,-.42],amb:['#bcdcff','#7c8a4a',1.25],leaf:['#5f9a35','#78ad3e','#4a8432'],pine:'#3f6e3c',mix:.3,trees:210,part:0,water:'#3f8f9c'},
 {n:'단풍 계곡',sub:'그림자 늑대와 도깨비가 떠도는 곳',lv:[5,7],seed:47,amp:12,g:['#a89048','#8a7a3a'],d:'#8c5a34',r:'#8d7d70',gr:['#7a6426','#d9b85a'],fl:['#ff8a3a','#ffe07a','#d94a2a'],
  sky:['#5f8fc0','#fbe2bd'],fog:'#ecd3b0',fd:[40,165],sun:'#ffcf8a',si:3.6,sd:[.72,.42,-.5],amb:['#ffe6c8','#8a6540',1.15],leaf:['#e0541f','#f0922a','#e8b83a','#c23a22'],pine:'#5a6a34',mix:.12,trees:230,part:1,water:'#4a8590'},
 {n:'설산',sub:'예티의 발자국이 찍힌 산',lv:[9,11],seed:83,amp:17,g:['#eef3f8','#dbe6ef'],d:'#c3cfda',r:'#76818e',gr:['#a9b38f','#eef4ee'],fl:['#ffffff','#cfe4ff','#ffffff'],gs:.4,snow:1,
  sky:['#6f9ccb','#e6eff6'],fog:'#dbe7f0',fd:[32,140],sun:'#fff4e6',si:2.7,sd:[-.55,.55,-.5],amb:['#d3e6ff','#aebccb',1.2],leaf:['#c9d6d8'],pine:'#4e7464',mix:1,trees:200,part:2,water:'#8fc4dc'},
 {n:'달빛 고원',sub:'어둠에 물든 구미호의 땅',lv:[13,16],seed:129,amp:10,g:['#4d7a78','#3c6070'],d:'#5b5a78',r:'#6b6f8e',gr:['#22505c','#7ec4b4'],fl:['#9fd0ff','#e6b8ff','#ffffff'],night:1,
  sky:['#0b1436','#3e4c8c'],fog:'#37477a',fd:[34,150],sun:'#bcd0ff',si:2.5,sd:[-.4,.7,-.6],amb:['#8aa4ff','#3c4a78',1.7],leaf:['#e29ac4','#c987cf','#f2b8d2'],pine:'#35606a',mix:.35,trees:190,part:3,water:'#4a6fc0'},
];
function rng(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
function noise2(seed){
  const h=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+seed*1274126177|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967295};
  const N=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v)};
  return(x,y,o=4)=>{let a=.5,s=0,t=0;for(let i=0;i<o;i++){s+=a*N(x,y);t+=a;a*=.5;x=x*2.03+17;y=y*2.03+9}return s/t};
}
const UT={value:0};
// 잎·풀 공통: 뒷면 법선 뒤집힘을 막고 바람에 흔들리게
function leafMat(o,amp){
  const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true,...o});
  m.onBeforeCompile=s=>{s.uniforms.uT=UT;
    s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    #ifdef USE_INSTANCING
    vec3 ip=instanceMatrix[3].xyz;transformed+=vec3(sin(uT*1.3+ip.x+position.y*.8),sin(uT*2.1+ip.z+position.x)*.4,cos(uT*1.1+ip.z+position.y*.7))*${amp.toFixed(3)}*clamp(position.y*.25,0.,1.5);
    #endif`);
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;');
  };
  m.customProgramCacheKey=()=>'leaf'+amp;return m;
}
function cvs(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
let _lt,_pt={};
function leafTex(){return _lt=_lt||cvs(256,256,(g,w)=>{const r=rng(5);for(let i=0;i<150;i++){const a=r()*6.28,d=Math.sqrt(r())*w*.4,x=w/2+Math.cos(a)*d,y=w/2+Math.sin(a)*d,l=150+r()*105|0;g.save();g.translate(x,y);g.rotate(r()*6.28);g.fillStyle=`rgb(${l},${l},${l})`;g.beginPath();g.moveTo(-17,0);g.quadraticCurveTo(-2,-12,17,0);g.quadraticCurveTo(-2,12,-17,0);g.fill();g.strokeStyle=`rgba(90,90,90,.5)`;g.lineWidth=1;g.beginPath();g.moveTo(-15,0);g.lineTo(14,0);g.stroke();g.restore()}})}
function pineTex(snow){return _pt[snow]=_pt[snow]||cvs(256,256,(g,w)=>{const r=rng(9);g.lineCap='round';g.strokeStyle='#5a4632';g.lineWidth=5;g.beginPath();g.moveTo(w/2,w);g.lineTo(w/2,18);g.stroke();
  for(let y=w;y>10;y-=3){const l=(18+(y/w)*96)*(.75+r()*.35);for(const s of [-1,1]){const v=130+r()*110|0,sn=snow&&r()<.5;g.strokeStyle=sn?`rgb(${238+r()*17|0},250,255)`:`rgb(${v*.95|0},${v},${v*.9|0})`;g.lineWidth=sn?5:3.4;g.beginPath();g.moveTo(w/2,y);g.quadraticCurveTo(w/2+s*l*.55,y-14,w/2+s*l,y-22-r()*16);g.stroke()}}})}
function geoFrom(p,n,u,c,i){const g=new THREE.BufferGeometry(),F=(k,a,s)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));F('position',p,3);F('normal',n,3);F('uv',u,2);F('color',c,3);g.setIndex(i);return g}
function crownGeo(seed,low,bush){
  const r=rng(seed),p=[],n=[],u=[],c=[],ix=[],v=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler();
  const bl=bush?[[0,.45,0,.75],[.55,.35,.2,.55],[-.5,.35,-.2,.6]]:[[0,5.6,0,1.7],[1.35,4.7,.4,1.35],[-1.25,4.8,-.5,1.4],[.2,4.6,-1.35,1.3],[-.3,4.4,1.4,1.25],[.3,6.7,.2,1.15]];
  const cy=bush?.2:4.9;
  for(const b of bl){const m=(bush?16:low?14:27);for(let i=0;i<m;i++){
    const a=r()*6.28,z=r()*2-1,s=Math.sqrt(1-z*z),R=b[3]*(.55+.45*Math.sqrt(r())),x=b[0]+Math.cos(a)*s*R,y=b[1]+z*R*.82,w=b[2]+Math.sin(a)*s*R,sz=(bush?.42:low?.95:.78)*(.8+r()*.5);
    q.setFromEuler(e.set(r()*6.28,r()*6.28,r()*6.28));const k=p.length/3,sh=clamp(.55+.5*((y-cy)/(bush?.9:2.4)+.4)+(R/b[3]-.8)*.5,.42,1.08);
    for(const [X,Y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){v.set(X*sz,Y*sz,0).applyQuaternion(q);p.push(x+v.x,y+v.y,w+v.z);const N=new THREE.Vector3(x-b[0]*.4,y-cy+.6,w-b[2]*.4).normalize();n.push(N.x,N.y,N.z);u.push((X+1)/2,(Y+1)/2);c.push(sh,sh,sh)}
    ix.push(k,k+1,k+2,k,k+2,k+3)}}
  return geoFrom(p,n,u,c,ix);
}
function pineGeo(seed){
  const r=rng(seed),p=[],n=[],u=[],c=[],ix=[],T=9;
  for(let t=0;t<T;t++){const f=t/(T-1),y=1.5+f*6.2,L=lerp(2.45,.55,Math.pow(f,.85)),m=Math.round(lerp(11,6,f));
    for(let i=0;i<m;i++){const a=(i+r()*.5)/m*6.28+t*.7,dr=.32+r()*.18,ca=Math.cos(a),sa=Math.sin(a),k=p.length/3,wd=L*.42,y0=y+r()*.2;
      for(const [s,d] of [[-1,0],[1,0],[1,1],[-1,1]]){const D=d*L;p.push(ca*D-sa*s*wd,y0-D*dr-(s*s*.12*L),sa*D+ca*s*wd);const N=new THREE.Vector3(ca*.8,.65,sa*.8).normalize();n.push(N.x,N.y,N.z);u.push((s+1)/2,d);const q=.45+.65*d*(.8+.2*f);c.push(q,q,q)}
      ix.push(k,k+1,k+2,k,k+2,k+3)}}
  return geoFrom(p,n,u,c,ix);
}
function trunkGeo(seed,h,r0,r1,branches){
  const r=rng(seed),p=[],n=[],u=[],c=[],ix=[];
  const tube=(pts,rs,seg)=>{const b=p.length/3;pts.forEach((q,i)=>{for(let s=0;s<=seg;s++){const a=s/seg*6.283,w=1+.14*Math.sin(a*5+i)+.06*Math.sin(a*9);const R=rs[i]*w;p.push(q[0]+Math.cos(a)*R,q[1],q[2]+Math.sin(a)*R);n.push(Math.cos(a),.1,Math.sin(a));u.push(s/seg,i);const k=.72+.28*Math.sin(a*5+i)+.0;c.push(k,k,k)}});
    for(let i=0;i<pts.length-1;i++)for(let s=0;s<seg;s++){const a=b+i*(seg+1)+s,d=a+seg+1;ix.push(a,d,a+1,a+1,d,d+1)}};
  const pts=[],rs=[];for(let i=0;i<=7;i++){const f=i/7;pts.push([Math.sin(f*3+seed)*.18*f,-.5+f*(h+.5),Math.cos(f*2.4+seed)*.15*f]);rs.push(lerp(r0,r1,f)*(i===0?1.9:i===1?1.2:1))}tube(pts,rs,12);
  if(branches)for(let i=0;i<5;i++){const a=i*1.3+r(),y=h*(.55+.08*i);tube([[0,y,0],[Math.cos(a)*.6,y+.55,Math.sin(a)*.6],[Math.cos(a)*1.3,y+1.3,Math.sin(a)*1.3]],[r1*.8,r1*.55,r1*.2],6)}
  return geoFrom(p,n,u,c,ix);
}
function rockGeo(seed){const g=new THREE.IcosahedronGeometry(1,4),N=noise2(seed),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.68+.55*N(x*1.4+z+5,y*1.5-z+3,3)-.08*Math.round(N(x*2.5+3,z*2.5+y,1)*3);p.setXYZ(i,x*k*1.15,y*k*.82,z*k)}g.computeVertexNormals();return g}

function buildWorld(ri){
  const Q=REG[ri],g=new THREE.Group(),rs=rng(Q.seed*977),nz=noise2(Q.seed),H=new Float32Array((GN_+1)**2),W1=GN_+1;
  const lake=[lerp(35,55,rs()),lerp(-50,40,rs()),17+rs()*7],WY=-1.1;
  const hf=(x,z)=>{
    const r=Math.hypot(x,z);let h=1.6+(nz(x*.013+40,z*.013+40,5)*2-1)*Q.amp+(nz(x*.06,z*.06,3)-.5)*1.4;
    h=Math.max(h,-.35+(nz(x*.05,z*.05,2)-.5)*.5);h=lerp(.8,h,sstep(9,26,r));
    const dl=Math.hypot(x-lake[0],z-lake[1])+(nz(x*.05+9,z*.05,2)-.5)*9;h=lerp(-2.6,h,sstep(lake[2]*.55,lake[2]*1.5,dl));
    if(r>100)h+=sstep(100,146,r)*(9+nz(x*.022+7,z*.022,4)*(Q.snow?46:30));
    return h};
  for(let j=0;j<W1;j++)for(let i=0;i<W1;i++)H[i+j*W1]=hf((i/GN_-.5)*SIZE,(j/GN_-.5)*SIZE);
  const height=(x,z)=>{const u=clamp((x/SIZE+.5)*GN_,0,GN_-1e-3),v=clamp((z/SIZE+.5)*GN_,0,GN_-1e-3),i=u|0,j=v|0,a=u-i,b=v-j,k=i+j*W1;return lerp(lerp(H[k],H[k+1],a),lerp(H[k+W1],H[k+W1+1],a),b)};
  const slope=(x,z)=>Math.hypot(height(x+.8,z)-height(x-.8,z),height(x,z+.8)-height(x,z-.8))/1.6;
  const path=(x,z)=>{const a=Math.atan2(z,x),r=Math.hypot(x,z);let m=1-sstep(4,9,r);for(let i=0;i<3;i++){const t=i*2.1+Q.seed+Math.sin(r*.05+i)*.5;const d=Math.abs(Math.atan2(Math.sin(a-t),Math.cos(a-t)))*r;if(r<85)m=Math.max(m,(1-sstep(.9,2.4,d+(nz(x*.3,z*.3,2)-.5)*2))*(1-sstep(65,85,r)))}return m};
  // 땅
  const pos=new Float32Array(W1*W1*3),col=new Float32Array(W1*W1*3),idx=[],tx=new Uint16Array(W1*W1*4),hF=THREE.DataUtils.toHalfFloat;
  const c1=C(Q.g[0]),c2=C(Q.g[1]),cd=C(Q.d),cr=C(Q.r),cs=C('#c9b98f'),cw=C('#f4f8fc');
  for(let j=0;j<W1;j++)for(let i=0;i<W1;i++){const k=i+j*W1,x=(i/GN_-.5)*SIZE,z=(j/GN_-.5)*SIZE,h=H[k],s=slope(x,z),pt=path(x,z);
    pos[k*3]=x;pos[k*3+1]=h;pos[k*3+2]=z;
    let c=mixc(c1,c2,nz(x*.07,z*.07,3));const rk=sstep(.62,1,s);c=mixc(c,cd,pt*.85);c=mixc(c,cr,rk);const sh=1-sstep(WY+.1,WY+.9,h);c=mixc(c,Q.snow?C('#9fb4c4'):cs,sh);if(Q.snow&&s<.9)c=mixc(c,cw,.4*(1-sh));if(!Q.snow&&!Q.night&&h>22)c=mixc(c,cr,.6);
    col.set(c,k*3);tx[k*4]=hF(h);tx[k*4+1]=hF((1-rk)*(1-pt)*(1-sh)*(Q.gs||1)*sstep(.2,.45,nz(x*.05+70,z*.05,2)+.1));tx[k*4+2]=hF(nz(x*.05+3,z*.05+8,2));tx[k*4+3]=hF(1)}
  for(let j=0;j<GN_;j++)for(let i=0;i<GN_;i++){const a=i+j*W1;idx.push(a,a+W1,a+1,a+1,a+W1,a+W1+1)}
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(pos,3));tg.setAttribute('color',new THREE.BufferAttribute(col,3));tg.setIndex(idx);tg.computeVertexNormals();
  const tm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:Q.snow?.75:.97});
  tm.onBeforeCompile=s=>{s.vertexShader='varying vec3 vWP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=position;');
    s.fragmentShader='varying vec3 vWP;\n'+GN+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float d1=fn(vWP*vec3(1.1,1.1,1.1)),d2=fn(vWP*5.),d3=fn(vWP*23.);diffuseColor.rgb*=.72+.24*d1+.2*d2+.16*d3;`)};
  const ter=new THREE.Mesh(tg,tm);ter.receiveShadow=true;g.add(ter);
  // 풀
  const ht=new THREE.DataTexture(tx,W1,W1,THREE.RGBAFormat,THREE.HalfFloatType);ht.magFilter=ht.minFilter=THREE.LinearFilter;ht.needsUpdate=true;
  const gp=[],gi=[],R2=rng(3);for(let b=0;b<6;b++){const a=R2()*6.28,o=R2()*.16,ox=Math.cos(a)*o,oz=Math.sin(a)*o,d=R2()*6.28,dx=Math.cos(d),dz=Math.sin(d),h=.34+R2()*.3,l=.1+R2()*.14,w=.017,k=gp.length/3;
    for(const [f,ww] of [[0,1],[.5,.8]])for(const s of [-1,1])gp.push(ox-dz*w*ww*s+dx*l*f*f,h*f,oz+dx*w*ww*s+dz*l*f*f);gp.push(ox+dx*l,h,oz+dz*l);gi.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)}
  const gg=new THREE.InstancedBufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(gp,3));gg.setAttribute('normal',new THREE.Float32BufferAttribute(gp.map((_,i)=>i%3===1?1:0),3));gg.setIndex(gi);
  const gN=LOWQ?7000:26000,gR=LOWQ?22:36,ao=new Float32Array(gN*4);for(let i=0;i<gN;i++){ao[i*4]=Math.random()*gR*2;ao[i*4+1]=Math.random()*gR*2;ao[i*4+2]=Math.random();ao[i*4+3]=Math.random()}
  gg.setAttribute('aO',new THREE.InstancedBufferAttribute(ao,4));gg.instanceCount=gN;
  const gu={uC:{value:new THREE.Vector2()},uR:{value:gR},uH:{value:ht},uT:UT,uA:{value:new THREE.Color(Q.gr[0])},uB:{value:new THREE.Color(Q.gr[1])},uF:{value:Q.fl.map(c=>new THREE.Color(c))}};
  const gm=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
  gm.onBeforeCompile=s=>{Object.assign(s.uniforms,gu);
    s.vertexShader='attribute vec4 aO;uniform vec2 uC;uniform float uR,uT;uniform sampler2D uH;varying vec3 vG;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      vec2 w_=uC+mod(aO.xy-uC+uR,2.*uR)-uR;vec4 hh=texture2D(uH,((w_/${SIZE.toFixed(1)}+.5)*${GN_.toFixed(1)}+.5)/${W1.toFixed(1)});
      float ds=length(w_-uC),sc=hh.g*(1.-smoothstep(.62,.98,ds/uR))*(.55+.75*aO.z)*(.7+.6*hh.b);if(hh.g<.25)sc=0.;
      float a_=aO.w*6.283,ca=cos(a_),sa=sin(a_);vec3 q_=position;float fl_=step(.955,aO.z)*step(.45,position.y);
      q_.xz*=1.+fl_*.6;vec3 transformed=vec3(q_.x*ca-q_.z*sa,q_.y,q_.x*sa+q_.z*ca)*vec3(1.5,1.,1.5)*sc;
      float hy=position.y*position.y*sc;transformed.xz+=vec2(sin(uT*1.7+w_.x*.35+w_.y*.2),cos(uT*1.3+w_.y*.4))*hy*.38;
      vec2 pd=w_-uC;transformed.xz+=normalize(pd+.001)*(1.-smoothstep(.2,.9,ds))*hy*1.6;transformed.y*=1.-.6*(1.-smoothstep(.1,.7,ds));
      transformed+=vec3(w_.x,hh.r-.03,w_.y);vG=vec3(clamp(position.y*1.8,0.,1.),fract(aO.z*977.),fl_);`);
    s.fragmentShader='varying vec3 vG;uniform vec3 uA,uB,uF[3];\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=mix(uA*.75,uB,vG.x*(.7+.3*vG.y));vec3 fc=vG.y<.33?uF[0]:vG.y<.66?uF[1]:uF[2];diffuseColor.rgb=mix(diffuseColor.rgb,fc*1.25,step(.5,vG.z));').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;')};
  const gr=new THREE.Mesh(gg,gm);gr.frustumCulled=false;gr.receiveShadow=true;g.add(gr);
  // 나무·바위·덤불
  const trees=[],rocks=[],bushes=[],free=(x,z,r)=>Math.hypot(x,z)>15&&height(x,z)>WY+.5&&slope(x,z)<.75&&path(x,z)<.2&&trees.every(t=>Math.hypot(t.x-x,t.z-z)>r)&&rocks.every(t=>Math.hypot(t.x-x,t.z-z)>t.r+1.2);
  const put=(n,mk)=>{let i=0,t=0;while(i<n&&t++<n*14){const a=rs()*6.28,r=Math.sqrt(rs())*125,x=Math.cos(a)*r,z=Math.sin(a)*r;if(mk(x,z))i++}};
  put(46,(x,z)=>{const s=.5+rs()*rs()*2.6;if(!free(x,z,2))return;rocks.push({x,z,r:s*.95,s,h:height(x,z)+s*.55});return 1});
  put(Q.trees,(x,z)=>{const d=nz(x*.025+20,z*.025+11,2);if(d<.42&&rs()>.2||!free(x,z,3.1))return;const pine=rs()<Q.mix;trees.push({x,z,s:.8+rs()*.55,pine,v:rs()*2|0,r:pine?.3:.34,a:rs()*6.28,c:rs()});return 1});
  put(75,(x,z)=>{if(!free(x,z,1.8))return;bushes.push({x,z,s:.9+rs()*.7,a:rs()*6.28,c:rs()});return 1});
  const M=new THREE.Matrix4(),qt=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),cl=new THREE.Color();
  const inst=(geo,mat,L,f,shadow=true)=>{if(!L.length)return;const m=new THREE.InstancedMesh(geo,mat,L.length);L.forEach((t,i)=>f(m,t,i));m.castShadow=shadow;m.receiveShadow=true;m.frustumCulled=false;g.add(m)};
  const place=(m,t,i,sy=1,dy=0)=>m.setMatrixAt(i,M.compose(new THREE.Vector3(t.x,height(t.x,t.z)+dy,t.z),qt.setFromAxisAngle(up,t.a),new THREE.Vector3(t.s,t.s*sy,t.s)));
  const bark=new THREE.MeshStandardMaterial({color:Q.night?0x6b5f78:Q.snow?0x6d5e55:0x7a5a40,vertexColors:true,roughness:.95});
  const lm=leafMat({map:leafTex(),alphaTest:.35},.05),pm=leafMat({map:pineTex(Q.snow?1:0),alphaTest:.3},.035);
  for(const v of [0,1]){
    const A=trees.filter(t=>!t.pine&&t.v===v),B=trees.filter(t=>t.pine&&t.v===v);
    inst(trunkGeo(v+3,4.6,.3,.15,1),bark,A,(m,t,i)=>place(m,t,i));
    inst(crownGeo(v+21,LOWQ),lm,A,(m,t,i)=>{place(m,t,i);m.setColorAt(i,cl.set(Q.leaf[Math.floor(t.c*Q.leaf.length)]).multiplyScalar(1.1+.5*((t.c*7)%1)))});
    inst(trunkGeo(v+8,7.6,.27,.05,0),bark,B,(m,t,i)=>place(m,t,i));
    inst(pineGeo(v+31),pm,B,(m,t,i)=>{place(m,t,i);m.setColorAt(i,cl.set(Q.pine).multiplyScalar(1.35+.5*t.c))});
  }
  inst(crownGeo(77,LOWQ,1),leafMat({map:leafTex(),alphaTest:.35},.02),bushes,(m,t,i)=>{place(m,t,i);m.setColorAt(i,cl.set(Q.snow?'#c4d4d6':t.c<.5?Q.leaf[0]:Q.gr[1]).multiplyScalar(1))},!LOWQ);
  const rm=new THREE.MeshStandardMaterial({color:Q.r,roughness:.92});
  rm.onBeforeCompile=s=>{s.vertexShader='varying vec3 vWP;varying float vU;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=position;vU=normal.y;');s.fragmentShader='varying vec3 vWP;varying float vU;\n'+GN+s.fragmentShader.replace('#include <color_fragment>',`float r1=fn(vWP*3.),r2=fn(vWP*14.);diffuseColor.rgb*=.62+.4*r1+.35*r2;diffuseColor.rgb=mix(diffuseColor.rgb,${Q.snow?'vec3(.92,.95,1.)':`vec3(${c2.map(v=>(v*.8).toFixed(3)).join(',')})`},smoothstep(.45,.8,vU+r1*.3-.1));`)};
  for(const v of [0,1])inst(rockGeo(v+Q.seed),rm,rocks.filter((_,i)=>i%2===v),(m,t,i)=>{t.a=t.x;place(m,t,i,1,t.s*.18)});
  // 물
  const wm=new THREE.MeshStandardMaterial({color:Q.water,roughness:.12,metalness:.1,transparent:true,opacity:.82});
  wm.onBeforeCompile=s=>{s.uniforms.uT=UT;s.uniforms.uS={value:new THREE.Color(Q.sky[1])};s.vertexShader='varying vec3 vWP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader='varying vec3 vWP;uniform float uT;uniform vec3 uS;\n'+GN+s.fragmentShader.replace('#include <normal_fragment_maps>',`vec2 e=vec2(.12,0.);
      #define WH(p) (fn(vec3((p)*.9,uT*.55))+.5*fn(vec3((p)*2.3+uT*.3,uT*.8)))
      vec2 wp=vWP.xz;float h0=WH(wp);vec3 wn=normalize(vec3((h0-WH(wp+e.xy))*1.1,1.,(h0-WH(wp+e.yx))*1.1));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`)
      .replace('#include <opaque_fragment>',`float fr=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);outgoingLight=mix(outgoingLight,uS*${Q.night?'1.4':'1.'},fr*.75);diffuseColor.a=mix(.72,.96,fr);\n#include <opaque_fragment>`)};
  const wt=new THREE.Mesh(new THREE.PlaneGeometry(lake[2]*4.4,lake[2]*4.4).rotateX(-Math.PI/2),wm);wt.position.set(lake[0],WY,lake[1]);g.add(wt);
  // 하늘
  const sd=new THREE.Vector3(...Q.sd).normalize();
  const sm=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{uT:UT,a:{value:new THREE.Color(Q.sky[0])},b:{value:new THREE.Color(Q.sky[1])},f:{value:new THREE.Color(Q.fog)},s:{value:sd},c:{value:new THREE.Color(Q.sun)}},
    vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 v;uniform vec3 a,b,f,s,c;uniform float uT;\n'+GN+`void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec3 k=mix(b,a,pow(y,.55));k=mix(f,k,smoothstep(0.,.16,d.y));float sn=max(dot(d,s),0.);
      ${Q.night?'vec3 st=d*170.;float t=step(.9965,fh(floor(st)));k+=t*vec3(.9,.95,1.)*(.4+.6*sin(uT*2.+fh(floor(st)+4.)*60.))*smoothstep(.05,.3,d.y);k+=vec3(.95,.97,1.)*smoothstep(.9975,.9982,sn)*(.8+.25*fn(d*60.));k+=c*.35*pow(sn,24.);k+=vec3(.12,.1,.3)*fn(d*4.+3.)*smoothstep(.1,.5,d.y);':'k+=c*(pow(sn,900.)*3.+pow(sn,60.)*.35+pow(sn,6.)*.18);'}
      if(d.y>.02){vec2 p=d.xz/(d.y+.18)*1.6+uT*.006;float n=fn(vec3(p,1.))*.55+fn(vec3(p*2.3,5.))*.28+fn(vec3(p*5.1,9.))*.14+fn(vec3(p*11.,2.))*.06;float m=smoothstep(.5,.78,n)*smoothstep(.02,.22,d.y);k=mix(k,mix(b,vec3(1.),${Q.night?'.1':'.75'})*(.85+.25*n),m*${Q.night?'.45':'.85'});}
      gl_FragColor=vec4(k,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`});
  const sky=new THREE.Mesh(new THREE.SphereGeometry(400,32,20),sm);sky.frustumCulled=false;sky.renderOrder=-1;g.add(sky);
  // 빛
  const sun=new THREE.DirectionalLight(Q.sun,Q.si),hemi=new THREE.HemisphereLight(Q.amb[0],Q.amb[1],Q.amb[2]);sun.castShadow=true;const sz=LOWQ?1024:2048,sr=LOWQ?24:32;sun.shadow.mapSize.set(sz,sz);Object.assign(sun.shadow.camera,{left:-sr,right:sr,top:sr,bottom:-sr,near:10,far:180});sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;g.add(sun,sun.target,hemi);
  // 날리는 것(꽃가루·단풍·눈·반딧불)
  const pn=[90,220,LOWQ?700:1600,170][Q.part],pp=new Float32Array(pn*3),pr=new Float32Array(pn);for(let i=0;i<pn;i++){pp[i*3]=rnd(50);pp[i*3+1]=rnd(18);pp[i*3+2]=rnd(50);pr[i]=Math.random()}
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('aR',new THREE.BufferAttribute(pr,1));
  const fall=[.12,.9,2,.05][Q.part],psz=[26,95,42,75][Q.part],pc=['vec3(1.,.97,.8)','mix(vec3(.85,.25,.08),vec3(.95,.7,.15),r)','vec3(1.)','vec3(.65,1.,.55)'][Q.part];
  const pu={uT:UT,uC:{value:new THREE.Vector3()}};
  const pmt=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:Q.part===3?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:pu,
    vertexShader:`attribute float aR;varying float r;uniform float uT;uniform vec3 uC;void main(){r=aR;vec3 p=position;p.y-=uT*${fall.toFixed(2)}*(.6+aR);p.xz+=vec2(sin(uT*.7+aR*40.),cos(uT*.6+aR*30.))*1.2+uT*vec2(.5,.2);p=uC+mod(p-uC,vec3(50.,18.,50.))-vec3(25.,5.,25.);vec4 m=viewMatrix*vec4(p,1.);gl_PointSize=min(16.,${psz.toFixed(1)}*(.5+aR)/max(1.,-m.z)*2.);gl_Position=projectionMatrix*m;}`,
    fragmentShader:`varying float r;uniform float uT;void main(){vec2 q=gl_PointCoord-.5;${Q.part===1?'float a=r*30.+uT*(1.+r);q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;q.y*=1.9;':''}float d=length(q);if(d>.5)discard;gl_FragColor=vec4(${pc},${Q.part===3?'pow(1.-d*2.,2.)*(.5+.5*sin(uT*2.+r*50.))':Q.part===1?'.95':'(1.-d*2.)*.8'});}`});
  const pts=new THREE.Points(pg,pmt);pts.frustumCulled=false;g.add(pts);
  // 보금자리: 바위 굴, 쓰러진 통나무, 빛나는 버섯
  const camp=new THREE.Group(),Std=(c,r=.9,o)=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o}),add=(geo,mat,x,y,z,rx=0,ry=0,rz=0,p=camp)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=m.receiveShadow=true;p.add(m);return m};
  const wood=Std('#6d4a2c',.9),at=(geo,mat,x,z,sx,sy,sz,ry=0,dy=0)=>{const m=add(geo,mat,x,height(x,z)+dy,z,0,ry,0);m.scale.set(sx,sy,sz);return m};
  const D=[-3.6,-4.6];for(const [x,z,sx,sy,sz,a,v,dy] of [[-1.75,0,1.15,1.7,1.5,.3,0,.5],[1.75,.1,1.1,1.6,1.45,1.9,1,.5],[0,-.5,2.6,.95,1.9,.2,1,2.05],[0,-1.9,2,1.7,1,2.6,0,.7],[-2.9,.7,.7,.6,.7,1,1,.15],[2.75,.9,.6,.5,.65,2,0,.15]])at(rockGeo(Q.seed+v),rm,D[0]+x,D[1]+z,sx,sy,sz,a,dy);
  for(const [x,z] of [[-1.75,0],[1.75,.1],[-1.2,-1.9],[1.2,-1.9],[0,-1.9]])rocks.push({x:D[0]+x,z:D[1]+z,r:1.05,s:1.2,h:height(D[0]+x,D[1]+z)+1});
  const hole=new THREE.Mesh(new THREE.CircleGeometry(.95,24),new THREE.MeshBasicMaterial({color:0x0c0906}));hole.position.set(D[0],height(...D)+.62,D[1]-.35);hole.scale.set(1.05,1,1);camp.add(hole);
  const hay=Std(Q.snow?'#c9bd98':'#b99a52',1);for(let i=0;i<46;i++){const a=i*2.4,r=.15+.75*Math.sqrt(i/46),m=add(new THREE.CylinderGeometry(.012,.012,.62,4),hay,D[0]+Math.cos(a)*r,height(...D)+.05+(i%3)*.02,D[1]+.75+Math.sin(a)*r*.6,Math.PI/2,0,a*1.7);m.castShadow=false}
  for(const [x,z,a,l] of [[3.6,-2.6,.35,2.6],[-6.6,-1.2,1.9,1.8]]){const m=add(new THREE.CylinderGeometry(.24,.3,l,16),wood,x,height(x,z)+.2,z);m.rotation.set(Math.PI/2,0,a)}
  const cap=new THREE.SphereGeometry(1,16,8,0,6.3,0,1.6),mc=Std(Q.night?'#7ad8ff':'#d8482f',.5,Q.night?{emissive:new THREE.Color('#3aa8ff'),emissiveIntensity:1.6}:{}),ms=Std('#f3e7d0',.8);
  for(const [x,z,s] of [[3,-2.1,.16],[3.35,-1.95,.11],[2.7,-2.35,.09],[-1.3,-3.6,.14],[-1.1,-3.35,.09],[-5.9,-3.5,.13]]){const y=height(x,z);add(new THREE.CylinderGeometry(s*.32,s*.42,s*1.7,10),ms,x,y+s*.8,z);const m=add(cap,mc,x,y+s*1.45,z);m.scale.set(s,s*.8,s)}
  const fl=new THREE.PointLight(Q.night?'#6cc8ff':'#ffd9a0',Q.night?14:0,12,1.8);fl.position.set(2.6,height(2.6,-1.8)+1,-1.8);camp.add(fl);
  g.add(camp);
  return {g,Q,height,slope,trees,rocks,bushes,lake,WY,sun,sd,fl,
    update(px,py,pz){gu.uC.value.set(px,pz);pu.uC.value.set(px,py,pz);sky.position.set(px,0,pz);const st=(sr*2)/sz*4,sx=Math.round(px/st)*st,szz=Math.round(pz/st)*st;sun.target.position.set(sx,py,szz);sun.position.set(sx+sd.x*80,py+sd.y*80,szz+sd.z*80);fl.intensity=(Q.night?14:0)*(.85+.15*Math.sin(UT.value*1.6))},
    dispose(){g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});ht.dispose();sun.shadow.map&&sun.shadow.map.dispose()}};
}
