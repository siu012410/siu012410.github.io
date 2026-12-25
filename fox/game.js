// 여우와 사냥꾼: 규칙, 조작, 화면
const $=q=>document.querySelector(q),TEST=/[?&]test/.test(location.search),KEY=TEST?'foxself_test':'foxself1';
const TOUCH=/[?&]touch/.test(location.search)||(matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches);
/* ---------- 자료 ---------- */
// hp 체력, d 피해, sp 달리기, k 성격(prey 도망 / neut 가까이 가면 / pred 먼저 덤빔), see 눈치채는 거리, mv 공격, fc 던지는 것의 색
const A={
 slime:{hp:48,d:8,sp:5,k:'neut',see:12,xp:15,g:12,mv:['pounce','bite']},
 gold:{hp:75,d:0,sp:7.6,k:'prey',see:17,xp:40,g:95},
 mush:{hp:80,d:10,sp:4.6,k:'neut',see:12,xp:24,g:18,mv:['fire','slam','bite'],fc:'#b56bd8'},
 thorn:{hp:130,d:13,sp:6.8,k:'pred',see:13,xp:38,g:30,mv:['charge','bite']},
 swolf:{hp:95,d:11,sp:7.8,k:'pred',see:22,xp:36,g:28,mv:['bite','bite','pounce']},
 dok:{hp:135,d:14,sp:6.2,k:'pred',see:18,xp:46,g:44,mv:['slam','bite','charge']},
 ice:{hp:110,d:12,sp:5.6,k:'pred',see:15,xp:44,g:36,mv:['pounce','fire'],fc:'#bfeaff'},
 yeti:{hp:235,d:18,sp:6.2,k:'pred',see:17,xp:88,g:70,mv:['slam','fire','charge'],fc:'#ffffff'},
 wisp:{hp:90,d:12,sp:6.6,k:'pred',see:22,xp:58,g:50,mv:['fire','fire','bite'],fc:'#5aa8ff'},
 golem:{hp:330,d:21,sp:4.8,k:'neut',see:15,xp:118,g:95,mv:['slam','charge','slam']},
 stiger:{hp:280,d:20,sp:8.3,k:'pred',see:25,xp:122,g:100,mv:['pounce','bite','charge']},
 gumiho:{hp:330,d:17,sp:8,k:'pred',see:40,xp:180,g:220,mv:['fire','pounce','fire','bite'],fc:'#7db8ff'},
};
// 동료: pd 물기 피해, p 곁에만 있어도 주는 힘, s 특기
const PET={
 fox:{pd:8,p:'치명타 확률 +8%',v:{crit:.08},s:'냄새 추적',sd:'10초 동안 멀리 있는 동물이 보이고, 그 동물에게 주는 피해 +25%',cd:22},
 rabbit:{pd:3,p:'이동 속도 +8%',v:{spd:.08},s:'깡충 질주',sd:'6초 동안 아주 빨라지고 기력이 줄지 않음',cd:20},
 raccoon:{pd:5,p:'열매 +20%',v:{gold:.2},s:'보물 찾기',sd:'땅을 파서 약초와 열매를 찾음',cd:35},
 deer:{pd:5,p:'체력이 저절로 회복',v:{regen:.8},s:'숲의 숨결',sd:'체력 30% 회복',cd:32},
 boar:{pd:10,p:'받는 피해 -6%',v:{def:.06},s:'돌진',sd:'노리는 동물을 들이받아 2초 기절',cd:18},
 goat:{pd:8,p:'최대 체력 +12%',v:{hp:.12},s:'뿔 방패',sd:'5초 동안 받는 피해 절반',cd:24},
 arctic:{pd:8,p:'기습 피해 +25%',v:{amb:.25},s:'눈보라',sd:'주변 동물을 3.5초 얼림',cd:26},
 wolf:{pd:12,p:'친구 공격 +25%',v:{pet:.25},s:'울부짖기',sd:'8초 동안 친구들의 공격 2배',cd:24},
 leopard:{pd:14,p:'기력 회복 +35%',v:{sta:.35},s:'그림자 도약',sd:'노리는 동물에게 뛰어들어 큰 피해',cd:16},
 bear:{pd:15,p:'받는 피해 -10%',v:{def:.1},s:'포효',sd:'가까운 동물을 모두 2.5초 기절',cd:26},
 tiger:{pd:20,p:'주는 피해 +8%',v:{dmg:.08},s:'산군의 일격',sd:'노리는 동물에게 아주 큰 피해',cd:20},
 gumiho:{pd:18,p:'치명타 +8%, 피해 +8%',v:{crit:.08,dmg:.08},s:'여우불',sd:'여우불 아홉 개가 적을 쫓아감',cd:18},
};
const POOL=[{slime:7,mush:4,thorn:3,gold:1},{swolf:6,dok:5,thorn:2,gold:1},{ice:6,yeti:3,swolf:3,gold:1},{wisp:5,golem:3,stiger:4,gold:1}];
// 사냥터마다 붙잡혀 있는 동물
const CAPT=[['rabbit','raccoon','deer','boar'],['wolf','fox','deer','bear'],['goat','arctic','leopard','wolf'],['tiger','bear','leopard','goat']];
const QUEST=[[['slime',8],['mush',5],['thorn',4]],[['swolf',8],['dok',6],['thorn',3]],[['ice',8],['yeti',4],['swolf',4]],[['wisp',7],['golem',4],['stiger',5]]];
const DF={hp:1.9,dm:2,cd:1};
const BOSS=[{sp:'slime',n:'대왕 슬라임',lv:4,k:3,hp:15,mv:['pounce','slam','pounce','fire']},{sp:'dok',n:'도깨비 대장',lv:8,k:1.75,hp:9,mv:['slam','charge','bite','slam','fire']},{sp:'yeti',n:'예티 왕',lv:12,k:1.6,hp:7,mv:['slam','fire','charge','slam']},{sp:'gumiho',n:'어둠에 물든 구미호',lv:17,k:2.3,hp:7.5,mv:['fire','pounce','bite','fire','slam']}];
const GEAR=[['fang','송곳니','물기 피해 +14%'],['claw','발톱','덮치기 피해 +14%'],['coat','털가죽','최대 체력 +7%, 받는 피해 -3%'],['leg','뒷다리','기력 회복 +10%, 덮치기 대기 시간 -4%'],['bow','활','활 피해 +14%'],['gun','총','총 피해 +14%, 가져가는 총알 +2발'],['herb','약초 주머니','가져가는 약초 +1개']];
const STAT=[['물기','물기 피해 +6%'],['덮치기','덮치기 피해 +6%'],['체력','최대 체력 +8%'],['교감','친구 공격 +10%, 친밀도 얻는 양 +5%'],['사격','활과 총 피해 +6%']];
// 주인공이 되었을 때의 몸: atk 공격, hp 체력, spd 발, cd 무는 간격, k 크기, stealth 들키는 정도, amb 기습
const ME={
 fox:{atk:1,hp:1,spd:1.08,cd:.42,k:1.25,stealth:.72,amb:1.25,d:'살금살금 다가가 덮치는 꾀돌이. 기습이 아주 세요.'},
 wolf:{atk:1.12,hp:1.08,spd:1.05,cd:.48,k:1,pet:1.3,d:'무리의 대장. 함께 다니는 친구가 더 강해져요.'},
 boar:{atk:1.15,hp:1.3,spd:.95,cd:.58,k:1,d:'튼튼한 돌진파. 맞아도 끄떡없지만 조금 느려요.'},
 rabbit:{atk:.88,hp:.88,spd:1.2,cd:.32,k:1.7,stealth:.8,d:'가장 빠른 발과 빠른 물기. 몸이 약하니 잘 피해야 해요.'},
 raccoon:{atk:.98,hp:1.1,spd:.98,cd:.45,k:1.35},deer:{atk:1,hp:1.08,spd:1.15,cd:.5,k:1},goat:{atk:1.08,hp:1.2,spd:1.02,cd:.52,k:1},
 arctic:{atk:1.08,hp:1,spd:1.1,cd:.42,k:1.3,stealth:.7,amb:1.2},leopard:{atk:1.22,hp:1.05,spd:1.14,cd:.44,k:1,stealth:.75,amb:1.2},
 bear:{atk:1.5,hp:1.4,spd:.92,cd:.7,k:.95},tiger:{atk:1.4,hp:1.25,spd:1.06,cd:.55,k:.95},gumiho:{atk:1.35,hp:1.15,spd:1.12,cd:.42,k:1.4}};
const STARTERS=['fox','wolf','boar','rabbit'];
const need=l=>Math.round(60+42*Math.pow(l,1.4)),petNeed=l=>Math.round(40*Math.pow(l,1.4)),cost=l=>Math.round(45*Math.pow(1.5,l));
/* ---------- 저장 ---------- */
const fresh=()=>({me:'',lv:1,xp:0,pt:0,st:[0,0,0,0,0],g:0,gear:{fang:0,claw:0,coat:0,leg:0,herb:0,bow:0,gun:0},pets:{fox:{lv:1,xp:0}},out:[],q:[[0,0,0],[0,0,0],[0,0,0],[0,0,0]],boss:[0,0,0,0],kills:{},reg:0,snd:1,sens:1,hint:0});
let G=fresh();try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.st){G={...G,...s,gear:{...G.gear,...s.gear}};while(G.st.length<5)G.st.push(0)}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G))}catch(e){}};
const maxOut=()=>G.lv>=10?3:2,unlocked=i=>i===0||G.boss[i-1]>0;
const pv=k=>{let s=0;for(const p of [G.me,...G.out])if(p)s+=PET[p].v[k]||0;return s};
const hm=()=>ME[G.me||'fox'],nm=()=>SP[G.me||'fox'].n;
// 받침에 맞는 조사
const jo=(w,a,b)=>w+((w.charCodeAt(w.length-1)-44032)%28?a:b),ro=w=>{const j=(w.charCodeAt(w.length-1)-44032)%28;return w+(j&&j!==8?'으로':'로')};
const mhp=()=>Math.round(115*(1+.08*(G.lv-1))*(1+.08*G.st[2])*(1+.07*G.gear.coat)*hm().hp*(1+pv('hp')));
const lvm=()=>1+.045*(G.lv-1);
const wdmg=w=>w===0?19*(1+.14*G.gear.fang)*lvm()*(1+.06*G.st[0])*hm().atk*(1+pv('dmg')):40*(1+.14*G.gear.claw)*lvm()*(1+.06*G.st[1])*hm().atk*(1+pv('dmg'));
const sdmg=w=>(w===1?29*(1+.14*G.gear.bow):42*(1+.14*G.gear.gun))*lvm()*(1+.06*G.st[4])*Math.sqrt(hm().atk)*(1+pv('dmg'));
const WN=['이빨과 발톱','활','총'];
const pcd=()=>2.6*(1-.04*G.gear.leg);
/* ---------- 화면 준비 ---------- */
LOWQ=TOUCH||/[?&]low/.test(location.search);
const R3=new THREE.WebGLRenderer({canvas:$('#c'),antialias:!TOUCH,powerPreference:'high-performance'});
R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;R3.toneMapping=THREE.ACESFilmicToneMapping;R3.toneMappingExposure=.92;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.08,600),O=$('#o'),X=O.getContext('2d');let VW=1,VH=1,DPR=1;
function size(){VW=innerWidth||1;VH=innerHeight||1;DPR=Math.min(devicePixelRatio||1,LOWQ?1.25:1.6);R3.setPixelRatio(DPR);R3.setSize(VW,VH,false);cam.aspect=VW/VH;cam.updateProjectionMatrix();O.width=VW*DPR;O.height=VH*DPR}
addEventListener('resize',size);
const key=new THREE.DirectionalLight('#fff1de',1.7);key.position.set(2.5,4,7);scene.add(key);
let W=null,wi=-1;
function setWorld(i){if(wi===i)return;if(W){scene.remove(W.g);W.dispose()}W=buildWorld(i);wi=i;scene.add(W.g);scene.fog=new THREE.Fog(W.Q.fog,W.Q.fd[0],W.Q.fd[1]);W.update(0,1,0);if(!SIM)R3.compile(scene,cam)}
/* ---------- 소리 ---------- */
let AC,MG;const snd={
 on(){if(!AC&&G.snd)try{AC=new AudioContext();MG=AC.createGain();MG.gain.value=.35;MG.connect(AC.destination);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;snd.nb=n}catch(e){}if(AC&&AC.state==='suspended')AC.resume()},
 t(f,f2,d,ty='sine',v=.4,at=0){if(!AC||!G.snd||SIM)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(MG);o.start(t);o.stop(t+d)},
 n(f,d,v=.5,ty='lowpass',at=0,q=1){if(!AC||!G.snd||SIM)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=snd.nb;s.loop=true;b.type=ty;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(Math.max(60,f*.3),t+d);b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(g);g.connect(MG);s.start(t,Math.random()*.5);s.stop(t+d)},
 bow(){snd.t(260,90,.14,'triangle',.5);snd.n(3200,.16,.22,'bandpass')},gun(){snd.n(2600,.45,1.3);snd.t(150,38,.3,'square',.5);snd.n(700,1.1,.3,'lowpass',.06)},bolt(){snd.n(4000,.04,.35,'highpass',.4);snd.n(2500,.05,.35,'highpass',.6)},
 hit(){snd.n(900,.1,.6);snd.t(190,80,.1,'triangle',.4)},head(){snd.t(1300,1700,.12,'sine',.4);snd.hit()},hurt(){snd.t(170,60,.22,'sawtooth',.35);snd.n(500,.2,.5)},growl(){snd.t(105,62,.5,'sawtooth',.3);snd.n(260,.5,.35)},
 yip(){snd.t(720,1150,.09,'triangle',.3);snd.t(900,620,.12,'triangle',.3,.11)},step(){snd.n(420,.06,.09)},get(){snd.t(660,660,.09,'sine',.3);snd.t(990,990,.14,'sine',.3,.08)},
 up(){[523,659,784,1047].forEach((f,i)=>snd.t(f,f,.26,'triangle',.35,i*.1))},howl(){snd.t(330,620,.6,'sine',.35);snd.t(620,400,.9,'sine',.35,.6)},fire(){snd.n(1500,.3,.3,'bandpass');snd.t(500,900,.2,'sine',.15)},
 bird(){const f=2200+rnd(1500);for(let i=0;i<3;i++)snd.t(f,f*1.25,.07,'sine',.05,i*.13)}};
