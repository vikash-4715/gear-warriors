/* Gear Warriors: Little tribe fighters, built from round shapes and posed in code. Loaded in order by boot.js; the files share one scope. */
'use strict';

/* turns = turns of the golden gear for one fighter. The rest belongs to the fighter: hp, dmg, rate (seconds a blow), speed, reach. */
const KINDS=[
  {name:'Basher',about:'Runs in and clubs whatever he meets.',turns:3.5,hp:60,dmg:12,rate:.8,speed:2.3,reach:1.0,fur:'#2b2523'},
  {name:'Slinger',about:'Throws stones from a safe distance.',turns:4.5,hp:42,dmg:15,rate:1.05,speed:2,reach:4.4,ranged:'rock',fur:'#7a3b1a'},
  {name:'Hunter',about:'A long spear that pokes first.',turns:5,hp:80,dmg:22,rate:.95,speed:2.4,reach:1.5,fur:'#3a2a50'},
  {name:'Shellback',about:'A turtle shell takes the beating.',turns:5.5,hp:230,dmg:16,rate:1,speed:1.8,reach:1.0,fur:'#24483a'},
  {name:'Chopper',about:'Two stone axes, twice the blows.',turns:6.5,hp:115,dmg:26,rate:.48,speed:2.7,reach:1.0,fur:'#b5541c'},
  {name:'Shaman',about:'Fireballs that burn a whole group.',turns:7,hp:85,dmg:42,rate:1.4,speed:1.9,reach:4.8,ranged:'fire',splash:1.5,fur:'#d9d4c8'},
  {name:'Tusker',about:'Huge. His hammer hits everyone near.',turns:9,hp:420,dmg:62,rate:1.4,speed:1.6,reach:1.4,splash:1.4,size:1.38,fur:'#5a3a26'},
  {name:'Chief',about:'The great chief. The biggest and strongest fighter you can call.',turns:11,hp:1000,dmg:185,rate:1.05,speed:2.1,reach:1.4,splash:1.6,size:1.85,fur:'#1d1b22'}];

const outlineU={value:.022};
const fighterMat=u=>std('fighter',{vertexColors:true,roughness:.6,envMapIntensity:.8},{uniforms:u,vp:'attribute vec2 aMR;varying vec2 vMR;',v:'vMR=aMR;',fp:'varying vec2 vMR;uniform vec3 uFx;',
  rough:'roughnessFactor=mix(roughnessFactor,.22,vMR.x);',norm:'metalnessFactor=vMR.x*.8;totalEmissiveRadiance+=diffuseColor.rgb*vMR.y*3.;',
  out:'{float fr=pow(1.-clamp(dot(normal,isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition)),0.,1.),3.);outgoingLight+=vec3(.55,.7,.9)*fr*.35+uFx.x*vec3(1.6,1.4,1.2);}'});
const outlineM=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{w:outlineU},vertexShader:'uniform float w;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*w,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.035,.022,.03,1.);}'});