/* ---------- 상태 ---------- */
let SIM=false,mode='load',paused=false,R=null,time=0,shake=0,hum=null,menuPets=[],pick=0,tab='reg';
const P={x:0,y:0,z:0,yaw:0,cy:0,cp:-.2,hp:100,sta:100,herb:2,vx:0,vz:0,cd:0,dod:0,inv:0,dx:0,dz:0,combat:0,sprint:0,cr:0,fov:60,hold:0,dead:0,step:0,yo:0,bite:0,pc:0,pn:0,combo:0,ct:0,wp:0,draw:0,aim:0,aimT:0,mag:5,amm:20,rel:0,rec:0};
const I={f:0,r:0,fire:0,fireP:0,aim:0,sprint:0,cr:0,tame:0};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),turn=(a,b,m)=>a+clamp(wrap(b-a),-m,m);
/* ---------- 입자·표시 ---------- */
const PN=420,parts={p:new Float32Array(PN*3),c:new Float32Array(PN*3),s:new Float32Array(PN),v:[],i:0};
const pgeo=new THREE.BufferGeometry();pgeo.setAttribute('position',new THREE.BufferAttribute(parts.p,3));pgeo.setAttribute('color',new THREE.BufferAttribute(parts.c,3));pgeo.setAttribute('aS',new THREE.BufferAttribute(parts.s,1));
const ppts=new THREE.Points(pgeo,new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexColors:true,vertexShader:'attribute float aS;varying vec3 vC;void main(){vC=color;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=aS*900./max(.5,-m.z);gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vC,smoothstep(.5,.15,d)*.9);\n#include <colorspace_fragment>\n}'}));
ppts.frustumCulled=false;scene.add(ppts);
function puff(x,y,z,col,n=10,sp=2.5,s=.09,up=1.5,life=.6,g=5){if(SIM)return;const c=C(col);for(let k=0;k<n;k++){const i=parts.i=(parts.i+1)%PN,a=rnd(6.28),e=rnd(-1,1);parts.p.set([x,y,z],i*3);parts.c.set(c,i*3);parts.v[i]={x:Math.cos(a)*sp*rnd(),y:up*rnd()+e*sp*.3,z:Math.sin(a)*sp*rnd(),l:life*rnd(.6,1),m:life,s:s*rnd(.5,1.2),g}}}
function stepParts(dt){for(let i=0;i<PN;i++){const v=parts.v[i];if(!v)continue;v.l-=dt;if(v.l<=0){parts.s[i]=0;parts.v[i]=null;continue}v.y-=v.g*dt;parts.p[i*3]+=v.x*dt;parts.p[i*3+1]+=v.y*dt;parts.p[i*3+2]+=v.z*dt;parts.s[i]=v.s*Math.min(1,v.l/v.m*2)}for(const k of ['position','color','aS'])pgeo.attributes[k].needsUpdate=true}
let nums=[],hitm=0,hurtd=[];const num=(x,y,z,t,c='#fff',s=20)=>{if(!SIM)nums.push({x,y,z,t,c,s,l:.9})};
const rings=[];const ringG=new THREE.RingGeometry(.9,1,48).rotateX(-Math.PI/2),discG=new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2);
function ring(x,z,r,t,c='#ff3a20'){const g=new THREE.Group(),m=o=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,depthTest:false,side:THREE.DoubleSide}),a=new THREE.Mesh(ringG,m(.85)),b=new THREE.Mesh(discG,m(.28));g.add(a,b);g.position.set(x,W.height(x,z)+.12,z);g.scale.setScalar(r);scene.add(g);const o={g,b,t,T:t};rings.push(o);return o}
function toast(t,big){if(SIM)return;const e=document.createElement('div');e.textContent=t;if(big)e.className='big';$('#toast').append(e);while($('#toast').children.length>4)$('#toast').firstChild.remove();setTimeout(()=>e.remove(),big?3200:2200)}
/* ---------- 동물 ---------- */
function spawn(sp,far=26,o){
  const D=A[sp],S=SP[sp];let x,z,t=0;do{const a=rnd(6.28),r=rnd(24,96);x=Math.cos(a)*r;z=Math.sin(a)*r;t++}while(t<60&&(Math.hypot(x-P.x,z-P.z)<far||W.height(x,z)<W.WY+.4||W.slope(x,z)>.8||W.trees.some(q=>Math.hypot(q.x-x,q.z-z)<1)));
  const L=REG[wi].lv,b=o&&o.boss,lv=b?o.boss.lv:Math.round(rnd(L[0]-.4,L[1]+.4)),k=b?o.boss.k:rnd(.94,1.08);if(o&&o.x!==undefined){x=o.x;z=o.z}
  if(!S.N)design(sp);
  const a={sp,D,S,lv,k,x,z,y:0,yaw:rnd(6.28),v:0,st:'idle',t:rnd(3),tx:x,tz:z,mhp:Math.round(D.hp*DF.hp*(1+.195*(lv-1))*(b?o.boss.hp:1)),dm:D.d*DF.dm*(1+.135*(lv-1))*(b?1.15:1),aw:0,stun:0,tired:0,cd:1,mi:rnd(3)|0,mv:b?o.boss.mv:D.mv,boss:b?1:0,n:b?o.boss.n:S.n,fl:0,yo:0,vis:0,rv:0,dead:0,m:SIM?null:makeAnimal(sp),r:Math.max(S.L*.45,S.ch*1.1)*k};
  a.hp=a.mhp;a.y=W.height(x,z);if(a.m){a.m.g.scale.setScalar(k);scene.add(a.m.g);place(a)}R.an.push(a);return a;
}
function place(a){a.m.g.position.set(a.x,a.y+a.yo,a.z);a.m.g.rotation.y=a.yaw}
function rmA(a){if(a.m){scene.remove(a.m.g);a.m.g.traverse(o=>{if(o.skeleton)o.skeleton.dispose();if(o.material)o.material.dispose()})}const i=R.an.indexOf(a);if(i>=0)R.an.splice(i,1)}
const _hv=new THREE.Vector3();
function spheres(a){const S=a.S,k=a.k,s=Math.sin(a.yaw),c=Math.cos(a.yaw),g=(z,y,r,h)=>[a.x+s*z*k,a.y+a.yo+y*k,a.z+c*z*k,Math.max(r*k,.13),h],mn=.03;
  const o=[g(S.L*.42,S.ys-.02,S.ch*1.12+mn,0),g(0,S.ys,S.wa*1.15+mn,0),g(-S.L*.42,S.ys,S.hi*1.12+mn,0),g(S.L*.45,S.ys*.45,S.ch*.7,0),g(-S.L*.45,S.ys*.45,S.hi*.7,0)];
  if(a.m){const e=a.m.B.hea.matrixWorld.elements;o.push([e[12]+s*S.hr*.3*k,e[13],e[14]+c*S.hr*.3*k,Math.max(S.hr*1.4*k,.13),1])}else o.push(g(S.N[2]+S.hr*.3,S.N[1],S.hr*1.4,1));return o}
function segSphere(ox,oy,oz,dx,dy,dz,L,s){const x=s[0]-ox,y=s[1]-oy,z=s[2]-oz,t=clamp(x*dx+y*dy+z*dz,0,L),q=(x-dx*t)**2+(y-dy*t)**2+(z-dz*t)**2;if(q>s[3]*s[3])return -1;return Math.max(0,t-Math.sqrt(s[3]*s[3]-q))}
// 선분이 처음 닿는 것
// 선분이 처음 닿는 것
function cast(ox,oy,oz,dx,dy,dz,L,t0=0){
  let best=L,hit=null,head=0;
  for(const a of R.an){if(a.dead)continue;const ex=a.x-ox,ez=a.z-oz,al=ex*dx+ez*dz;if(al<-3||ex*ex+ez*ez>(L+4)**2)continue;for(const s of spheres(a)){const t=segSphere(ox,oy,oz,dx,dy,dz,L,s);if(t>=t0&&(t<best-.0||(hit===a&&s[4]&&t<best+a.S.hr*a.k))){best=Math.min(best,t);hit=a;head=s[4]&&a.S.kind!=='blob'?1:0}}}
  for(const q of W.trees){const ex=q.x-ox,ez=q.z-oz,al=ex*dx+ez*dz;if(al<t0||al>best+1)continue;const h=Math.hypot(dx,dz)||1e-6,pd=Math.abs(ex*dz-ez*dx)/h;if(pd<q.r*q.s){const t=al/(h*h),y=oy+dy*t-W.height(q.x,q.z);if(t<best&&t>t0&&y<(q.pine?6:4.4)*q.s){best=t;hit='w';}}}
  for(const q of W.rocks){const t=segSphere(ox,oy,oz,dx,dy,dz,L,[q.x,q.h-q.s*.4,q.z,q.s*.86]);if(t>t0&&t<best){best=t;hit='w'}}
  for(let t=Math.max(.5,t0);t<best;t+=t<20?.4:1){if(oy+dy*t<W.height(ox+dx*t,oz+dz*t)){best=t;hit='g';break}}
  return {t:best,a:hit,head,x:ox+dx*best,y:oy+dy*best,z:oz+dz*best};
}
function collide(o,r){for(const q of W.trees){const dx=o.x-q.x,dz=o.z-q.z,m=q.r*q.s+r,d=dx*dx+dz*dz;if(d<m*m&&d>0){const l=Math.sqrt(d);o.x=q.x+dx/l*m;o.z=q.z+dz/l*m;o.bump=1}}for(const q of W.rocks){const dx=o.x-q.x,dz=o.z-q.z,m=q.r+r*.8,d=dx*dx+dz*dz;if(d<m*m&&d>0){const l=Math.sqrt(d);o.x=q.x+dx/l*m;o.z=q.z+dz/l*m;o.bump=1}}
  const d=Math.hypot(o.x,o.z);if(d>RMAX){o.x*=RMAX/d;o.z*=RMAX/d;o.bump=1}}
const alive=a=>!a.dead&&!a.gone;
function inBush(){return W.bushes.some(b=>Math.hypot(b.x-P.x,b.z-P.z)<1.25*b.s)}
function startFlee(a,t=5){if(a.st==='chase'||a.st==='wind'||a.st==='act'||a.boss)return;a.st='flee';a.t=t;a.fl=rnd(-.6,.6)}
function aggro(a){if(['idle','walk','alert','flee'].includes(a.st)){a.st='chase';a.cd=Math.max(a.cd,.5);a.aw=1;if(!SIM&&Math.hypot(a.x-P.x,a.z-P.z)<40)snd.growl()}}
const DIR=a=>[Math.sin(a.yaw),Math.cos(a.yaw)];
function goTo(a,x,z,sp,dt,tr=5){const an=Math.atan2(x-a.x,z-a.z);a.yaw=turn(a.yaw,an+(a.bumpT>0?a.bumpS*1.1:0),tr*dt);const f=Math.max(.25,Math.cos(wrap(an-a.yaw)));a.v=lerp(a.v,sp*f,Math.min(1,dt*5))}
function ai(a,dt){
  if(a.dead){a.dead+=dt;a.v=0;a.yo=0;return}
  const D=a.D,dx=P.x-a.x,dz=P.z-a.z,d=Math.hypot(dx,dz),toP=Math.atan2(dx,dz);a.d=d;a.cd-=dt;a.rv-=dt;a.vis-=dt;a.bumpT=(a.bumpT||0)-dt;
  if(a.bump){a.bump=0;if(a.bumpT<=0){a.bumpT=.5;a.bumpS=Math.random()<.5?1:-1}}
  if(a.tired>0){a.tired-=dt;a.v=lerp(a.v,0,dt*6);a.yo=Math.max(0,a.yo-dt*6);if(a.tired<=0){a.hp=Math.max(a.hp,a.mhp*.45);if(D.k==='prey'){a.st='flee';a.t=5}else{a.st='chase';a.cd=1}}return}
  if(a.stun>0){a.stun-=dt;a.v=0;a.yo=Math.max(0,a.yo-dt*8);if(a.st==='wind'||a.st==='act'){a.st='chase';a.cd=.6}return}
  a.t-=dt;const calm=a.st==='idle'||a.st==='walk'||a.st==='alert';
  if(calm&&!P.dead){
    let see=D.see*(P.cr>.5?.5:P.sprint?1.35:1)*hmS()*(R.bush&&P.cr>.5?.45:1);const face=Math.cos(wrap(toP-a.yaw));see*=.72+.28*face;
    if(d<see){a.aw+=dt*(1.1+(1-d/see)*2.4)*(D.k==='neut'?.8:1);if(a.st!=='alert'){a.st='alert';a.t=1.5}
      if(a.aw>=1){if(D.k==='prey')startFlee(a,5);else if(D.k==='neut'&&d>D.see*.75){a.aw=.9}else aggro(a)}}
    else{a.aw=Math.max(0,a.aw-dt*.35);if(a.st==='alert'&&a.t<=0){a.st='idle';a.t=2}}
  }
  switch(a.st){
    case 'idle':a.v=lerp(a.v,0,dt*5);if(a.t<=0){a.st='walk';a.t=rnd(2,6);const n=rnd(6.28),r=rnd(4,14);a.tx=clamp(a.x+Math.cos(n)*r,-90,90);a.tz=clamp(a.z+Math.sin(n)*r,-90,90);if(W.height(a.tx,a.tz)<W.WY+.2){a.tx=a.x;a.tz=a.z}}break;
    case 'walk':goTo(a,a.tx,a.tz,Math.min(1.5,a.S.H*2.4+.3),dt,2.5);if(a.t<=0||Math.hypot(a.tx-a.x,a.tz-a.z)<1){a.st='idle';a.t=rnd(2,7)}break;
    case 'alert':a.v=lerp(a.v,0,dt*8);a.yaw=turn(a.yaw,toP,3*dt);break;
    case 'flee':{const n=toP+Math.PI+a.fl+Math.sin(a.t*2.4)*.45,rr=Math.hypot(a.x,a.z);let tx=a.x+Math.sin(n)*6,tz=a.z+Math.cos(n)*6;if(rr>92){const m=Math.atan2(-a.x,-a.z)+(a.fl>0?1.1:-1.1);tx=a.x+Math.sin(m)*6;tz=a.z+Math.cos(m)*6}
      goTo(a,tx,tz,D.sp*(a.hp<a.mhp*.6?.82:1),dt,6);if(a.t<=0){if(d<D.see*1.2)a.t=2;else{a.st='idle';a.t=3;a.aw=.3}}break}
    case 'chase':{
      if(P.dead){a.st='idle';a.t=3;break}
      if(!a.boss&&d>48){a.st='idle';a.t=2;a.aw=0;break}
      const busy=R.an.filter(q=>q!==a&&!q.dead&&(q.st==='wind'||q.st==='act')).length;
      const mv=a.mv[a.mi%a.mv.length],rg={bite:1.5+a.r,charge:13,pounce:8.5,slam:2.1+a.r,fire:22,howl:30}[mv];
      if(a.cd<=0&&d<rg&&(mv!=='charge'||d>4)&&busy<3&&Math.abs(wrap(toP-a.yaw))<.7){
        a.st='wind';a.cur=mv;a.W=a.t={bite:.52,charge:.8,pounce:.62,slam:.85,fire:.7,howl:.9}[mv];
        if(mv==='slam')ring(a.x,a.z,2.6+a.r*1.25,a.t);if(mv==='howl')snd.howl();else if(d<25)snd.growl();break}
      if(a.cd<=0&&mv==='charge'&&d<=4)a.mi++;
      if(a.cd>0&&d<(a.boss?5.5:6.5)||(mv==='fire'&&d<9)){const s=(a.lv+a.mi)%2?1:-1,n=toP+s*1.35+(d<3.6?s*1:0);goTo(a,a.x+Math.sin(n)*4,a.z+Math.cos(n)*4,D.sp*.5,dt,4);if(P.wp)a.cd-=dt*.6;if(a.cd<.35)a.yaw=turn(a.yaw,toP,7*dt)}
      else goTo(a,P.x,P.z,D.sp*(P.wp?1.4:d>9?1:.85),dt,5);break}
    case 'wind':{a.v=lerp(a.v,0,dt*9);if(a.t>.16)a.yaw=turn(a.yaw,P.wp?Math.atan2(dx+P.vx*.22,dz+P.vz*.22):toP,(a.cur==='charge'?3:5)*dt);
      if(a.t<=0){a.st='act';a.hit=0;const [s,c]=DIR(a);a.ax=s;a.az=c;
        if(a.cur==='bite'){a.t=.26;a.as=(P.wp?9:7)+a.k*2}
        if(a.cur==='charge'){a.t=1.05;a.as=12.5}
        if(a.cur==='pounce'){a.t=a.T0=.55;const l=clamp(d+.3,2,8.5);a.as=l/.55;ring(a.x+s*l,a.z+c*l,1.25+a.r*.6,.5)}
        if(a.cur==='slam'){a.t=.12;a.as=0;const r=2.6+a.r*1.25;puff(a.x,a.y+.2,a.z,W.Q.d,26,7,.2,3);shake=Math.max(shake,.35);snd.n(200,.4,1);if(d<r)hurt(a.dm*1.25,a)}
        if(a.cur==='fire'){a.t=.2;a.as=0;const n=a.boss?(a.hp<a.mhp*.5?7:5):3;for(let i=0;i<n;i++)shootFire(a,(i-(n-1)/2)*.24);snd.fire()}
        if(a.cur==='howl'){a.t=.2;a.as=0;const c=R.an.filter(q=>q.sp==='swolf'&&!q.dead&&!q.boss).length;for(let i=0;i<2&&c+i<6;i++){const w=spawn('swolf',0,{x:a.x+rnd(-6,6),z:a.z+rnd(-6,6)});w.st='chase';w.cd=1.2;w.sum=1;puff(w.x,w.y+.5,w.z,'#c9ccd4',16,2.5,.15)}}
      }break}
    case 'act':{a.v=a.as;a.yaw=Math.atan2(a.ax,a.az);if(a.cur==='pounce')a.yo=Math.sin(Math.PI*clamp(1-a.t/a.T0,0,1))*1.5;
      if(!a.hit&&(a.cur==='bite'||a.cur==='charge')&&d<a.r+.75){a.hit=1;hurt(a.dm*(a.cur==='charge'?1.35:1),a);if(a.cur==='charge')a.t=Math.min(a.t,.25)}
      if(a.t<=0||(a.cur==='charge'&&a.bump)){if(a.cur==='pounce'){a.yo=0;puff(a.x,a.y+.1,a.z,W.Q.d,8,3,.12);if(d<1.35+a.r*.75)hurt(a.dm*1.15,a)}
        if(a.cur==='charge'&&a.bump){a.stun=1.4;puff(a.x,a.y+.6,a.z,'#ffe08a',10,3,.1)}
        a.st='chase';a.mi++;a.cd=(a.boss?rnd(.55,1):rnd(.75,1.4))*DF.cd;a.v=2}break}
  }
}
const hmS=()=>hm().stealth||1;
function shootFire(a,o){const an=a.yaw+o,f={x:a.x+Math.sin(a.yaw)*a.r,y:a.y+a.S.ys*a.k*1.1,z:a.z+Math.cos(a.yaw)*a.r,vx:Math.sin(an)*9.5,vz:Math.cos(an)*9.5,l:3.2,d:a.dm*.8,foe:1,a};f.vy=(P.y+1-f.y)/Math.max(.5,a.d/9.5);mkFire(f,a.D.fc||'#8ff07a')}
const fG=new THREE.SphereGeometry(.17,12,10);function mkFire(f,c){if(!SIM){f.m=new THREE.Mesh(fG,new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(2)}));scene.add(f.m)}f.c=c;R.fi.push(f)}
/* ---------- 피해·보상 ---------- */
function damage(a,dm,o={}){
  if(a.dead)return;const was=a.hp/a.mhp;if(a.rv>0)dm*=1.25;
  const calm=['idle','walk','alert'].includes(a.st)&&a.aw<1;let tag='';
  if(calm&&!o.pet){dm*=1.5*(hm().amb||1)*(1+pv('amb'));tag='기습 '}
  const cr=!o.pet&&Math.random()<.05+pv('crit');if(cr)dm*=1.6;if(o.head)dm*=2;
  dm=Math.max(1,Math.round(dm*rnd(.93,1.07)));
  let keep=false;
  if(keep){a.hp=Math.max(a.hp-dm,Math.ceil(a.mhp*.12));a.wasT=1;a.tired=7;a.st='idle';a.aw=0;a.yo=0;a.v=0}else a.hp-=dm;
  a.vis=6;const s=spheres(a)[o.head?5:0];num(s[0],s[1]+a.S.H*a.k*.5+.2,s[2],(o.head?'급소! ':tag)+dm,o.head?'#ffd23e':cr?'#ff9a4a':o.pet?'#ffcf9a':'#fff',o.head||cr?27:21);
  if(!SIM)puff(s[0],s[1],s[2],a.S.c,o.pet?6:14,2.6,.07,2,.6,4);
  if(!o.pet){hitm=.22;R.tgt=a;o.head?snd.head():snd.hit();P.combat=4}else snd.n(700,.06,.2);
  if(a.hp<=0)return kill(a);
  if(!keep&&!(a.tired>0)){if(a.D.k==='prey')startFlee(a,6);else{a.st==='flee'&&(a.st='idle');aggro(a)}if(a.sp==='swolf')for(const q of R.an)if(q.sp==='swolf'&&Math.hypot(q.x-a.x,q.z-a.z)<16&&!q.tired)aggro(q)}
}
function gainXp(xp){R.xp+=xp;G.xp+=xp;
  while(G.xp>=need(G.lv)){G.xp-=need(G.lv);G.lv++;G.pt++;P.hp=mhp();snd.up();toast(`레벨 ${G.lv}! 능력 점수를 얻었어요`,1);if(!SIM)puff(P.x,P.y+1,P.z,'#ffd860',40,3.5,.1,4,1.1,2);if(G.lv===10)toast('이제 친구를 셋까지 데려갈 수 있어요')}
}
function reward(a,tm){
  const m=1+.22*(a.lv-1),b=a.boss?4:1,sum=a.sum?.35:1,xp=Math.round(a.D.xp*m*b*sum),g=tm?0:Math.round(a.D.g*m*b*sum*(1+pv('gold'))*rnd(.85,1.15));
  G.g+=g;R.g+=g;R.k++;gainXp(xp);if(!a.sum){G.kills[a.sp]=(G.kills[a.sp]||0)+1;
  if(!a.boss)QUEST[wi].forEach((q,i)=>{if(q[0]===a.sp&&G.q[wi][i]<q[1]){G.q[wi][i]++;if(G.q[wi][i]===q[1])toast(`목표 달성: ${SP[q[0]].n} ${q[1]}마리`)}})}
  num(a.x,a.y+a.S.H*a.k+.7,a.z,`+${xp} 경험치`+(g?`  열매 +${g}`:''),'#ffe28a',18);
  if(Math.random()<.3){P.amm+=3;num(a.x,a.y+a.S.H*a.k+1.4,a.z,'총알 +3','#cfe3ff',16);hudW()}
  if(!tm&&Math.random()<.1){P.herb++;num(a.x,a.y+a.S.H*a.k+1.1,a.z,'약초 +1','#cff0c0',16);hudW()}
  for(const p of [G.me,...G.out])petXp(p,xp*.35);
  if(!R.boss&&!a.boss&&QUEST[wi].every((q,i)=>G.q[wi][i]>=q[1])&&!R.bossDone)callBoss();
  save();hudQ();
}
function petXp(p,x){x*=1+.05*G.st[3];const o=G.pets[p];o.xp+=x;while(o.xp>=petNeed(o.lv)&&o.lv<30){o.xp-=petNeed(o.lv);o.lv++;toast(`${SP[p].n} 친밀도 ${o.lv}!`)}}
function callBoss(){const b=BOSS[wi],a0=rnd(6.28);let x,z,t=0;do{const n=a0+t*.5;x=clamp(P.x+Math.cos(n)*32,-85,85);z=clamp(P.z+Math.sin(n)*32,-85,85)}while(t++<20&&(W.height(x,z)<W.WY+.5||Math.hypot(x-P.x,z-P.z)<24));
  R.boss=spawn(b.sp,0,{boss:b,x,z});R.boss.st='chase';R.boss.cd=3;toast(jo(b.n,'이','가')+' 나타났다!',1);snd.howl()}
function kill(a){a.hp=0;a.dead=.001;a.tired=0;a.yo=0;reward(a);snd.n(300,.25,.5);
  if(a.boss){R.boss=null;R.bossDone=1;const first=!G.boss[wi];G.boss[wi]++;P.herb+=2;P.amm+=10;
    if(a.sp==='gumiho'&&!G.pets.gumiho){G.pets.gumiho={lv:1,xp:0};setTimeout(()=>toast('어둠이 걷히고 구미호가 친구가 되었어요! 이제 구미호로도 사냥할 수 있어요',1),900)}
    else if(first&&wi<3)setTimeout(()=>toast(`새 사냥터가 열렸어요: ${REG[wi+1]?REG[wi+1].n:''}`,1),900);
    for(const q of R.an)if(q.sum&&!q.dead)q.dead=.001;G.q[wi]=[0,0,0];save();R.win=first?4.5:0;hudQ()}
}
// 붙잡힌 동물: 우리를 지키는 몬스터를 물리치고 풀어 준다
function cageMesh(r,h){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:'#4a3524',roughness:.9}),e=new THREE.MeshStandardMaterial({color:'#7a3cff',emissive:'#7a3cff',emissiveIntensity:1.5});
  for(let i=0;i<12;i++){const a=i/12*6.283,b=new THREE.Mesh(new THREE.CylinderGeometry(.03,.045,h,7),m);b.position.set(Math.cos(a)*r,h/2,Math.sin(a)*r);b.rotation.set(Math.sin(i*5)*.05,0,Math.cos(i*3)*.05);g.add(b)}
  for(const y of [.12,h*.97]){const t=new THREE.Mesh(new THREE.TorusGeometry(r,.05,8,30),m);t.rotation.x=Math.PI/2;t.position.y=y;g.add(t)}
  for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,r*2,7),m);b.rotation.set(Math.PI/2,0,i*1.05);b.position.y=h;g.add(b)}
  const l=new THREE.Mesh(new THREE.OctahedronGeometry(.13),e);l.position.y=h+.25;g.add(l);g.traverse(o=>o.castShadow=true);return g}