const SKIN='#d98d5a',RSKIN='#e0553a',WOOD='#8a4f27',BONE='#f6e9cc',STONE='#a3a7ad',LR=[-1,1];
const lite=k=>max(5,round(k*(PHONE?.55:.58))),Orb=(r,a=12,b=9)=>new THREE.SphereGeometry(r,lite(a),lite(b)); // lighter balls: there can be thirty fighters at once
const Tor=(r,s,a,b)=>new THREE.TorusGeometry(r,s,PHONE?5:6,round(b*(PHONE?.55:.65)));
const spike=(r,h,x,y,z,rx,rz)=>T(new THREE.ConeGeometry(r,h,7),x,y,z,rx,0,rz);
const boneG=(l,x,y,z,rz,s=1)=>[T(Cyl(.045*s,.045*s,l,10),x,y,z,0,0,rz+PI/2),...LR.flatMap(a=>LR.map(b=>T(Ball(.062*s,10,8),x+a*cos(rz)*l/2-b*sin(rz)*.045*s,y+a*sin(rz)*l/2+b*cos(rz)*.045*s,z)))];
const GEAR_W={ // held in the fist, business end along +z
  club:()=>[[T(loft([[-.12,.035,.035],[.05,.045,.045],[.35,.10,.10],[.62,.135,.135],[.76,.09,.09],[.79,.01,.01]],14,3),0,0,0,PI/2),WOOD],...[0,1,2,3,4].map(i=>[spike(.028,.09,cos(i*1.257)*.12,sin(i*1.257)*.12,.5+.07*(i%2),0,i*1.257-PI/2),BONE])],
  sling:()=>[[T(Cyl(.03,.035,.42,10),0,0,.1,PI/2),WOOD],[Tube([[0,0,.3],[-.1,0,.4],[-.12,0,.55]],.03,10,8),WOOD],[Tube([[0,0,.3],[.1,0,.4],[.12,0,.55]],.03,10,8),WOOD],[T(Orb(.085,12,9),0,0,.52),STONE]],
  spear:()=>[[T(Cyl(.03,.03,1.5,10),0,0,.25,PI/2),WOOD],[T(new THREE.ConeGeometry(.095,.34,5),0,0,1.14,PI/2),'#c9ced6'],[T(Tor(.045,.022,8,16),0,0,.96),'#ffc531'],[T(loft([[-.16,.01,.01],[-.06,.07,.03],[.04,.02,.02]],8,2),0,-.08,.9,PI/2),'#e8402c']],
  axe:()=>[[T(Cyl(.032,.036,.62,10),0,0,.18,PI/2),WOOD],[T(stoneHead(.17,.36,.10),0,.08,.42),STONE],[T(Tor(.05,.022,8,14),0,0,.42),BONE]],
  staff:()=>[[T(Cyl(.032,.04,1.25,10),0,0,.2,PI/2),WOOD],...boneG(.3,0,0,.82,0,.8).map(g=>[g,BONE]),[T(Orb(.135,16,12),0,0,.98),'#ff7a1c',0,1],[T(new THREE.ConeGeometry(.10,.28,9),0,.0,1.13,PI/2),'#ffc531',0,1]],
  hammer:()=>[[T(Cyl(.045,.05,1.0,10),0,0,.3,PI/2),WOOD],[T(stoneHead(.36,.62,.36),0,0,.84),'#8f949c'],...LR.map(s=>[T(RBox(.40,.07,.40,.03,3),0,s*.17,.84),'#ffc531',.5])],
  gold:()=>[[T(Cyl(.04,.045,1.05,10),0,0,.3,PI/2),'#5a2a18'],...LR.map(s=>[T(blade(.34,.62,0,.05),0,s*.05,.72,s*-PI/2),'#ffc22e',.9]),[T(Orb(.1,14,10),0,0,.72),'#e8402c',0,.4]]};
function stoneHead(w,h,d){const g=new RoundedBoxGeometry(w,h,d,3,min(w,h,d)*.3),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+.08*sin(p.getX(i)*31+p.getY(i)*23+p.getZ(i)*17);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}g.computeVertexNormals();return g}