function addCap(){
  const L=CAPT[wi],have=R.caps.map(c=>c.sp),nw=L.filter(s=>!G.pets[s]&&!have.includes(s)),ol=L.filter(s=>s!==G.me&&!have.includes(s)),sp=(nw.length?nw:ol)[Math.random()*(nw.length||ol.length)|0];if(!sp)return;
  let x,z,t=0;do{const a=rnd(6.28),r=rnd(28,72);x=Math.cos(a)*r;z=Math.sin(a)*r;t++}while(t<80&&(Math.hypot(x-P.x,z-P.z)<24||W.height(x,z)<W.WY+.6||W.slope(x,z)>.4||W.trees.some(q=>Math.hypot(q.x-x,q.z-z)<3)||W.rocks.some(q=>Math.hypot(q.x-x,q.z-z)<q.r+2)||R.caps.some(q=>Math.hypot(q.x-x,q.z-z)<30)));
  const S=SP[sp];if(!S.N)design(sp);const r=Math.max(.75,S.L*.6+S.ch*1.5+S.sn[0]),c={sp,S,x,z,r,g:[],m:null};
  if(!SIM){c.m=makeAnimal(sp);c.m.g.position.set(x,W.height(x,z),z);c.m.g.rotation.y=rnd(6.28);c.c=cageMesh(r,Math.max(1.1,S.N[1]+S.hr*2+(S.horn==='antler'?.7:.2)));c.c.position.set(x,W.height(x,z)-.05,z);scene.add(c.m.g,c.c)}
  const K=Object.keys(POOL[wi]).filter(k=>k!=='gold');for(let i=0;i<2+(wi>1?1:0);i++){const a=i*2.1+rnd(1),q=spawn(K[Math.random()*K.length|0],0,{x:x+Math.cos(a)*(r+2.4),z:z+Math.sin(a)*(r+2.4)});q.grd=c;c.g.push(q)}
  R.caps.push(c);
}
const capOpen=c=>c.g.every(q=>q.dead||q.gone);
function rmCap(c){if(c.m){scene.remove(c.m.g,c.c)}const i=R.caps.indexOf(c);if(i>=0)R.caps.splice(i,1)}
function rescue(c){
  const o=G.pets[c.sp];snd.up();puff(c.x,W.height(c.x,c.z)+.7,c.z,'#ff8fb0',30,2.4,.12,3,1.2,1);puff(c.x,W.height(c.x,c.z)+.5,c.z,'#8a6a48',22,4,.1,3);
  if(o){petXp(c.sp,petNeed(o.lv)*.7);toast(jo(c.S.n,'을','를')+' 구했어요! 더 친해졌어요',1)}
  else{G.pets[c.sp]={lv:1,xp:0};if(G.out.length<maxOut()){G.out.push(c.sp);addPet(c.sp,c.x,c.z,c.m?c.m.g.rotation.y:0)}else R.newP=1;toast(jo(c.S.n,'을','를')+' 구했어요! 이제 친구예요',1)}
  R.tm++;gainXp(Math.round(30*(1+.25*(REG[wi].lv[0]-1))));rmCap(c);R.capT=25;save();
}
function hurt(d,a){
  if(P.inv>0||P.dead||mode!=='hunt')return;if(R.shield>0)d*=.5;if(P.wp)d*=1.12;d*=(1-pv('def'))*(1-.03*G.gear.coat);d=Math.max(1,Math.round(d*rnd(.92,1.08)));
  P.hp-=d;P.inv=.45;P.combat=7;shake=Math.max(shake,.3);snd.hurt();if(R.stat)R.stat.dmg+=d;hurtd.push({a:Math.atan2(a.x-P.x,a.z-P.z),l:1});num(P.x,P.y+1.3,P.z,'-'+d,'#ff6a55',24);if(P.pn<=0)P.bite=0;
  if(P.hp<=0){P.hp=0;P.dead=.001;const l=Math.round(R.g*.3);G.g=Math.max(0,G.g-l);R.lost=l;R.end=2.4;save()}
}
/* ---------- 동료 ---------- */
function addPet(sp,x,z,yaw=0){const p={sp,S:SP[sp],x,z,y:W.height(x,z),yaw,v:0,cd:0,yo:0,m:SIM?null:makeAnimal(sp),t:rnd(5),lunge:0};if(p.m){p.m.g.scale.setScalar(sp==='gumiho'?1.35:1);scene.add(p.m.g);place(p)}R.pets.push(p);hudS();return p}
const petD=p=>PET[p.sp].pd*(1+.1*(G.pets[p.sp].lv-1))*lvm()*(1+.1*G.st[3])*(hm().pet||1)*(1+pv('pet'))*(R.howl>0?2:1);
function stepPet(p,i,dt){
  p.cd-=dt;p.lunge=Math.max(0,p.lunge-dt*3.2);
  let t=R.tgt&&alive(R.tgt)&&!(R.tgt.tired>0)&&Math.hypot(R.tgt.x-P.x,R.tgt.z-P.z)<32?R.tgt:null;
  if(!t){let b=14;for(const a of R.an)if(alive(a)&&!(a.tired>0)&&['chase','wind','act'].includes(a.st)&&a.d<b){b=a.d;t=a}}
  const run=Math.max(8.8,6.8*spd());
  if(t){const d=Math.hypot(t.x-p.x,t.z-p.z),rr=t.r+p.S.L*.5+.35,n=Math.atan2(t.x-p.x,t.z-p.z);
    if(d>rr)goTo(p,t.x-Math.sin(n+i*1.2-.6)*rr*.5,t.z-Math.cos(n+i*1.2-.6)*rr*.5,run,dt,8);else{p.v=lerp(p.v,0,dt*10);p.yaw=turn(p.yaw,n,9*dt)}
    if(d<rr+.35&&p.cd<=0){p.cd=1.15;p.lunge=1;damage(t,petD(p),{pet:1})}}
  else{const n=P.yaw+[-1.05,1.25,2.6][i],tx=P.x+Math.sin(n)*1.9,tz=P.z+Math.cos(n)*1.9,d=Math.hypot(tx-p.x,tz-p.z);
    if(d>45){p.x=tx;p.z=tz}if(d>.9)goTo(p,tx,tz,Math.min(run,.9+d*2.3),dt,8);else p.v=lerp(p.v,0,dt*8)}
  p.x+=Math.sin(p.yaw)*p.v*dt;p.z+=Math.cos(p.yaw)*p.v*dt;p.bumpT=(p.bumpT||0)-dt;collide(p,.2);if(p.bump){p.bump=0;if(p.bumpT<=0){p.bumpT=.35;p.bumpS=Math.random()<.5?1:-1}}
  p.y=lerp(p.y,W.height(p.x,p.z),Math.min(1,dt*14));if(p.m){p.m.atk=Math.sin(p.lunge*Math.PI);p.m.al=t?.8:0;place(p);animAnimal(p.m,dt,p.v)}
}
function skill(i){
  const p=i<0?{sp:G.me,S:meS(),x:P.x,y:P.y,z:P.z,yaw:P.yaw}:R.pets[i];if(!p||P.dead||(R.scd[p.sp]||0)>0)return;const D=PET[p.sp],lv=1+.08*(G.pets[p.sp].lv-1);
  let t=R.tgt&&alive(R.tgt)&&R.tgt.d<35?R.tgt:null;if(!t){let b=28;for(const a of R.an)if(alive(a)&&a.d<b&&!(a.tired>0)){b=a.d;t=a}}
  const near=(r,f)=>{for(const a of [...R.an])if(alive(a)&&a.d<r)f(a)},leap=m=>{if(!t)return 0;p.x=t.x-Math.sin(t.yaw)*(t.r+.4);p.z=t.z-Math.cos(t.yaw)*(t.r+.4);p.yaw=t.yaw;p.lunge=1;puff(t.x,t.y+.6,t.z,p.S.c,24,4,.12,3);damage(t,petD(p)*m,{pet:1});return 1};
  switch(p.sp){
    case 'fox':near(75,a=>a.rv=10*lv);R.rv=10;snd.yip();break;
    case 'rabbit':R.fast=6*lv;break;
    case 'raccoon':{const g=Math.round((15+G.lv*7)*lv);G.g+=g;R.g+=g;P.herb+=1;P.amm+=5;hudW();puff(p.x,p.y+.2,p.z,W.Q.d,20,3,.13,4);toast(`약초 하나, 총알 5발, 열매 ${g}개를 찾았어요`);snd.get();break}
    case 'deer':{const h=Math.round(mhp()*.3*Math.min(1.6,lv));P.hp=Math.min(mhp(),P.hp+h);num(P.x,P.y+2,P.z,'+'+h,'#a5ef7a',24);puff(P.x,P.y+1,P.z,'#a5ef7a',26,2,.1,3,1,0);snd.get();break}
    case 'boar':if(!leap(2.2))return;if(t.hp>0)t.stun=2;break;
    case 'goat':R.shield=5*lv;break;
    case 'arctic':near(14,a=>{if(!a.boss||a.st!=='act')a.stun=a.boss?1.5:3.5;puff(a.x,a.y+.6,a.z,'#dff2ff',14,2,.12)});snd.n(5000,.6,.3,'highpass');break;
    case 'wolf':R.howl=8*lv;snd.howl();break;
    case 'leopard':if(!leap(4.2))return;break;
    case 'bear':near(12,a=>a.stun=a.boss?1.2:2.5);shake=.4;puff(p.x,p.y+.3,p.z,W.Q.d,30,8,.2,2);snd.growl();break;
    case 'tiger':if(!leap(5.5))return;shake=.3;snd.growl();break;
    case 'gumiho':for(let k=0;k<9;k++){const an=k/9*6.28;mkFire({x:p.x+Math.cos(an)*.8,y:p.y+1.4+rnd(.6),z:p.z+Math.sin(an)*.8,vx:Math.cos(an)*5,vy:3,vz:Math.sin(an)*5,l:4,d:petD(p)*.95,h:.35},'#8fc4ff')}snd.fire();break;
  }
  if(i<0&&(p.x!==P.x||p.z!==P.z)){P.x=p.x;P.z=p.z;P.yaw=p.yaw;P.bite=.2;P.bh=1;P.bs=0;P.inv=Math.max(P.inv,.4)}R.scd[p.sp]=D.cd;num(p.x,p.y+1.1,p.z,D.s+'!','#ffcf7a',20);
}
/* ---------- 주인공 동물 ---------- */
const spd=()=>hm().spd*(1+pv('spd'))*(R&&R.fast>0?1.4:1),meS=()=>SP[G.me],meR=()=>Math.max(meS().L*.45,meS().ch*1.1)*hm().k;
function camDir(){const c=Math.cos(P.cp);return[Math.sin(P.cy)*c,Math.sin(P.cp),Math.cos(P.cy)*c]}
const CM={x:0,y:0,z:0,d:3.3};
function updCam(dt){
  const S=meS(),k=hm().k,[dx,dy,dz]=camDir(),rx=-Math.cos(P.cy),rz=Math.sin(P.cy),want=(2.7+S.L*k*1.7)*(1-.3*P.aim),sh=P.wp?.62:.28,ph=S.H*k*.95+(P.wp?.72:.5)-P.cr*.12;
  const bx=P.x,by=P.y+ph+P.yo*.4,bz=P.z;let D=want;for(let i=1;i<=7;i++){const q=want*i/7,x=bx-dx*q+rx*sh,y=by-dy*q,w=bz-dz*q+rz*sh;if(y<W.height(x,w)+.22||W.rocks.some(o=>Math.hypot(o.x-x,o.z-w)<o.r*.95&&y<o.h+o.s*.35)||W.trees.some(o=>Math.hypot(o.x-x,o.z-w)<o.r*o.s+.1)){D=Math.max(1.1,want*(i-1)/7);break}}
  CM.d=D<CM.d?lerp(CM.d,D,Math.min(1,dt*18)):lerp(CM.d,D,Math.min(1,dt*6));
  CM.x=bx-dx*CM.d+rx*sh;CM.z=bz-dz*CM.d+rz*sh;CM.y=Math.max(by-dy*CM.d,W.height(CM.x,CM.z)+.25);
}
// 활과 총
const mzl=()=>{const w=hum&&hum.wpn,S=meS(),k=hm().k,h=w?w.h:(S.ys+S.ch*1.1)*k+.2;return[P.x+Math.sin(P.yaw)*S.L*.16*k,P.y+h,P.z+Math.cos(P.yaw)*S.L*.16*k]};
function shoot(ch){
  const [dx,dy,dz]=camDir(),h=cast(CM.x,CM.y,CM.z,dx,dy,dz,150,CM.d*.95),[ox,oy,oz]=mzl();let vx=h.x-ox,vy=h.y-oy,vz=h.z-oz;const l=Math.hypot(vx,vy,vz)||1;vx/=l;vy/=l;vz/=l;P.rec=1;P.combat=Math.max(P.combat,2);
  if(P.wp===1){const s=36+40*ch,a={x:ox+vx*.4,y:oy+vy*.4,z:oz+vz*.4,vx:vx*s,vy:vy*s,vz:vz*s,l:3,d:sdmg(1)*(.35+.65*ch),m:null};if(!SIM){a.m=arrowMesh();scene.add(a.m)}R.ar.push(a);snd.bow();P.cd=.2;return}
  P.mag--;P.cd=.95;snd.gun();snd.bolt();shake=Math.max(shake,.2);P.cp=Math.min(1.1,P.cp+.018);const g=cast(ox+vx*.5,oy+vy*.5,oz+vz*.5,vx,vy,vz,150),mx=ox+vx*.8,my=oy+vy*.8,mz=oz+vz*.8;
  puff(mx,my,mz,'#ffd27a',8,1.4,.12,.6,.14,0);puff(mx,my,mz,'#c9c4ba',9,.9,.18,.8,.9,-.6);if(!SIM){flash.position.set(mx,my,mz);flash.intensity=26;const p=trL.geometry.attributes.position;p.setXYZ(0,mx,my,mz);p.setXYZ(1,g.x,g.y,g.z);p.needsUpdate=true;trL.material.opacity=.8}
  // 총소리에 가까운 몬스터가 몰려온다
  for(const a of R.an)if(!a.dead&&Math.hypot(a.x-P.x,a.z-P.z)<30){if(a.D.k==='prey')startFlee(a,4);else if(a!==g.a)aggro(a)}
  if(g.a&&g.a.D)damage(g.a,sdmg(2),{head:g.head});else if(g.a)puff(g.x,g.y,g.z,g.a==='w'?'#b08a5a':W.Q.d,10,2.5,.08,2.5);hudW();
}
const flash=new THREE.PointLight('#ffb860',0,16,1.6);scene.add(flash);
const trL=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,0,0],3)),new THREE.LineBasicMaterial({color:'#fff2c0',transparent:true,opacity:0}));trL.frustumCulled=false;scene.add(trL);
function setWp(w){if(w===P.wp)return;P.wp=w;P.draw=0;P.rel=0;P.cd=Math.max(P.cd,.25);P.aimT=0;I.aim=0;snd.n(2500,.05,.25);hudW();hudS()}
function reload(){if(P.wp===2&&P.rel<=0&&P.mag<5&&P.amm>0){P.rel=1.8;for(const t of [.2,.7,1.4])snd.n(3000,.05,.3,'highpass',t);hudW()}}
function stepGun(dt){
  P.rec=Math.max(0,P.rec-dt*4.5);P.aimT-=dt;const free=P.dod<=0&&P.pn<=0;
  if(P.wp===1&&free){if(I.fire&&P.cd<=0){P.draw=Math.min(1,P.draw+dt/.8);P.aimT=.6}else if(P.draw>0){if(P.draw>.18)shoot(P.draw);P.draw=0;P.aimT=.5}}
  if(P.wp===2){if(P.rel>0){P.rel-=dt;if(P.rel<=0){const n=Math.min(5-P.mag,P.amm);P.mag+=n;P.amm-=n;hudW()}}
    else if((I.fire||I.fireP)&&free){P.aimT=.8;if(P.cd<=0){if(P.mag>0){if(Math.abs(wrap(P.yaw-P.cy))<.6||P.aim>.8){shoot(1);if(!P.mag)reload()}}else if(P.amm>0)reload();else{P.cd=.5;toast('총알이 없어요. 몬스터를 잡으면 나와요')}}}}
  P.aim=clamp(P.aim+(P.wp&&(I.aim||P.aimT>0)?dt*7:-dt*4),0,1);
}
// 바라보는 쪽에서 노릴 동물
function aimT(r,wide=.75){let t=null,b=1e9;for(const a of R.an){if(a.dead||a.gone)continue;const d=Math.hypot(a.x-P.x,a.z-P.z)-a.r,g=Math.abs(wrap(Math.atan2(a.x-P.x,a.z-P.z)-P.cy));if(d>r||(g>wide&&d>1.2)||g>1.6)continue;const s=d+g*5+(a.tired>0?4:0);if(s<b){b=s;t=a}}return t}
const calmA=a=>['idle','walk','alert'].includes(a.st)&&a.aw<1&&!(a.tired>0);
function bite(){
  const t=aimT(2.6,1);P.combo=P.ct>0?(P.combo+1)%3:0;P.ct=1;P.cd=hm().cd*(P.combo===2?1.35:1);P.bite=.24;P.bh=0;P.bt=t;
  P.yaw=t?Math.atan2(t.x-P.x,t.z-P.z):P.cy;const gap=t?Math.max(0,Math.hypot(t.x-P.x,t.z-P.z)-t.r-meR()*.7):.5;P.bs=Math.min(11,gap/.13);snd.n(1500,.09,.22,'bandpass');
}
function pounce(){
  if(P.pc>0||P.sta<16||P.pn>0||P.dod>0)return;const t=aimT(8.5,.5),d=t?Math.hypot(t.x-P.x,t.z-P.z):6,l=clamp(d-(t?t.r*.6:0),2,8);
  P.pt=t;P.pcalm=t&&calmA(t);P.yaw=t?Math.atan2(t.x-P.x,t.z-P.z):P.cy;P.pn=P.pT=.34+l*.028;P.ps=l/P.pT;P.pc=pcd();P.sta-=16;P.bite=0;P.inv=Math.max(P.inv,.25);I.cr=0;snd.n(700,.25,.3,'bandpass');
}
function land(){
  P.yo=0;puff(P.x,P.y+.1,P.z,W.Q.d,10,3,.11,1.5);snd.n(260,.14,.5);let n=0;
  for(const a of [...R.an]){if(!alive(a))continue;const d=Math.hypot(a.x-P.x,a.z-P.z);if(d>a.r+meR()+1.05)continue;n++;
    damage(a,wdmg(1)*(a===P.pt?1:.6),{head:a===P.pt&&P.pcalm});if(alive(a)&&!a.boss&&!(a.tired>0))a.stun=Math.max(a.stun,.55)}
  if(n)shake=Math.max(shake,.22);
}
function press(k){
  if(mode!=='hunt'||paused||P.dead)return;
  if(k==='dodge'&&P.dod<=0&&P.pn<=0&&P.sta>=22){let f=I.f,r=I.r;if(!f&&!r)f=-1;const l=Math.hypot(f,r),s=Math.sin(P.cy),c=Math.cos(P.cy);P.dx=(s*f-c*r)/l;P.dz=(c*f+s*r)/l;P.dod=.36;P.inv=Math.max(P.inv,.36);P.sta-=22;P.bite=0;P.draw=0;P.yaw=f<0&&!r?P.yaw:Math.atan2(P.dx,P.dz);snd.n(900,.2,.25)}
  if(k==='w1')setWp(0);if(k==='w2')setWp(1);if(k==='w3')setWp(2);if(k==='wn')setWp((P.wp+1)%3);if(k==='reload'){if(P.wp===2)reload();else pounce()}
  if(k==='pounce')pounce();if(k==='me')skill(-1);if(k==='s1')skill(0);if(k==='s2')skill(1);if(k==='s3')skill(2);if(k==='crouch')I.cr^=1;
  if(k==='herb'){if(P.herb<=0)toast('약초가 없어요');else if(P.hp<mhp()){P.herb--;const h=Math.round(mhp()*.4);P.hp=Math.min(mhp(),P.hp+h);num(P.x,P.y+1.4,P.z,'+'+h,'#a5ef7a',24);puff(P.x,P.y+.6,P.z,'#a5ef7a',18,2,.09,3,.9,0);snd.get();hudW()}}
}
function stepPlayer(dt){
  P.cd-=dt;P.inv-=dt;P.combat-=dt;P.pc-=dt;P.ct-=dt;R.bush=inBush();for(const k of ['shield','fast','howl','rv'])R[k]=(R[k]||0)-dt;for(const k in R.scd)R.scd[k]-=dt;
  const wet=W.height(P.x,P.z)<W.WY-.1;let vx=0,vz=0;
  if(P.dead){P.dead+=dt;P.v=0;P.yo=0}
  else{
    stepGun(dt);const fire=!P.wp&&(I.fire||I.fireP);I.fireP=0;if(fire&&P.cd<=0&&P.bite<=0&&P.dod<=0&&P.pn<=0)bite();
    const l=Math.hypot(I.f,I.r),busy=P.bite>0||P.pn>0||P.dod>0;P.sprint=I.sprint&&l>.3&&P.sta>1&&!P.ex&&P.aim<.3;if(P.sprint&&I.cr)I.cr=0;P.cr=lerp(P.cr,I.cr?1:0,Math.min(1,dt*10));
    if(P.sprint){if(!(R.fast>0))P.sta-=dt*10;if(P.sta<=1)P.ex=1}else P.sta=Math.min(100,P.sta+dt*24*(1+pv('sta')+.1*G.gear.leg));if(P.sta>25)P.ex=0;
    const sp=(P.sprint?8.8:I.cr?2.5:P.aim>.3?3.2:4.6)*spd()*(wet?.6:1);
    if(P.pn>0){P.pn-=dt;const s=Math.sin(P.yaw),c=Math.cos(P.yaw);vx=s*P.ps;vz=c*P.ps;P.yo=Math.sin(Math.PI*clamp(1-P.pn/P.pT,0,1))*1.15;if(P.pn<=0){land();P.vx=P.vz=0}}
    else if(P.dod>0){P.dod-=dt;vx=P.dx*11.5;vz=P.dz*11.5}
    else if(P.bite>0){P.bite-=dt;const go=P.bite>.11;vx=go?Math.sin(P.yaw)*P.bs:0;vz=go?Math.cos(P.yaw)*P.bs:0;
      if(!go&&!P.bh){P.bh=1;const t=P.bt;if(t&&alive(t)&&Math.hypot(t.x-P.x,t.z-P.z)<t.r+meR()+.75){damage(t,wdmg(0)*(P.combo===2?1.6:1),{});shake=Math.max(shake,.1)}}}
    else if(l>.05){const m=Math.min(1,l)/l,s=Math.sin(P.cy),c=Math.cos(P.cy);vx=(s*I.f-c*I.r)*m*sp;vz=(c*I.f+s*I.r)*m*sp}
    if(!busy){const b=Math.min(1,dt*10);P.vx=lerp(P.vx,vx,b);P.vz=lerp(P.vz,vz,b)}else{P.vx=vx;P.vz=vz}
    P.v=Math.hypot(P.vx,P.vz);P.x+=P.vx*dt;P.z+=P.vz*dt;collide(P,.3);
    if(P.pn<=0)for(const a of R.an)if(!a.dead){const dx=P.x-a.x,dz=P.z-a.z,d=Math.hypot(dx,dz),m=a.r*.75+meR()*.55;if(d<m&&d>.01&&a.yo<.4){P.x=a.x+dx/d*m;P.z=a.z+dz/d*m}}
    if(!busy&&P.aim>.05)P.yaw=turn(P.yaw,P.cy,14*dt);else if(!busy&&P.v>.4)P.yaw=turn(P.yaw,Math.atan2(P.vx,P.vz),9*dt);
    P.step+=P.v*dt;if(P.step>(P.sprint?2.2:1.2)){P.step=0;if(P.cr<.5)snd.step();if(wet)puff(P.x,W.WY+.1,P.z,'#d8f0f5',6,1.5,.07,2);else if(P.sprint)puff(P.x,P.y+.05,P.z,W.Q.d,3,.8,.09,.8,.5,1)}
    const mh=mhp();if(P.combat<=0)P.hp=Math.min(mh,P.hp+mh*(Math.hypot(P.x,P.z)<9?.12:.014)*dt);P.hp=Math.min(mh,P.hp+pv('regen')*mh*.01*dt);
    let t=null;for(const c of R.caps)if(Math.hypot(c.x-P.x,c.z-P.z)<c.r+meR()+1.1)t=c;R.near=t;
    if(t&&I.tame&&capOpen(t)){P.hold+=dt;if(P.hold>.9){P.hold=0;rescue(t)}}else P.hold=0;
    for(const c of R.caps){const dx=P.x-c.x,dz=P.z-c.z,d=Math.hypot(dx,dz),m=c.r+.35;if(d<m&&d>.01){P.x=c.x+dx/d*m;P.z=c.z+dz/d*m}}
    if((R.capT=(R.capT||0)-dt)<=0&&R.caps.length<2&&!R.boss){R.capT=12;addCap()}
    R.lk=aimT(9);
    for(const h of R.herbs)if(!h.got&&Math.hypot(h.x-P.x,h.z-P.z)<1.3){h.got=1;h.m&&(h.m.visible=false);P.herb++;toast('약초를 찾았어요');snd.get();hudW()}
  }
  P.y=lerp(P.y,Math.max(W.height(P.x,P.z),W.WY-meS().H*hm().k*.45),Math.min(1,dt*16));updCam(dt);
}
/* ---------- 사냥 시작·끝 ---------- */
function clearRun(){if(!R)return;for(const a of [...R.an])rmA(a);for(const p of R.pets)p.m&&scene.remove(p.m.g);for(const f of [...R.ar,...R.fi])f.m&&scene.remove(f.m);for(const c of [...R.caps])rmCap(c);for(const h of R.herbs)h.m&&scene.remove(h.m);for(const r of rings)scene.remove(r.g);rings.length=0;R=null}
function herbMesh(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:'#4f9a3f',side:THREE.DoubleSide,roughness:.7});for(let i=0;i<7;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),m);s.scale.set(.42,.12,1.3);const a=i*.9;s.position.set(Math.sin(a)*.14,.13,Math.cos(a)*.14);s.rotation.set(-.6,a,0,'YXZ');g.add(s)}const f=new THREE.Mesh(new THREE.SphereGeometry(.075,12,10),new THREE.MeshStandardMaterial({color:'#ff5a7a',emissive:'#ff3a60',emissiveIntensity:1.6}));f.position.y=.34;g.add(f);return g}
function start(){
  clearMenu();setWorld(G.reg);clearRun();
  R={an:[],pets:[],caps:[],capT:12,ar:[],fi:[],herbs:[],scd:{},g:0,xp:0,k:0,tm:0,boss:null,tgt:null,t:0};
  Object.assign(P,{x:0,z:1.5,yaw:0,cy:0,cp:-.2,hp:mhp(),sta:100,herb:2+G.gear.herb,vx:0,vz:0,cd:0,dod:0,inv:1,dead:0,combat:0,cr:0,hold:0,ex:0,yo:0,bite:0,pn:0,pc:0,combo:0,ct:0,draw:0,aim:0,aimT:0,mag:5,amm:20+2*G.gear.gun,rel:0,rec:0});P.y=W.height(P.x,P.z);Object.assign(I,{f:0,r:0,fire:0,fireP:0,aim:0,sprint:0,cr:0,tame:0});
  mode='hunt';paused=false;for(const s in POOL[wi])for(let i=0;i<POOL[wi][s];i++)spawn(s,24);
  addCap();addCap();
  G.out=G.out.filter(p=>G.pets[p]&&p!==G.me).slice(0,maxOut());G.out.forEach((p,i)=>addPet(p,-1.6+i*1.5,-.5));
  for(let i=0;i<8;i++){let x,z;do{const a=rnd(6.28),r=rnd(20,90);x=Math.cos(a)*r;z=Math.sin(a)*r}while(W.height(x,z)<W.WY+.4);const h={x,z,m:SIM?null:herbMesh()};if(h.m){h.m.position.set(x,W.height(x,z),z);scene.add(h.m)}R.herbs.push(h)}
  if(!SIM){if(!hum||hum.i!==G.me)setHum(G.me);hum.g.visible=true}key.visible=false;
  show('hud');hudQ();hudS();hudW();if(QUEST[wi].every((q,i)=>G.q[wi][i]>=q[1]))callBoss();
  if(!SIM&&!TOUCH&&!G.seen){G.seen=1;save();help(true)}else lock();
}
function finish(){
  const r=R,dead=P.dead;save();unlock();mode='end';
  modal(`<h2>${dead?'쓰러졌어요…':'사냥 끝!'}</h2><p>${dead?`겨우 보금자리로 돌아왔어요. 모은 열매 중 ${r.lost}개를 떨어뜨렸어요.`:'무사히 보금자리로 돌아왔어요.'}</p>
  <div class="keys" style="font-size:19px"><span>사냥</span><span>${r.k}마리</span><span>구한 동물</span><span>${r.tm}마리</span><span>경험치</span><span>${r.xp}</span><span>열매</span><span>${r.g-(r.lost||0)}개</span></div><button class="btn" id="ok">보금자리로</button>`);
  $('#ok').onclick=()=>{modal();toHub(r.tm||r.newP?'pet':G.pt?'st':'reg')};
}
/* ---------- 메뉴 ---------- */
function show(id){for(const k of ['sel','hub','hud'])$('#'+k).classList.toggle('hide',k!==id);$('#tc').classList.toggle('hide',!(TOUCH&&id==='hud'))}
function modal(h){$('#mod').classList.toggle('hide',!h);$('#mod').innerHTML=h?`<div>${h}</div>`:''}
function setHum(i){if(hum)scene.remove(hum.g);hum=makeAnimal(i);hum.i=i;hum.g.scale.setScalar(ME[i].k);mountWeapons(hum,ME[i].k);scene.add(hum.g)}
function clearMenu(){for(const p of menuPets)scene.remove(p.g);menuPets=[]}
function menuScene(i,list){clearRun();clearMenu();if(!hum||hum.i!==i)setHum(i);const k0=ME[i].k,S=SP[i];hum.g.scale.setScalar(k0);Object.assign(hum,{low:0,atk:0,al:0,rest:0,dead:0});hum.wpn.g.visible=false;hum.g.position.set(0,W.height(0,0),0);hum.g.rotation.set(0,-.62,0);
  const at=[[1.0,-.75,-.75],[-1.15,-.9,.5],[.1,-2,0]];list.filter(s=>s!==i).forEach((s,j)=>{const m=makeAnimal(s),a=at[j],k=ME[s].k,o=Math.max(0,SP[s].L*k-.5)+Math.max(0,S.L*k0-.5);m.g.scale.setScalar(k);const x=a[0]+Math.sign(a[0])*o*.6,z=a[1]-o*.7;m.g.position.set(x,W.height(x,z),z);m.g.rotation.y=a[2];scene.add(m.g);menuPets.push(m)});key.visible=true}
function toSel(){mode='sel';setWorld(0);pick=G.me||'fox';show('sel');drawSel();menuScene(pick,[])}
function drawSel(){const b=(v,m)=>`<div class="bar"><u style="width:${clamp(v/m,0,1)*100}%"></u></div>`;
  $('#cards').innerHTML=STARTERS.map(s=>{const h=ME[s];return `<button class="card ${s===pick?'on':''}" data-i="${s}"><b>${SP[s].n}</b><i>특기 ${PET[s].s}</i><p>${h.d}</p><div class="st">공격${b(h.atk-.6,.6)}체력${b(h.hp-.6,.75)}발${b(h.spd-.75,.47)}은신${b(1.35-(h.stealth||1),.65)}</div></button>`}).join('');
  document.querySelectorAll('.card').forEach(e=>e.onclick=()=>{pick=e.dataset.i;snd.on();snd.yip();drawSel();menuScene(pick,[])})}
$('#go').onclick=()=>{snd.on();snd.up();G.me=pick;G.pets[pick]=G.pets[pick]||{lv:1,xp:0};G.out=pick==='fox'?[]:['fox'];save();toHub('reg')};
function toHub(t){mode='hub';if(t)tab=t;setWorld(G.reg);show('hub');menuScene(G.me,G.out);drawHub()}
const TH={};let thR,thQ=[];
function thumb(s){if(TH[s])return TH[s];if(!thQ.includes(s)){thQ.push(s);if(thQ.length===1)setTimeout(thNext,60)}return 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='}
function thNext(){const s=thQ[0];if(!s)return;
  if(!thR){thR={r:new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}),s:new THREE.Scene(),c:new THREE.PerspectiveCamera(26,1,.1,50)};thR.r.setSize(240,240);thR.r.toneMapping=THREE.ACESFilmicToneMapping;const d=new THREE.DirectionalLight('#fff',3.2);d.position.set(3,5,4);thR.s.add(d,new THREE.HemisphereLight('#fff','#b99',1.6))}
  const m=makeAnimal(s),S=SP[s];m.t=1;animAnimal(m,.01,0);thR.s.add(m.g);const hd=S.horn==='antler'?.5:0,top=Math.max(S.N[1]+S.hr*(S.ear==='lg'?2.6:1.9)+hd,S.tails?S.H*2.6:0),w=S.L+S.tail[0]*.8+S.sn[0]+.3,z=Math.max(top*1.15,w*.85);const cy=top*.5,cz=(S.N[2]+S.sn[0]-S.L*.5-S.tail[0]*.7)/2+.05;thR.c.position.set(z*1.55,cy+z*.35,cz+z*1.75);thR.c.lookAt(0,cy,cz);thR.r.render(thR.s,thR.c);TH[s]=thR.r.domElement.toDataURL();thR.s.remove(m.g);
  thQ.shift();document.querySelectorAll(`img[data-s="${s}"]`).forEach(e=>e.src=TH[s]);if(thQ.length)setTimeout(thNext,30)}