const FOES={goon:{like:0,name:'Red Basher',hp:50,dmg:8,rate:1,speed:1.45,reach:1.0,pay:5},dart:{like:4,name:'Red Runner',hp:36,dmg:8,rate:.6,speed:2.3,reach:1.0,pay:5},pelt:{like:1,name:'Red Slinger',hp:32,dmg:10,rate:1.35,speed:1.4,reach:4.2,ranged:'rock',pay:6},tank:{like:3,name:'Red Shellback',hp:170,dmg:12,rate:1.2,speed:1.15,reach:1.0,pay:9},brute:{like:6,name:'Red Tusker',hp:300,dmg:34,rate:1.6,speed:1.05,reach:1.4,splash:1.3,size:1.35,pay:16},boss:{like:7,name:'Red Chief',hp:760,dmg:52,rate:1.4,speed:.95,reach:1.5,splash:1.5,size:1.75,pay:50}};
const lookCache={};
function headParts(k,red){ // face looking along +z, chin near y 0, about one unit tall
  const S=red?RSKIN:SKIN,F=red?['#c4161c','#a81418','#d6281c','#8f1216','#e2401c','#b01a22','#9c1a14','#7a0c12'][k]:KINDS[k].fur,F2=C(F).multiplyScalar(.7),P=[];
  P.push([T(Orb(.44,30,22),0,.50,0,0,0,0,[1.04,.98,.92]),S],[T(Orb(.462,28,20),0,.56,-.075,0,0,0,[1.03,.95,.9]),F]);
  for(const s of LR)P.push([T(Orb(.10,14,10),s*.46,.47,.02,0,0,0,[.6,1,.85]),S],[T(Orb(.13,16,12),s*.165,.555,.335,0,s*.3,0,[1,1.12,.62]),'#ffffff'],[T(Orb(.056,12,9),s*.135,.545,.425,0,0,0,[1,1.15,.5]),'#17100e'],[T(Orb(.017,8,6),s*.135-.02,.575,.452),'#ffffff',0,.5],[T(RBox(.27,.085,.10,.035,4),s*.165,.70,.37,-.1,s*.28,s*.42),F2],
    [T(loft([[-.28,.02,.03],[-.1,.09,.09],[.12,.07,.08],[.2,.02,.03]],12,3),s*.385,.42,.10,0,0,s*.10),F]);
  P.push([T(Orb(.085,14,10),0,.455,.42,0,0,0,[1.1,.85,.8]),C(S).multiplyScalar(.9)]);
  if(k!==1&&k!==4){P.push([T(Orb(.36,24,16),0,.215,.09,0,0,0,[1.08,.72,.86]),F]);for(let i=0;i<7;i++){const a=(i-3)*.40;P.push([spike(.095,.26,sin(a)*.31,.02+abs(i-3)*.035,.08+cos(a)*.20,PI-.12,-a*.45),i&1?F2:F])}P.push([T(Orb(.10,12,9),-.12,.37,.385,0,0,.35,[1.35,.62,.6]),F],[T(Orb(.10,12,9),.12,.37,.385,0,0,-.35,[1.35,.62,.6]),F])}
  P.push([T(RBox(.25,.12,.06,.04,4),0,.285,.40,.12),'#4a1410'],[T(RBox(.225,.05,.06,.015,3),0,.31,.412,.12),'#ffffff'],...LR.map(s=>[spike(.026,.07,s*.075,.262,.43,0,0),'#ffffff']));
  if(k===0){for(let i=0;i<5;i++)P.push([spike(.13,.32,(i-2)*.16,.98-abs(i-2)*.05,-.05,-.15,(2-i)*.32),i&1?F2:F]);P.push([T(Tor(.445,.045,8,40),0,.80,-.03,PI/2-.12,0,0,[1,1,1]),red?'#5a1410':'#2f86e0'],...[-1,0,1].map(i=>[spike(.045,.15,i*.17,.86,.40-.05*abs(i),.25,0),BONE]))}
  if(k===1)P.push([T(Tor(.44,.05,8,40),0,.79,-.02,PI/2-.1),red?'#ffd23a':'#2f86e0'],...[0,1,2].map(i=>[T(loft([[0,.03,.03],[.18,.10,.08],[.42,.02,.02]],10,3),(i-1)*.05,.92,-.12,-.35,0,(1-i)*.45),F]),...LR.map(s=>[T(Orb(.13,14,10),s*.42,.60,-.22),F]));
  if(k===2)P.push([T(Tor(.445,.05,8,40),0,.80,-.03,PI/2-.12),'#ffc531'],[T(loft([[0,.03,.015],[.2,.10,.02],[.5,.02,.01]],10,3),.13,.93,-.16,-.25,0,-.35),'#e8402c'],[T(loft([[0,.03,.015],[.2,.09,.02],[.42,.02,.01]],10,3),-.05,.95,-.18,-.25,0,.15),'#ffffff'],...LR.map(s=>[T(RBox(.13,.03,.03,.01,2),s*.27,.44,.355,0,s*.6,0),red?'#ffffff':'#2f86e0']));
  if(k===3){P.push([T(new THREE.SphereGeometry(.53,26,12,0,2*PI,0,PI*.5),0,.68,-.05,-.08,0,0,[1,.82,.98]),'#5c9a35'],[T(Tor(.525,.05,8,40),0,.68,-.05,PI/2-.08),'#d8b55a']);for(const[x,y,z,r]of[[0,1.12,-.05,.15],[.28,.98,.12,.12],[-.28,.98,.12,.12],[0,.95,.36,.12],[.3,.95,-.3,.12],[-.3,.95,-.3,.12]])P.push([T(Orb(r,8,6),x,y,z,0,0,0,[1,.55,1]),'#3f7426'])}
  if(k===4)for(let i=0;i<7;i++){const a=(i-2)*.33;P.push([spike(.10,.40,0,.60+cos(a)*.52,-.06-sin(a)*.50+.05,-a,0),i&1?'#ffc531':F])}
  if(k===4)for(const s of LR)P.push([T(RBox(.05,.17,.03,.01,2),s*.29,.40,.34,0,s*.6,s*.2),red?'#ffffff':'#2f86e0']);
  if(k===5){P.push([T(Tor(.445,.055,8,40),0,.80,-.03,PI/2-.12),'#7a3fb8'],[T(Orb(.085,14,10),0,.84,.40),'#ff7a1c',0,.8]);for(const s of LR)P.push([Tube([[s*.2,.9,0],[s*.38,1.08,0],[s*.42,1.32,-.02]],.038,12,8),'#7a5230'],[Tube([[s*.36,1.05,0],[s*.54,1.12,.02],[s*.58,1.25,.02]],.028,10,7),'#7a5230'])}
  if(k===6)for(const s of LR)P.push([Tube([[s*.36,.30,.24],[s*.52,.22,.46],[s*.48,.40,.68],[s*.40,.56,.72]],.062,18,10),BONE],[T(Orb(.10,12,9),s*.36,.30,.24),F2]);
  if(k===6)P.push([T(new THREE.SphereGeometry(.5,24,12,0,2*PI,0,PI*.5),0,.66,-.05,-.1),'#7a5236'],[T(RBox(.12,.4,.9,.05,3),0,.95,-.08,-.1),'#ffc531',.4]);
  if(k===7){P.push([T(Tor(.445,.075,10,40),0,.80,-.03,PI/2-.12),'#ffc531',.8],[T(Orb(.095,14,10),0,.83,.42),red?'#ffffff':'#2fd0ff',0,.5]);for(let i=0;i<7;i++){const a=(i-3)*.36;P.push([T(loft([[0,.04,.02],[.24,.12,.025],[.56,.02,.01]],10,3),sin(a)*.36,.86,-.12-.12*cos(a),-.18,0,-a*.8),i&1?'#ffffff':red?'#ff8a1c':'#2f86e0'])}}
  return P}