let petSel='';
function drawHub(){
  $('#top').innerHTML=`<b>${nm()}</b> &nbsp;레벨 ${G.lv}<div class="xp"><u style="width:${G.xp/need(G.lv)*100}%"></u></div><p>열매 ${G.g.toLocaleString()}개</p>`;
  $('#tabs').innerHTML=[['reg','사냥터'],['pet','동물 친구'],['gear','몸 단련'],['st','능력']].map(([k,n])=>`<button data-t="${k}" class="${tab===k?'on':''}">${n}${k==='st'&&G.pt?'<em></em>':''}</button>`).join('');
  document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;snd.on();$('#body').scrollTop=0;drawHub()});
  const B=$('#body');
  if(tab==='reg'){B.innerHTML=REG.map((r,i)=>{const u=unlocked(i);return `<button class="reg ${G.reg===i?'on':''}" data-i="${i}" ${u?'':'disabled'} style="background:linear-gradient(100deg,${r.g[1]},${r.leaf[0]} 60%,${r.sky[0]})"><span>권장 레벨 ${r.lv[0]}~${r.lv[1]}</span><b>${r.n}</b><p>${u?r.sub:`${REG[i-1].n}의 우두머리를 이기면 열려요`}</p>${u?`<p>${QUEST[i].map((q,j)=>`${SP[q[0]].n} ${G.q[i][j]}/${q[1]}`).join(' · ')}${G.boss[i]?' · 우두머리 '+G.boss[i]+'번 이김':''}</p>`:''}</button>`}).join('');
    B.querySelectorAll('.reg').forEach(b=>b.onclick=()=>{G.reg=+b.dataset.i;save();snd.get();setWorld(G.reg);menuScene(G.me,G.out);drawHub()})}
  if(tab==='pet'){const o=G.pets[petSel]?petSel:G.me,p=PET[o],on=G.out.includes(o),me=o===G.me;
    B.innerHTML=`<div class="info"><b style="font-weight:400;font-size:21px">${SP[o].n}</b> 친밀도 ${G.pets[o].lv}<p>타고난 힘: ${p.p}</p><p>특기 「${p.s}」: ${p.sd}</p><div style="display:flex;gap:10px;margin-top:10px">${me?'<span style="padding:8px 0">지금 이 동물로 사냥하고 있어요</span>':`<button class="btn s" id="pm">이 동물로 사냥하기</button><button class="btn s g" id="po">${on?'쉬게 하기':'데려가기'}</button>`}</div></div><p style="margin-bottom:10px;color:var(--mut)">함께 갈 친구 ${G.out.length}/${maxOut()} ${maxOut()<3?'(레벨 10에 셋까지)':''} · 모은 동물 ${Object.keys(G.pets).length}/12</p><div class="pets">`+Object.keys(PET).map(s=>{const h=G.pets[s],i=G.out.indexOf(s);return `<button class="pet ${s===o?'on':''} ${h?'':'no'}" data-s="${s}">${s===G.me?'<em style="background:var(--leaf)">나</em>':i>=0?`<em>함께</em>`:''}<img data-s="${s}" src="${thumb(s)}" alt="${h?SP[s].n:'아직 못 만난 동물'}">${h?SP[s].n+`<small>친밀도 ${h.lv}</small>`:'???<small>'+(s==='gumiho'?'달빛 고원의 우두머리':REG[CAPT.findIndex(q=>q.includes(s))].n)+'</small>'}</button>`}).join('')+'</div>';
    B.querySelectorAll('.pet').forEach(b=>b.onclick=()=>{if(G.pets[b.dataset.s]){petSel=b.dataset.s;drawHub()}else toast('아직 못 만난 동물이에요. 몬스터에게 붙잡힌 동물을 찾아 구해 주세요')});
    if(!me){$('#po').onclick=()=>{if(on)G.out=G.out.filter(q=>q!==o);else{if(G.out.length>=maxOut())G.out.shift();G.out.push(o)}snd.on();snd.yip();save();menuScene(G.me,G.out);drawHub()};
      $('#pm').onclick=()=>{const was=G.me;G.out=G.out.filter(q=>q!==o);if(on)G.out.push(was);G.me=o;snd.on();snd.up();save();menuScene(G.me,G.out);drawHub()}}}
  if(tab==='gear'){B.innerHTML=GEAR.map(([k,n,d])=>{const l=G.gear[k],c=cost(l),m=l>=10;return `<div class="row"><div class="x"><b>${n}</b> ${l}단계<p>한 단계마다 ${d}</p></div><button class="btn s" data-k="${k}" ${m||G.g<c?'disabled':''}>${m?'최고':'열매 '+c.toLocaleString()+'개'}</button></div>`}).join('');
    B.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,c=cost(G.gear[k]);if(G.g<c)return;G.g-=c;G.gear[k]++;snd.on();snd.up();save();drawHub()})}
  if(tab==='st'){B.innerHTML=`<div class="info">남은 능력 점수 ${G.pt} · 레벨이 오를 때마다 1점을 얻어요</div>`+STAT.map(([n,d],i)=>`<div class="row"><div class="x"><b>${n}</b> ${G.st[i]}<p>1점마다 ${d}</p></div><button class="btn s" data-i="${i}" ${G.pt?'':'disabled'}>올리기</button></div>`).join('')+`<div class="row"><div class="x"><p>물기 피해 ${Math.round(wdmg(0))} · 덮치기 피해 ${Math.round(wdmg(1))} · 활 피해 ${Math.round(sdmg(1))} · 총 피해 ${Math.round(sdmg(2))} · 최대 체력 ${mhp()}</p></div></div><div class="row"><div class="x"><b>소리</b></div><button class="btn s g" id="sn">${G.snd?'켜짐':'꺼짐'}</button></div>`;
    B.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{if(!G.pt)return;G.pt--;G.st[+b.dataset.i]++;snd.on();snd.get();save();drawHub()});$('#sn').onclick=()=>{G.snd^=1;save();snd.on();drawHub()}}
  $('#foot').innerHTML=`<button class="btn" id="hunt">${ro(REG[G.reg].n)} 사냥 가기</button>`;$('#hunt').onclick=()=>{snd.on();start()};
}
function help(first){paused=true;unlock();modal(`<h2>${first?'사냥하는 법':'잠깐 쉬는 중'}</h2>${first?'<p>몬스터를 물리치고, 붙잡힌 동물을 구해 친구로 만들어요. 지도의 분홍 하트가 붙잡힌 동물이에요.</p>':''}<div class="keys">
 <span><kbd>W A S D</kbd></span><span>움직이기 (마우스로 둘러보기)</span><span><kbd>왼쪽 클릭</kbd></span><span>물기: 세 번째는 더 세게 물어요</span><span><kbd>오른쪽 클릭</kbd></span><span>덮치기: 눈치채지 못한 몬스터에게는 급소!</span>
 <span><kbd>1 2 3</kbd></span><span>이빨 · 활 · 총 바꾸기 (마우스 휠도 돼요)</span><span><kbd>활 · 총</kbd></span><span>왼쪽 클릭으로 쏘기(활은 당겼다 놓기), 오른쪽 클릭으로 자세히 겨누기</span><span><kbd>R</kbd></span><span>총 장전. 총소리는 몬스터를 부르고, 활과 총을 들면 더 아프게 맞아요</span>
 <span><kbd>C</kbd></span><span>살금살금: 풀숲에서는 거의 안 들켜요</span><span><kbd>Shift</kbd></span><span>달리기</span><span><kbd>Space</kbd></span><span>피하기: 빨간 느낌표가 뜨면 누르기</span>
 <span><kbd>E</kbd></span><span>붙잡힌 동물 구하기 (누르고 있기)</span><span><kbd>Q</kbd></span><span>내 특기: ${PET[G.me].s}</span><span><kbd>F G V</kbd></span><span>친구들의 특기</span><span><kbd>H</kbd></span><span>약초 먹고 회복</span></div>
 <button class="btn" id="rs">${first?'사냥 시작':'계속하기'}</button>${first?'':'<button class="btn g" id="hm">보금자리로 돌아가기</button>'}`);
 $('#rs').onclick=()=>{modal();paused=false;snd.on();lock()};if(!first)$('#hm').onclick=()=>{modal();paused=false;finish()}}