function look(k,red){const key=(red?'r':'b')+k;if(lookCache[key])return lookCache[key];const S=red?RSKIN:SKIN,TU=red?'#e8501e':'#2f7fd6',TU2=red?'#b8300e':'#1f5fae',head=headParts(k,red);
  const body=head.map(([g,...r])=>[T(g.clone(),0,.40,.02),...r]);body.push([T(loft([[.20,.01,.01],[.21,.25,.21],[.32,.30,.25],[.50,.33,.27],[.66,.24,.2],[.70,.02,.02]],22,3),0,0,0),TU],[T(Tor(.30,.035,8,28),0,.36,0,PI/2,0,0,[1,.84,1]),'#6b3a1c'],[T(RBox(.10,.09,.05,.02,3),0,.36,.26),'#ffc531',.5]);
  for(let i=0;i<9;i++){const a=i/9*2*PI;body.push([spike(.085,.16,sin(a)*.235,.16,cos(a)*.195,PI,0),i&1?TU:TU2])}
  const legs=[[T(Cyl(.085,.075,.22,12),0,-.10,0),S],[T(Orb(.115,14,10),0,-.215,.05,0,0,0,[.95,.62,1.4]),S],...LR.map(s=>[T(Orb(.035,8,6),s*.055,-.22,.19),C(S).multiplyScalar(1.08)])];
  const arm=[[T(loft([[-.36,.05,.05],[-.24,.075,.075],[-.08,.085,.085],[.03,.06,.06],[.06,.01,.01]],14,3)),S],[T(Orb(.105,14,10),0,-.38,.01),S],[T(Tor(.082,.026,8,20),0,-.27,0,PI/2),k===7?'#ffc531':'#6b3a1c',k===7?.8:0]];
  const w=GEAR_W[['club','sling','spear','club','axe','staff','hammer','gold'][k]]();const armL=arm.map(p=>[p[0].clone(),...p.slice(1)]);
  if(k===3){armL.push([T(new THREE.SphereGeometry(.36,22,10,0,2*PI,0,PI*.5),0,-.42,.05,PI,0,0,[1,.5,1.12]),'#5c9a35'],[T(Tor(.355,.04,8,32),0,-.42,.05,PI/2,0,0,[1,1.12,1]),'#d8b55a'],...[[0,0],[.18,.12],[-.18,.12],[.0,-.22],[0,.26]].map(([x,z])=>[T(Orb(.085,8,6),x,-.57,.05+z,0,0,0,[1,.5,1]),'#3f7426']))}
  const hG=toned(head.map(([g,...r])=>[g.clone(),...r]));
  return lookCache[key]={face:hG,body:toned(body),leg:toned(legs),armR:toned(arm),armL:toned(armL),w:toned(w),w2:k===4?toned(GEAR_W.axe()):null,style:['bash','throw','poke','bash','twin','cast','slam','slam'][k]}}

/* ───────────────────────── a fighter: joints, pose, animation ───────────────────────── */
const pool={};
function body3D(k,red){const key=(red?'r':'b')+k,free=pool[key]?.pop();if(free){free.root.visible=true;free.fx.set(0,0,0);return free}
  const L=look(k,red),fxv=V3(0,0,0),mat=fighterMat({uFx:{value:fxv}}),J={},root=new THREE.Group(),grp=(n,p,x,y,z,g)=>{const o=new THREE.Group();o.position.set(x,y,z);p.add(o);if(g){const m=new THREE.Mesh(g,mat);m.castShadow=true;o.add(m,new THREE.Mesh(g,outlineM))}return J[n]=o};
  grp('body',root,0,0,0,L.body);grp('legL',root,.13,.27,0,L.leg);grp('legR',root,-.13,.27,0,L.leg);grp('armL',J.body,.36,.60,.04,L.armL);grp('armR',J.body,-.36,.60,.04,L.armR);grp('wR',J.armR,0,-.38,.03,L.w);if(L.w2)grp('wL',J.armL,0,-.38,.03,L.w2);
  root.traverse(o=>o.layers.set(1));scene.add(root);return{root,J,fx:fxv,key,style:L.style}}
function dropBody(b){b.root.visible=false;(pool[b.key]??=[]).push(b)}
/* a=arm lift, s=arm out, w=weapon pitch (0 level, -1.57 up), tx/ty/tz=body lean, twist, tilt, l=legs, y=hop, sq=squash */
const REST={aR:-.7,sR:.45,wR:-1.15,aL:-.5,sL:.45,tx:0,ty:0,tz:0,lL:0,lR:0,y:0,sq:0};
const STRIKE={bash:[{aR:-2.6,sR:.5,wR:-2.3,ty:-.5,tx:-.15,sq:.05},{aR:-.75,sR:.05,wR:.5,ty:.6,tx:.32,sq:-.10}],twin:[{aR:-2.4,sR:.6,wR:-2.1,aL:-.4,ty:-.5},{aR:-.6,sR:.1,wR:.5,aL:-2.3,sL:.5,ty:.6,tx:.2}],
  poke:[{aR:.35,sR:.3,wR:-.05,ty:-.7},{aR:-1.45,sR:.05,wR:0,ty:.6,tx:.25,sq:-.05}],slam:[{aR:-2.9,sR:.2,wR:-2.6,aL:-2.6,tx:-.35,sq:.1,y:.12},{aR:-.6,sR:-.1,wR:.65,aL:-.7,tx:.5,sq:-.16}],
  throw:[{aR:-2.7,sR:.4,wR:-2.6,aL:-1.3,ty:-.6,tx:-.2},{aR:-1.0,sR:.1,wR:-.1,ty:.6,tx:.25}],cast:[{aR:-2.6,sR:.3,wR:-1.8,aL:-2.2,tx:-.2,y:.08},{aR:-1.3,sR:.1,wR:-.5,aL:-1.2,tx:.25}]},P0={...REST};