/* ---------- 사냥 화면 글자 ---------- */
function hudQ(){if(SIM||!R)return;$('#qs').innerHTML=`<b>${REG[wi].n}</b>`+(R.boss?`<p>우두머리를 쓰러뜨려요</p>`:R.bossDone?'<p class="ok">우두머리를 이겼어요!</p>':QUEST[wi].map((q,i)=>{const c=G.q[wi][i];return `<p class="${c>=q[1]?'ok':''}">${SP[q[0]].n} ${c}/${q[1]}</p>`}).join(''))}
function hudW(){if(SIM)return;$('#wp').innerHTML=(P.wp===2?`<b>${P.mag}</b> / ${P.amm}<br>`:'')+`<b>${WN[P.wp]}</b><br>${TOUCH?'':[1,2,3].map(i=>`<kbd style="${P.wp===i-1?'background:#d9621e':''}">${i}</kbd>`).join('')+'<br>'}약초 ${P.herb}`}
function hudS(){if(SIM||!R)return;$('#sk').innerHTML=[['Q',PET[G.me].s,G.me],...R.pets.map((p,i)=>['FGV'[i],PET[p.sp].s,p.sp])].map(([k,n])=>`<div class="sk"><kbd>${k}</kbd>${n}<u></u></div>`).join('')+'<div class="sk"><kbd>'+(P.wp===2?'T':P.wp?'R':'우클릭')+'</kbd>덮치기<u></u></div>';R.skE=[...document.querySelectorAll('#sk .sk')];if(TOUCH)touchSk()}
let lastH='';function hudT(){
  const m=mhp();$('#hpb').style.width=P.hp/m*100+'%';$('#stb').style.width=P.sta+'%';$('#xpb').style.width=G.xp/need(G.lv)*100+'%';const s=`${Math.ceil(P.hp)}|${m}|${G.lv}|${G.g}`;if(s!==lastH){lastH=s;$('#hpt').textContent=`${Math.ceil(P.hp)} / ${m}`;$('#nm').textContent=`${nm()} 레벨 ${G.lv}`;$('#gd').textContent=`열매 ${G.g.toLocaleString()}`}
  const pe=R.skE[R.skE.length-1];pe.style.opacity=P.pc>0?.55:1;pe.lastChild.style.width=(1-Math.max(0,P.pc)/pcd())*100+'%';
  [{sp:G.me},...R.pets].forEach((p,i)=>{const e=R.skE[i];if(!e)return;const c=Math.max(0,R.scd[p.sp]||0);e.style.opacity=c?.55:1;e.lastChild.style.width=(1-c/PET[p.sp].cd)*100+'%'});
  const b=R.boss;$('#bb').classList.toggle('hide',!b);if(b){$('#bb span').textContent=b.n;$('#bb u').style.width=b.hp/b.mhp*100+'%'}
  const t=R.near;$('#act').classList.toggle('hide',!t);if(t){$('#act span').textContent=capOpen(t)?`${TOUCH?'':'E 누르고 있기: '}${t.S.n} 구하기`:'지키는 몬스터를 먼저 물리쳐요';$('#act u').style.width=P.hold/.9*100+'%'}
}
const _pj=new THREE.Vector3();
const proj=(x,y,z)=>{_pj.set(x,y,z).project(cam);return _pj.z>1||_pj.z<-1?null:[(_pj.x+1)/2*VW,(1-_pj.y)/2*VH]};
function drawO(dt){
  X.setTransform(DPR,0,0,DPR,0,0);X.clearRect(0,0,VW,VH);if(mode!=='hunt')return;
  const tx=(t,x,y,s,c,al='center')=>{X.font=`${s}px Jua,sans-serif`;X.textAlign=al;X.lineWidth=4;X.strokeStyle='#1a120bcc';X.lineJoin='round';X.strokeText(t,x,y);X.fillStyle=c;X.fillText(t,x,y)};
  if(R.shield>0||R.rv>0||R.fast>0){const c=R.shield>0?'#ffe08a':R.fast>0?'#c8ffb0':'#ffb35c';const g=X.createRadialGradient(VW/2,VH/2,VH*.45,VW/2,VH/2,VH*.95);g.addColorStop(0,c+'00');g.addColorStop(1,c+'44');X.fillStyle=g;X.fillRect(0,0,VW,VH)}
  const low=P.hp/mhp();if(low<.35){const g=X.createRadialGradient(VW/2,VH/2,VH*.35,VW/2,VH/2,VH*.95);g.addColorStop(0,'#c0180000');g.addColorStop(1,`rgba(190,20,0,${(.35-low)*1.6*(.8+.2*Math.sin(time*5))})`);X.fillStyle=g;X.fillRect(0,0,VW,VH)}
  for(const a of R.an){if(a.dead)continue;const h=a.y+a.yo+(a.S.N[1]+a.S.hr*2.2)*a.k+.12,p=proj(a.x,h,a.z);if(!p)continue;const f=clamp(1.25-a.d/60,.6,1.1);
    if(a.rv>0&&a.d>12){X.fillStyle='#ffb35c';X.beginPath();X.arc(p[0],p[1]+6,4.5,0,7);X.fill();tx(`${a.S.n} ${Math.round(a.d)}m`,p[0],p[1]-4,14,'#ffe0b0')}
    if(a.vis>0&&!a.boss&&a.d<50){const w=64*f;X.fillStyle='#000a';X.fillRect(p[0]-w/2-1,p[1]-1,w+2,8);X.fillStyle=a.tired>0?'#8fd05c':'#e0523a';X.fillRect(p[0]-w/2,p[1],w*a.hp/a.mhp,6);if(!(a.rv>0&&a.d>12))tx(`${a.S.n} Lv.${a.lv}`,p[0],p[1]-7,15*f,'#fff')}
    if(a.tired>0)tx('지침 '+Math.ceil(a.tired),p[0],p[1]-26*f,20*f,'#b9ef8f');
    else if(a.st==='wind')tx('!',p[0],p[1]-20,52*f,'#ff4a2c');
    else if(a.stun>0)tx('기절',p[0],p[1]-22,18*f,'#ffe28a');
    else if((a.st==='alert'||a.st==='idle')&&a.aw>.08&&a.d<45){const y=p[1]-20;X.lineWidth=5;X.strokeStyle='#0008';X.beginPath();X.arc(p[0],y,10*f,0,7);X.stroke();X.strokeStyle=a.aw>.6?'#ff8a3a':'#ffe28a';X.beginPath();X.arc(p[0],y,10*f,-1.57,-1.57+6.283*Math.min(1,a.aw));X.stroke()}
  }
  for(const c of R.caps){const d=Math.hypot(c.x-P.x,c.z-P.z);if(d>70)continue;const p=proj(c.x,W.height(c.x,c.z)+c.S.N[1]+1.5,c.z);if(p){tx('♥',p[0],p[1],22,capOpen(c)?'#9fe06a':'#ff8fb0');tx(capOpen(c)?'구해 줘요!':Math.round(d)+'m',p[0],p[1]+17,14,'#fff')}}
  nums=nums.filter(n=>(n.l-=dt)>0);for(const n of nums){const p=proj(n.x,n.y+(.9-n.l)*.9,n.z);if(p){X.globalAlpha=Math.min(1,n.l*2.5);tx(n.t,p[0],p[1],n.s,n.c);X.globalAlpha=1}}
  // 노리는 동물 표시
  if(!P.dead){const cx=VW/2,cy=VH/2,t=P.wp?null:R.lk;if(P.wp){const g=P.wp===1?20-12*P.draw:10+P.rec*12+(1-P.aim)*5,on=P.wp===1&&P.draw>=1?'#ffd23e':'#fff';for(const [q,c] of [[5,'#0007'],[2.5,on]]){X.lineWidth=q;X.strokeStyle=c;X.beginPath();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){X.moveTo(cx+a*g,cy+b*g);X.lineTo(cx+a*(g+8),cy+b*(g+8))}X.stroke()}if(P.draw>0){X.lineWidth=4;X.strokeStyle=on;X.beginPath();X.arc(cx,cy,34,-1.57,-1.57+6.283*P.draw);X.stroke()}if(P.rel>0)tx('장전 중',cx,cy+52,18,'#fff')}X.fillStyle='#fffc';X.beginPath();X.arc(cx,cy,2.5,0,7);X.fill();
    if(t&&alive(t)&&!(t.tired>0)){const p=proj(t.x,t.y+t.yo+t.S.ys*t.k,t.z);if(p){const w=clamp(170*(t.r+.35)/Math.max(1.5,t.d+1.5),16,90),pc=calmA(t),c=pc?'#ffd23e':'#fff';X.lineWidth=3;for(const [q,cc] of [[5,'#0007'],[2.5,c]]){X.lineWidth=q;X.strokeStyle=cc;X.beginPath();for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]]){X.moveTo(p[0]+a*w,p[1]+b*(w-10));X.lineTo(p[0]+a*w,p[1]+b*w);X.lineTo(p[0]+a*(w-10),p[1]+b*w)}X.stroke()}if(pc&&P.pc<=0)tx('덮치면 급소!',p[0],p[1]+w+20,16,'#ffd23e')}}
    if(R.bush&&P.cr>.5)tx('숨는 중',cx,cy+90,17,'#b9ef8f');
    if((hitm-=dt)>0){X.lineWidth=3;X.strokeStyle='#ffef9a';X.beginPath();for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]]){X.moveTo(cx+a*8,cy+b*8);X.lineTo(cx+a*16,cy+b*16)}X.stroke()}}
  hurtd=hurtd.filter(h=>(h.l-=dt)>0);for(const h of hurtd){const a=wrap(P.cy-h.a);X.save();X.translate(VW/2,VH/2);X.rotate(a);X.globalAlpha=h.l;X.strokeStyle='#ff3a20';X.lineWidth=10;X.beginPath();X.arc(0,0,105,-1.57-.35,-1.57+.35);X.stroke();X.restore()}
  // 작은 지도
  const S=TOUCH?40:VW<760?48:72,mx=TOUCH?204:VW-S-18,my=TOUCH?52:S+18,sc=S/62;X.save();X.beginPath();X.arc(mx,my,S,0,7);X.fillStyle='#2b2118b8';X.fill();X.clip();
  const pt=(x,z)=>{const dx=x-P.x,dz=z-P.z,s=Math.sin(P.cy),c=Math.cos(P.cy);return[mx+(-c*dx+s*dz)*sc,my-(s*dx+c*dz)*sc]};
  const dot=(x,z,r,c)=>{const p=pt(x,z);X.fillStyle=c;X.beginPath();X.arc(p[0],p[1],r,0,7);X.fill()};
  dot(W.lake[0],W.lake[1],W.lake[2]*sc,'#6fb4c888');for(const t of W.trees)if(Math.abs(t.x-P.x)<62&&Math.abs(t.z-P.z)<62)dot(t.x,t.z,1.2,'#ffffff3a');
  for(const a of R.an)if(!a.dead&&(a.d<24||a.rv>0||a.boss||a.vis>0))dot(a.x,a.z,a.boss?6:3.4,a.tired>0?'#9fe06a':['chase','wind','act'].includes(a.st)?'#ff4a2c':a.D.k==='pred'?'#ff9a5a':'#ffe28a');
  for(const c of R.caps){const q=pt(c.x,c.z),l=Math.hypot(q[0]-mx,q[1]-my),k=Math.min(1,(S-10)/(l||1));tx('♥',mx+(q[0]-mx)*k,my+(q[1]-my)*k+6,17,'#ff8fb0')}
  for(const h of R.herbs)if(!h.got&&(Math.hypot(h.x-P.x,h.z-P.z)<30||R.rv>0))dot(h.x,h.z,2.6,'#ff7a9a');for(const p of R.pets)dot(p.x,p.z,2.6,'#ffb35c');
  const cp=pt(0,0),q=Math.hypot(cp[0]-mx,cp[1]-my),k=Math.min(1,(S-9)/(q||1));X.fillStyle='#fff';const hx=mx+(cp[0]-mx)*k,hy=my+(cp[1]-my)*k;X.beginPath();X.moveTo(hx,hy-6);X.lineTo(hx+6,hy+5);X.lineTo(hx-6,hy+5);X.fill();
  X.fillStyle='#8fe0ff';X.beginPath();X.moveTo(mx,my-7);X.lineTo(mx+5,my+5);X.lineTo(mx-5,my+5);X.fill();X.restore();X.lineWidth=3;X.strokeStyle='#f6ecd6';X.beginPath();X.arc(mx,my,S,0,7);X.stroke();
}
/* ---------- 매 순간 ---------- */
function stepHunt(dt){
  R.t+=dt;stepPlayer(dt);
  for(const a of [...R.an]){ai(a,dt);if(!R)return;
    a.x+=Math.sin(a.yaw)*a.v*dt;a.z+=Math.cos(a.yaw)*a.v*dt;if(!a.dead)collide(a,Math.min(.5,a.r*.6));
    if(!a.dead)for(const b of R.an)if(b!==a&&!b.dead){const dx=a.x-b.x,dz=a.z-b.z,m=(a.r+b.r)*.8,d=dx*dx+dz*dz;if(d<m*m&&d>1e-4){const l=Math.sqrt(d);a.x+=dx/l*(m-l)*.3;a.z+=dz/l*(m-l)*.3}}
    a.y=lerp(a.y,W.height(a.x,a.z),Math.min(1,dt*14));
    if(a.dead>3.2)rmA(a);
    else if(a.m){const m=a.m;m.g.visible=a.d<120||a.d===undefined;if(m.g.visible){m.eat=lerp(m.eat,a.st==='idle'&&a.t>1&&!(a.tired>0)&&0?1:0,Math.min(1,dt*3));m.al=lerp(m.al,a.st==='alert'||a.st==='chase'?1:0,Math.min(1,dt*6));m.rest=lerp(m.rest,a.tired>0?1:0,Math.min(1,dt*5));
      m.atk=lerp(m.atk,a.st==='wind'?-.45:a.st==='act'?1:0,Math.min(1,dt*14));m.dead=clamp(a.dead*3.2,0,1);place(a);m.g.rotation.z=m.dead*(a.S.kind==='blob'?0:1.5);if(a.dead){m.g.position.y+=(a.S.kind==='blob'?0:a.S.ch*.75*a.k*m.dead)-Math.max(0,a.dead-2)*.6}
      animAnimal(m,dt,a.dead?0:a.v);if(m.furM)m.furM.visible=a.d<42;m.stn=a.stun>0?1:0;
      const e=a.stun>0?.12:a.st==='wind'?.1:0;if(m.em!==e){m.em=e;for(const q of m.mats)if(!q.userData.glow)q.emissive.setRGB(a.st==='wind'?e*2:e,e*.6,a.stun>0?e*2:0)}}}
  }
  for(const c of R.caps)if(c.m){const d=Math.hypot(c.x-P.x,c.z-P.z);c.m.g.visible=c.c.visible=d<110;if(d<60){c.m.al=1;animAnimal(c.m,dt,0);c.c.children[c.c.children.length-1].rotation.y+=dt*2}}
  R.pets.forEach((p,i)=>stepPet(p,i,dt));
  // 화살
  R.ar=R.ar.filter(a=>{a.l-=dt;if(a.stk){if(a.l<=0){a.m&&scene.remove(a.m);return false}return true}
    a.vy-=4*dt;const L=Math.hypot(a.vx,a.vy,a.vz),h=cast(a.x,a.y,a.z,a.vx/L,a.vy/L,a.vz/L,L*dt);
    if(h.a&&h.a.D){damage(h.a,a.d,{head:h.head});a.m&&scene.remove(a.m);return false}
    a.x=h.x;a.y=h.y;a.z=h.z;if(a.m){a.m.position.set(a.x,a.y,a.z);a.m.lookAt(a.x+a.vx,a.y+a.vy,a.z+a.vz)}
    if(h.a){a.stk=1;a.l=6;puff(a.x,a.y,a.z,h.a==='w'?'#b08a5a':W.Q.d,6,1.6,.06,1.5);snd.n(1200,.06,.3)}
    if(a.l<=0){a.m&&scene.remove(a.m);return false}return true});
  // 여우불
  R.fi=R.fi.filter(f=>{f.l-=dt;let done=f.l<=0;
    if(f.foe){const d=Math.hypot(P.x-f.x,P.z-f.z);if(d>4){const n=Math.atan2(P.x-f.x,P.z-f.z),c=Math.atan2(f.vx,f.vz),t=turn(c,n,.9*dt);f.vx=Math.sin(t)*9.5;f.vz=Math.cos(t)*9.5}if(d<.6&&Math.abs(P.y+1-f.y)<1.1&&P.inv<=0){hurt(f.d,f.a);done=true}}
    else{f.h-=dt;if(f.h<=0){let t=null,b=40;for(const a of R.an)if(alive(a)&&!(a.tired>0)&&a.d<b&&(a===R.tgt||['chase','wind','act'].includes(a.st)||!R.tgt||R.tgt.dead)){b=a.d;t=a}if(t){const dx=t.x-f.x,dy=t.y+t.S.ys*t.k-f.y,dz=t.z-f.z,l=Math.hypot(dx,dy,dz)||1;f.vx=lerp(f.vx,dx/l*17,dt*7);f.vy=lerp(f.vy,dy/l*17,dt*7);f.vz=lerp(f.vz,dz/l*17,dt*7);if(l<t.r+.4){damage(t,f.d,{pet:1});done=true}}}}
    f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;if(f.foe)f.y=Math.max(f.y,W.height(f.x,f.z)+.4);if(f.m){f.m.position.set(f.x,f.y,f.z);f.m.scale.setScalar(1+.25*Math.sin(time*22+f.l*9));if(Math.random()<dt*40)puff(f.x,f.y,f.z,f.c,1,.4,.13,.5,.4,-1)}
    if(done){puff(f.x,f.y,f.z,f.c,12,2.5,.12,1.5,.4,0);f.m&&scene.remove(f.m)}return !done});
  for(let i=rings.length;i--;){const r=rings[i];r.t-=dt;r.b.scale.setScalar(clamp(1-r.t/r.T,.01,1));if(r.t<=0){scene.remove(r.g);rings.splice(i,1)}}
  // 다시 나타나는 동물
  R.sp=(R.sp||0)-dt;if(R.sp<=0&&!R.boss){R.sp=5;const L=POOL[wi],c={};for(const a of R.an)if(!a.dead)c[a.sp]=(c[a.sp]||0)+1;const k=Object.keys(L).filter(s=>(c[s]||0)<L[s]);if(k.length)spawn(k[Math.random()*k.length|0],50)}
  if(P.dead&&(R.end-=dt)<=0&&!R.fin){R.fin=1;if(!SIM)finish()}
}
function frame(dt){
  time+=dt;UT.value=time;
  if(mode==='hunt'&&!paused){readPad();stepHunt(dt);if(mode!=='hunt')return}
  if(mode==='hunt'||mode==='end'){
    if(R&&hum){const h=hum;h.dead=clamp(P.dead*3,0,1);h.g.position.set(P.x,P.y+P.yo+h.dead*h.S.ch*hm().k*.75,P.z);h.g.rotation.set(P.pn>0?-Math.cos(Math.PI*(1-P.pn/P.pT))*.45:0,P.yaw,h.dead*1.5);
      if(!paused){h.low=lerp(h.low||0,P.cr,Math.min(1,dt*12));h.al=lerp(h.al,P.combat>0?.7:0,Math.min(1,dt*5));h.atk=lerp(h.atk,P.pn>0?.8:P.bite>.17?-.35:P.bite>0?1:0,Math.min(1,dt*26));animAnimal(h,dt,P.dead?0:P.dod>0?9:P.v);if(P.dod>0)h.g.rotation.z=Math.sin((1-P.dod/.36)*Math.PI)*.35*(P.dx*-Math.cos(P.cy)+P.dz*Math.sin(P.cy)>0?-1:1)}
      {const w=h.wpn;w.g.visible=P.wp>0;w.bow.visible=P.wp===1;w.gun.visible=w.gun.userData.arm.visible=P.wp===2;w.g.position.y=h.B.pel.position.y-h.S.ys;w.aim.rotation.set(-(P.cp)*P.aim-(P.wp===2?P.rec*.12:0)+(P.rel>0?.35:0),wrap(P.cy-P.yaw)*P.aim,0,'YXZ');w.gun.position.z=-P.rec*.09;w.bow.userData.draw(P.wp===1?P.draw:0,P.cd<=0)}
      shake=Math.max(0,shake-dt*1.6);const s=shake*shake*.5,[dx,dy,dz]=camDir();cam.position.set(CM.x+rnd(-s,s),CM.y+rnd(-s,s),CM.z+rnd(-s,s));cam.lookAt(cam.position.x+dx,cam.position.y+dy,cam.position.z+dz);
      const fv=P.pn>0?70:P.sprint&&P.v>5?69:P.wp&&I.aim?40:P.cr>.5?55:61;P.fov=lerp(P.fov,fv,Math.min(1,dt*9));if(Math.abs(cam.fov-P.fov)>.05){cam.fov=P.fov;cam.updateProjectionMatrix()}
      W.update(P.x,P.y,P.z)}
  }else if(W&&hum){
    animAnimal(hum,dt,0);for(const m of menuPets)animAnimal(m,dt,0);
    const S=hum.S,k=ME[hum.i].k,sel=mode==='sel',nar=VW<760,big=Math.max(1,(S.N[1]+S.hr*2.4)*k,(S.L+S.ch*2+S.sn[0])*k*.8),z=(sel?2.5:2.6)*big*(nar?1.45:1)+.9,off=sel||nar?0:z*.3*Math.min(1.6,VW/VH)*.62,y=W.height(0,0),h=big*.5;
    cam.fov=42;cam.position.set(off+Math.sin(time*.25)*.1,y+h+.45,z);cam.lookAt(off,y+h-z*(nar?.3:sel?.17:0),0);cam.updateProjectionMatrix();
W.update(0,y,0)}
  stepParts(dt);flash.intensity=Math.max(0,flash.intensity-dt*260);trL.material.opacity=Math.max(0,trL.material.opacity-dt*7);
  if(Math.random()<dt*.18&&W&&!W.Q.night&&!W.Q.snow)snd.bird();
  if(window.HG_cam){const c=HG_cam;cam.position.set(c[0],c[1],c[2]);cam.lookAt(c[3],c[4],c[5]);cam.fov=c[6]||40;cam.updateProjectionMatrix()}
  R3.render(scene,cam);drawO(dt);if(mode==='hunt'&&R)hudT();
}
let last=0,slow=0;function loop(t){requestAnimationFrame(loop);const raw=(t-last)/1000||.016,dt=Math.min(.05,raw);last=t;
  // 느린 컴퓨터에서는 해상도를 스스로 낮춘다
  if(!document.hidden&&mode==='hunt'&&!paused&&raw<.4){slow=clamp(slow+(raw>.026?raw:-raw*1.5),0,4);if(slow>3&&DPR>.7){slow=0;DPR=Math.max(.7,DPR*.82);R3.setPixelRatio(DPR);R3.setSize(VW,VH,false);O.width=VW*DPR;O.height=VH*DPR}}
  if(!SIM)frame(window.HG_hold?0:dt)}