function pose(f,dt){const J=f.b.J,p=Object.assign(P0,REST),t=f.t;let k=15;
  if(f.act==='run'){const s=sin(t*f.speed*6.2);p.lL=.95*s;p.lR=-.95*s;p.y=.10*abs(cos(t*f.speed*6.2));p.tz=.09*s;p.aL=-.5+.6*s;p.aR=-1-.25*s;p.tx=.12;k=26}
  else if(f.act==='idle'){const s=sin(t*3.2+f.id);p.sq=.025*s;p.aR+=.07*s;p.aL-=.07*s}
  else if(f.act==='hit'){const u=f.at/f.dur,A=STRIKE[f.b.style];if(u<.42){Object.assign(p,A[0]);k=18}else if(u<.75){Object.assign(p,A[1]);k=40}else k=12}
  else if(f.act==='drop'){p.aR=-2.8+.4*sin(t*22);p.aL=-2.8-.4*sin(t*22);p.sR=p.sL=.9;p.lL=.7*sin(t*20);p.lR=-p.lL;p.wR=-1.6;p.sq=.12}
  else if(f.act==='cheer'){const s=sin(t*9+f.id*2);p.aR=p.aL=-2.8;p.wR=-1.7;p.y=.28*max(0,s);p.sq=.08*s;p.lL=.3*s;p.lR=-.3*s}
  else if(f.act==='die'){const u=min(1,f.at*3);p.tx=-1.5*u;p.y=.55*sin(min(1,f.at*2.2)*PI)*.6+.12*u;p.aR=p.aL=-1.9;p.sR=p.sL=1.1;p.lL=-1.2*u;p.lR=-.9*u;k=24}
  if(f.flinch>0){p.tx-=.35*f.flinch;p.sq-=.10*f.flinch}
  const q=f.p,e=dt<0?1:1-exp(-k*dt);for(const n in REST)q[n]+=(p[n]-q[n])*e;const sy=1+q.sq,sx=1-q.sq*.6;
  J.body.position.y=q.y;J.body.scale.set(sx,sy,sx);J.body.rotation.set(q.tx,q.ty,q.tz,'YXZ');J.armR.rotation.set(q.aR,0,-q.sR);J.armL.rotation.set(q.aL,0,q.sL);J.wR.rotation.x=q.wR-q.tx-q.aR;if(J.wL)J.wL.rotation.x=(f.act==='hit'?q.wR*.6-.4:q.wR)-q.tx-q.aL;
  J.legL.rotation.x=q.lL;J.legR.rotation.x=q.lR;J.legL.position.y=J.legR.position.y=.27+q.y*.85}