/* ---------- 조작 ---------- */
const K={};
function lock(){if(TOUCH||SIM)return;const c=$('#c');try{const p=c.requestPointerLock&&c.requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(e){}}
function unlock(){if(document.pointerLockElement)document.exitPointerLock()}
let wasL=false;document.addEventListener('pointerlockchange',()=>{const l=!!document.pointerLockElement;if(wasL&&!l&&mode==='hunt'&&!paused&&!P.dead)help();wasL=l});
const KM={Space:'dodge',KeyQ:'me',KeyR:'reload',KeyT:'pounce',Digit1:'w1',Digit2:'w2',Digit3:'w3',KeyC:'crouch',ControlLeft:'crouch',KeyH:'herb',KeyF:'s1',KeyG:'s2',KeyV:'s3'};
addEventListener('keydown',e=>{if(mode!=='hunt')return;if(e.code==='Escape'||e.code==='KeyP'){if(!paused&&!P.dead)help();return}if(['Space','Tab'].includes(e.code)||e.code.startsWith('Arrow'))e.preventDefault();if(!e.repeat){K[e.code]=1;if(KM[e.code])press(KM[e.code])}});
addEventListener('keyup',e=>{K[e.code]=0});addEventListener('blur',()=>{for(const k in K)K[k]=0;I.fire=I.aim=0});
function look(x,y){const s=.0023*G.sens*(cam.fov/62);P.cy=wrap(P.cy-x*s);P.cp=clamp(P.cp-y*s,-1.1,1.15)}
if(!TOUCH){
  addEventListener('mousemove',e=>{if(mode==='hunt'&&!paused&&Math.abs(e.movementX)<400)look(e.movementX,e.movementY)});
  $('#c').addEventListener('mousedown',e=>{if(mode!=='hunt'||paused)return;snd.on();if(!document.pointerLockElement)lock();if(e.button===0){I.fire=1;I.fireP=1}if(e.button===2){if(P.wp)I.aim=1;else press('pounce')}});
  addEventListener('wheel',e=>{if(mode==='hunt'&&!paused&&Math.abs(e.deltaY)>20&&P.cd<=0)setWp((P.wp+(e.deltaY>0?1:2))%3)},{passive:true});
  addEventListener('mouseup',e=>{if(e.button===0)I.fire=0;if(e.button===2)I.aim=0;});addEventListener('contextmenu',e=>e.preventDefault());
}
const J={x:0,y:0,on:0};
function readPad(){if(BOT)return;if(TOUCH){I.f=-J.y;I.r=J.x;I.sprint=Math.hypot(J.x,J.y)>.95;return}
  I.f=(K.KeyW?1:0)-(K.KeyS?1:0);I.r=(K.KeyD?1:0)-(K.KeyA?1:0);I.sprint=K.ShiftLeft||K.ShiftRight;I.tame=K.KeyE;
  if(K.ArrowLeft)look(-9,0);if(K.ArrowRight)look(9,0);if(K.ArrowUp)look(0,-6);if(K.ArrowDown)look(0,6)}
let touchSk=()=>{};
if(TOUCH){document.body.classList.add('touch');const T=$('#tc');
  const mk=(n,x,y,s,dn,up)=>{const b=document.createElement('div');b.className='b';b.textContent=n;b.style.cssText=`right:${x}px;bottom:${y}px;width:${s}px;height:${s}px`;b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();snd.on();b.style.background='#fff5';dn()},{passive:false});b.addEventListener('touchend',e=>{e.preventDefault();b.style.background='';up&&up()});b.addEventListener('touchcancel',()=>{b.style.background='';up&&up()});T.append(b);return b};
  let lt=null;const fb=mk('공격',30,62,86,()=>{I.fire=1;I.fireP=1},()=>{I.fire=0});fb.addEventListener('touchmove',e=>{const t=e.targetTouches[0];if(lt)look((t.clientX-lt[0])*2,(t.clientY-lt[1])*2);lt=[t.clientX,t.clientY]});fb.addEventListener('touchend',()=>lt=null);mk('무기',170,176,52,()=>press('wn'));mk('덮치기',128,40,66,()=>press('pounce'));mk('피하기',126,116,58,()=>press('dodge'));mk('특기',38,160,60,()=>press('me'));mk('살금',204,50,52,()=>press('crouch'));mk('약초',196,112,50,()=>press('herb'));mk('친구',108,184,56,()=>I.tame=1,()=>I.tame=0);
  const ps=mk('쉬기',0,0,46,()=>help());ps.style.cssText='right:14px;top:14px;width:46px;height:46px';
  touchSk=()=>{(T.sk||[]).forEach(b=>b.remove());T.sk=R.pets.map((p,i)=>{const b=mk(SP[p.sp].n.slice(-3),30+i*64,246,54,()=>skill(i));b.style.fontSize='13px';return b})};
  const jy=$('#joy'),kn=jy.firstElementChild,mv=t=>{const r=jy.getBoundingClientRect();let x=(t.clientX-r.left-60)/50,y=(t.clientY-r.top-60)/50;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}J.x=x;J.y=y;kn.style.transform=`translate(${x*36}px,${y*36}px)`};let jid=null,rid=null,rp;
  T.addEventListener('touchstart',e=>{for(const t of e.changedTouches){if(t.clientX<VW*.42&&jid===null){jid=t.identifier;mv(t)}else if(rid===null){rid=t.identifier;rp=[t.clientX,t.clientY]}}e.preventDefault()},{passive:false});
  T.addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(t.identifier===jid)mv(t);if(t.identifier===rid){look((t.clientX-rp[0])*2.2,(t.clientY-rp[1])*2.2);rp=[t.clientX,t.clientY]}}e.preventDefault()},{passive:false});
  const en=e=>{for(const t of e.changedTouches){if(t.identifier===jid){jid=null;J.x=J.y=0;kn.style.transform=''}if(t.identifier===rid)rid=null}};T.addEventListener('touchend',en);T.addEventListener('touchcancel',en)}
/* ---------- 시험용 자동 사냥(난이도 점검) ---------- */
let BOT=null;
function botStep(dt,q){ // q: 솜씨 0~1
  let t=null,b=1e9;for(const a of R.an){if(a.dead)continue;const w=['chase','wind','act'].includes(a.st)?-60:0,z=a.tired>0?-40:0,qu=QUEST[wi].some((k,i)=>k[0]===a.sp&&G.q[wi][i]<k[1])||a.boss?-25:0;const s=(a.d===undefined?60:a.d)+w+qu+z;if(s<b){b=s;t=a}}
  I.f=I.r=I.fire=I.sprint=I.tame=0;if(!t)return;const d=t.d===undefined?60:t.d,thr=['chase','wind','act'].includes(t.st),g=d-t.r-meR();
  BOT.w=(BOT.w||0)-dt;P.cy=turn(P.cy,Math.atan2(t.x-P.x,t.z-P.z),(4+q*4)*dt);
  for(const a of R.an)if(!a.dead&&((a.st==='wind'&&a.t<.17)||(a.st==='act'&&a.cur==='charge'))&&a.d<(a.cur==='charge'?6:4.6)&&a.dg!==a.mi){a.dg=a.mi;if(Math.random()<.2+q*.65){I.r=Math.random()<.5?1:-1;press('dodge');return}}
  for(const f of R.fi)if(f.foe&&!f.dg&&Math.hypot(f.x-P.x,f.z-P.z)<2.4){f.dg=1;if(Math.random()<.2+q*.6){I.r=1;press('dodge');return}}
  if(P.hp<mhp()*.4&&P.herb>0)press('herb');if(thr){skill(-1);for(let i=0;i<R.pets.length;i++)skill(i)}
  {const c=R.caps.find(c=>capOpen(c));if(c&&!thr){const e=Math.hypot(c.x-P.x,c.z-P.z);P.cy=Math.atan2(c.x-P.x,c.z-P.z);if(e<c.r+meR()+1)I.tame=1;else{I.f=1;I.sprint=e>6}return}}
  if(BOT.w>0){I.r=.6;return}
  if(BOT.wp){P.wp=BOT.wp===2&&P.mag+P.amm>0?2:1;const hx=t.x-CM.x,hz=t.z-CM.z,e=(1-q)*.1;P.cy=turn(P.cy,Math.atan2(hx,hz)+Math.sin(R.t*1.7)*e,6*dt);P.cp=Math.atan2(t.y+t.yo+t.S.ys*t.k-CM.y,Math.hypot(hx,hz))+Math.sin(R.t*2.3)*e*.5;if(d>20){I.f=1;I.sprint=1;return}if(d<7)I.f=-1;else I.r=Math.sin(R.t)>0?.7:-.7;I.fire=P.wp===2||P.draw<1?1:0;return}
  if(g>1.6&&g<6&&P.pc<=0&&Math.random()<dt*(2+q*5)){press('pounce');return}
  if(g<1.5){I.fire=1;if(Math.random()<dt*(1-q)*1.1)BOT.w=.7;return}
  I.f=1;const calm=calmA(t);if(calm&&d<22&&q>.35)I.cr=1;else{I.cr=0;I.sprint=d>4}
}
window.HG={DF,n:0,get G(){return G},set G(v){G=v},get R(){return R},P,I,frame,start,toHub,toSel,cam,scene,R3,spawn,callBoss,get W(){return W},get hum(){return hum},menuScene,
  // 처음부터 자동으로 플레이: 사냥터별 걸린 시간·쓰러진 횟수
  async sim(q=.5,h='fox',maxMin=60,wp=0){if(!TEST)return 'test 주소에서만';const keep=G,log=[];SIM=true;G=fresh();G.me=h;G.pets[h]=G.pets[h]||{lv:1,xp:0};G.out=h==='fox'?[]:['fox'];G.seen=1;BOT={wp};P.wp=0;let tot=0;
    for(let r=0;r<4;r++){let t=0,deaths=0,bt=0,bd=0,lv0=G.lv;G.reg=r;while(!G.boss[r]&&t<maxMin*60){
      // 보금자리에서 쓰기
      while(G.pt){const i=(wp?[4,2,4,3]:[0,1,2,3])[Math.random()*3.4|0];G.st[i]++;G.pt--}for(;;){const k=(wp?['bow','gun','coat','leg']:['fang','claw','coat','leg']).sort((a,b)=>G.gear[a]-G.gear[b])[0];if(G.g<cost(G.gear[k])||G.gear[k]>=10)break;G.g-=cost(G.gear[k]);G.gear[k]++}
      const pw=Object.keys(G.pets).filter(x=>x!==G.me).sort((a,b)=>PET[b].pd*(1+.1*G.pets[b].lv)-PET[a].pd*(1+.1*G.pets[a].lv)).slice(0,maxOut());G.out=pw;
      start();CM.d=3.3;while(!P.dead&&!G.boss[r]&&t<maxMin*60&&R.t<720){const dt=1/30;if(!(++HG.n%3000))await new Promise(r=>setTimeout(r));botStep(dt,q);const wb=!!R.boss;stepHunt(dt);t+=dt;if(wb)bt+=dt;if(wb&&P.dead)bd++}if(P.dead)deaths++}
      tot+=t;log.push({곳:REG[r].n,분:+(t/60).toFixed(1),레벨:lv0+'→'+G.lv,쓰러짐:deaths,우두머리에게:bd,우두머리전초:Math.round(bt),동료:Object.keys(G.pets).length});if(!G.boss[r])break}
    const gg=G;clearRun();G=keep;SIM=false;BOT=null;toHub();return {log,총분:+(tot/60).toFixed(1),장비:gg.gear,골드:gg.g}}};
/* ---------- 시작 ---------- */
size();requestAnimationFrame(loop);
setTimeout(()=>{if(!G.me)toSel();else toHub('reg');$('#load').remove()},40);
