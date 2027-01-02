/* Crank Tribe: Saved progress, waves, fighting rules, hit effects and coins. Loaded in order by boot.js; the files share one scope. */
'use strict';

/* ───────────────────────── saved progress ───────────────────────── */
/* the save key keeps the game's first name, so nobody loses progress */
const SAVE='gear-warriors-board',fresh=()=>{const b=Array(SLOTS).fill(null);b[CRANK]={t:'c'};b[CRANK+COLS]={t:'n',lv:1};b[PEGS]={t:'w',k:0,lv:1};return b};
const widen=b=>b.length!==24?b:[...Array(SLOTS)].map((_,i)=>i>=PEGS?b[20+i-PEGS]:i%COLS&&i%COLS<COLS-1?b[floor(i/COLS)*5+i%COLS-1]:null); // boards saved before the side lines existed
const save={name:'',level:1,coins:0,bought:0,tries:0,hist:[],sum:{win:0,loss:0,kills:0,coins:0,best:0},board:fresh(),music:.7,sound:.8,musicOn:true,soundOn:true,fx:'auto'};
try{const s=JSON.parse(localStorage.getItem(SAVE)||'null');if(s){const n=(v,a,b)=>clamp(floor(+v)||0,a,b);save.name=typeof s.name==='string'?s.name:'';save.level=n(s.level,1,9999);if(Array.isArray(s.board))s.board=widen(s.board);save.coins=n(s.coins,0,1e12);save.bought=n(s.bought,0,9999);save.tries=n(s.tries,0,99);if(Array.isArray(s.hist))save.hist=s.hist.slice(0,50).filter(h=>h&&typeof h==='object').map(h=>({l:n(h.l,1,9999),w:h.w?1:0,s:n(h.s,0,99999),k:n(h.k,0,9999),c:n(h.c,0,1e12),d:n(h.d,0,9e15)}));for(const k in save.sum)save.sum[k]=n(s.sum?.[k],0,1e12);if(!save.sum.best)save.sum.best=save.level-1;for(const k of['music','sound']){const v=+s[k];if(v>=0&&v<=1&&s[k]!=null)save[k]=v;save[k+'On']=s[k+'On']!==undefined?!!s[k+'On']:!s.mute}save.fx=['auto','high','low'].includes(s.fx)?s.fx:'auto';
  if(Array.isArray(s.board)&&s.board.length===SLOTS)save.board=s.board.map((c,i)=>i===CRANK?{t:'c'}:c?.t==='n'?{t:'n',lv:n(c.lv,1,99)}:c?.t==='w'?{t:'w',k:n(c.k,0,7),lv:n(c.lv,1,99)}:null)}}catch{}
const store=()=>{try{localStorage.setItem(SAVE,JSON.stringify(save))}catch{}};
const persist=()=>{save.board=board.cells.map(c=>c&&{t:c.t,k:c.k,lv:c.lv});store()};
const known=()=>min(8,save.level); // kinds of fighter gear open so far
const poolLv=()=>1+floor(save.level/9);
const price=()=>round(12*pow(1.075,save.bought));
const worth=c=>round(price()*.4*pow(1.7,c.lv-poolLv()));
const randomGear=()=>Math.random()<.32?{t:'n',lv:poolLv()}:{t:'w',k:Math.random()<.4?known()-1:floor(Math.random()*known()),lv:poolLv()};
function buy(){const c=price();if(save.coins<c){toast('You need '+c+' coins. Beat raiders to earn more.');return}if(!board.room()){toast('No room. Merge two matching gears first.');return}save.coins-=c;save.bought++;const p=randomGear();board.give(p);sfx.buy();ui.coins()}
function sell(i){const c=board.cells[i];if(!c||c.t==='c')return;if(board.cells.filter(x=>x?.t==='w').length<2&&c.t==='w'){toast('Keep at least one fighter gear.');return}const v=max(1,worth(c));board.cells[i]=null;board.refresh();save.coins+=v;persist();sfx.coin();ui.coins();toast('Sold for '+v+' coins')}

/* ───────────────────────── waves ───────────────────────── */
const threat=L=>pow(1.36,min(L,8)-1)*pow(1.19,clamp(L-8,0,12))*pow(1.12,max(0,L-20));
function wave(L){const fixed={1:['goon','goon'],2:['goon','goon','goon'],3:['goon','pelt','goon','goon'],4:['dart','goon','dart','pelt','goon'],5:['goon','dart','pelt','goon','boss']}[L];if(fixed)return fixed;
  let s=L*7919;const r=()=>(s=s*16807%2147483647)/2147483647;r();const n=min(5+floor(L/2.5),18),o=[];for(let i=0;i<n;i++){const v=r();o.push(v<.34?'goon':v<.54?'dart':v<.74?'pelt':v<.89?'tank':'brute')}if(L%5===0)o.push('boss');return o}

/* ───────────────────────── small effects ───────────────────────── */
const uPx={value:800},blobTex=tex(canvas(128,128,g=>{const q=g.createRadialGradient(64,64,4,64,64,62);q.addColorStop(0,'rgba(20,16,0,.95)');q.addColorStop(.5,'rgba(20,16,0,.6)');q.addColorStop(1,'rgba(20,16,0,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}),true,false);
const NP=PHONE?160:320,spk={i:0,p:new Float32Array(NP*3),v:new Float32Array(NP*3),c:new Float32Array(NP*4),life:new Float32Array(NP),max:new Float32Array(NP).fill(1),s:new Float32Array(NP),col:new Float32Array(NP*3)};
const spkG=new THREE.BufferGeometry();for(const[k,a,n]of[['position',spk.p,3],['aC',spk.c,4],['aS',spk.s,1]])spkG.setAttribute(k,new THREE.BufferAttribute(a,n).setUsage(THREE.DynamicDrawUsage));
const spkP=new THREE.Points(spkG,new THREE.ShaderMaterial({uniforms:{uPx:uPx},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute vec4 aC;attribute float aS;uniform float uPx;varying vec4 c;void main(){c=aC;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(aS*uPx/-m.z,1.,90.);}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.);gl_FragColor=vec4(c.rgb*1.8*(a+.6*step(d,.35)),a*c.a);}'}));
spkP.frustumCulled=false;spkP.layers.set(1);spkP.renderOrder=7;scene.add(spkP);
function sparks(x,y,z,n,col,sp=4,up2=2,size=.12,life=.6){if(PHONE)n=Math.ceil(n*.6);for(let k=0;k<n;k++){const i=spk.i=(spk.i+1)%NP,a=Math.random()*6.283,b=Math.random(),q=sp*(.3+.7*Math.random());spk.p.set([x,y,z],i*3);spk.v.set([cos(a)*q*sqrt(1-b*b),b*q*.7+up2*Math.random(),sin(a)*q*sqrt(1-b*b)],i*3);spk.life[i]=spk.max[i]=life*(.5+Math.random());spk.s[i]=size*(.5+Math.random());spk.col.set([col.r,col.g,col.b],i*3)}}
function stepSparks(dt){for(let i=0;i<NP;i++){if(spk.life[i]<=0){spk.c[i*4+3]=0;continue}spk.life[i]-=dt;const t=max(0,spk.life[i]/spk.max[i]),j=i*3;spk.v[j+1]-=9*dt;for(let a=0;a<3;a++)spk.p[j+a]+=spk.v[j+a]*dt;if(spk.p[j+1]<.03){spk.p[j+1]=.03;spk.v[j+1]*=-.45;spk.v[j]*=.7;spk.v[j+2]*=.7}
    for(let a=0;a<3;a++)spk.c[i*4+a]=spk.col[j+a];spk.c[i*4+3]=min(1,t*2)}for(const k in spkG.attributes)spkG.attributes[k].needsUpdate=true}
const flash=(inner,geo,frag,n)=>[...Array(n)].map(()=>{const u={uT:{value:1},uC:{value:C('#fff')}},m=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 p;uniform float uT;uniform vec3 uC;void main(){float r=length(p),a=atan(p.x,p.y);'+frag+'}'}));m.visible=false;m.layers.set(1);m.renderOrder=5;scene.add(m);return{m,u,t:1,d:.25}});
const arcs=flash(0,T(new THREE.RingGeometry(.45,1,40,3,0,PI),0,0,0,-PI/2,0,0).applyMatrix4(new THREE.Matrix4().makeRotationY(PI)),'float k=smoothstep(.45,1.,r)*smoothstep(1.,.94,r),h=a/3.1416+.5,q=smoothstep(uT*1.5-.7,uT*1.5,h)*step(h,uT*1.5);gl_FragColor=vec4(uC*3.*k*q,k*q);',8);
const waves=flash(0,T(new THREE.RingGeometry(.02,1,64,4),0,0,0,-PI/2),'float k=pow(smoothstep(uT-.13,uT,r),2.)*smoothstep(uT+.012,uT,r);gl_FragColor=vec4(uC*3.*k*(1.-uT),k*(1.-uT));',8);
function burst(set,x,y,z,s,col,d,ry=0,rz=0){const o=set.reduce((a,b)=>b.t>=1||b.t>a.t?b:a);o.t=0;o.d=d;o.m.visible=true;o.m.position.set(x,y,z);o.m.scale.setScalar(s);o.m.rotation.set(0,ry,rz,'YXZ');o.u.uC.value.copy(col)}
function stepFlash(dt){for(const set of[arcs,waves])for(const o of set)if(o.m.visible){o.t+=dt/o.d;o.u.uT.value=min(1,o.t);if(o.t>=1)o.m.visible=false}}
// health bars, one instanced draw
const NBAR=32,footM=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false,opacity:.55}),NBAR),barF=new THREE.InstancedBufferAttribute(new Float32Array(NBAR*2),2),barG=new THREE.PlaneGeometry(1,1);barG.setAttribute('aF',barF);
const bars=new THREE.InstancedMesh(barG,new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'attribute vec2 aF;varying vec2 u,f;void main(){u=uv;f=aF;vec4 m=viewMatrix*vec4(instanceMatrix[3].xyz,1.);m.xy+=position.xy*vec2(instanceMatrix[0].x,.12*(1.+.03*-m.z));gl_Position=projectionMatrix*m;}',
  fragmentShader:'varying vec2 u,f;void main(){vec2 b=min(u,1.-u)*vec2(8.,1.);float e=step(.2,min(b.x*1.4,b.y));vec3 c=mix(vec3(.9,.05,.03),vec3(.12,.75,.12),f.y);float on=step(u.x,f.x);gl_FragColor=vec4(mix(vec3(.015),mix(vec3(.10,.03,.03),c*(.8+.5*u.y),on),e),.95);}'}),NBAR);
bars.frustumCulled=false;bars.layers.set(1);bars.renderOrder=8;scene.add(bars);const barM=new THREE.Matrix4();
footM.frustumCulled=false;footM.layers.set(1);footM.renderOrder=2;scene.add(footM);
function drawBars(){let n=0;for(const f of[...game.allies,...game.foes]){if(n>=NBAR||f.sink)continue;const s=(f.act==='drop'?.6:1.15)*f.size;barM.makeScale(s,1,s);barM.setPosition(f.x,gh(f.x,f.z)+.03,f.z);footM.setMatrixAt(n++,barM)}footM.count=n;footM.instanceMatrix.needsUpdate=true;n=0;for(const f of[...game.allies,...game.foes]){if(f.dead||f.act==='drop'||n>=NBAR||f.hp>=f.max&&!f.boss)continue;barM.makeScale(f.boss?1.7:.85*f.size,1,1);barM.setPosition(f.x,1.72*f.size+.1,f.z);bars.setMatrixAt(n,barM);barF.setXY(n,clamp(f.hp/f.max),f.ally?1:0);n++}bars.count=n;bars.instanceMatrix.needsUpdate=barF.needsUpdate=true}
// a beaten raider turns into a gear for the tray, or a power bolt for the crank. Loot flies over the board, in screen pixels.
const cM=new THREE.Matrix4(),loot=[],BOLT=V3(.25,1.1,1.6);
const boltG=(()=>{const s=new THREE.Shape();[[.10,.52],[-.30,-.06],[-.04,-.06],[-.14,-.52],[.30,.10],[.04,.10],[.22,.52]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return T(new THREE.ExtrudeGeometry(s,{depth:.10,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2}),0,0,-.05)})();
const boltM=std('bolt',{color:0x2fd0ff,roughness:.3,emissive:0x1890d8,emissiveIntensity:.9}),boltL=new THREE.MeshBasicMaterial({color:0x06243a});
function boltMesh(){const g=new THREE.Group(),l=new THREE.Mesh(boltG,boltL);l.scale.set(1.28,1.18,1);l.position.z=-.12;g.add(l,new THREE.Mesh(boltG,boltM));return g}
const toScreen=(x,y,z)=>{const v=V3(x,y,z).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);return[(v.x*.5+.5)*innerWidth,(.5-v.y*.5)*innerHeight]};
function dropLoot(o){const pending=loot.filter(l=>l.p).length,room=board.room()>pending,p=o.gear&&room?randomGear():null,m=p?pieceMesh(p):boltMesh(),[x,y]=toScreen(o.x,.8*o.size,o.z);if(m.arc)m.arc.visible=false;m.visible=false;bscene.add(m);loot.push({m,p,t:-.22,x,y,pay:o.pay,big:o.boss})}
function collect(l){bscene.remove(l.m);earn(l.pay);if(l.p){if(board.give(l.p)){sfx.merge(0);return}save.coins+=worth(l.p);ui.coins();return}
  const v=l.big?.2:.03;game.power+=v;sfx.power();board.meshes[CRANK].pop=1.35;const q=board.pos[CRANK];ui.px(q[0],q[1]-board.s*.5,'Power +'+round(v*100)+'%','blue');ui.stats()}
function stepLoot(dt){for(let i=loot.length-1;i>=0;i--){const l=loot[i];l.t+=dt;if(l.t<0)continue;l.m.visible=true;const s=board.s,hop=min(1,l.t/.45),u=smooth(.6,1.15,l.t),to=board.pos[l.p?board.free():CRANK]||board.pos[PEGS],hx=l.x,hy=l.y-s*.9*sin(hop*PI*.62);
    l.m.position.set(lerp(hx,to[0],u),innerHeight-lerp(hy,to[1],u)-sin(u*PI)*s*.4,150);l.m.scale.setScalar(s*(l.p?.9:.8)*(l.big?1.3:1)*min(1,hop*1.6)*(1-.15*u)*(1+.12*sin(hop*PI)));if(l.p)l.m.rot.rotation.z-=dt*7;else l.m.rotation.y=sin(l.t*7)*.7;if(l.t>=1.15){loot.splice(i,1);collect(l)}}}
function earn(n){game.won+=n;save.coins+=n;ui.coins()}
// soft dust puffs, an instanced set of little clouds
const ND=PHONE?36:64,dustM=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.16,2),new THREE.MeshStandardMaterial({color:0xe8cf9f,roughness:1,transparent:true,opacity:.8}),ND),dust=[...Array(ND)].map(()=>({t:9,p:V3(0,0,0),v:V3(0,0,0),s:1}));let di=0;dustM.frustumCulled=false;dustM.layers.set(1);scene.add(dustM);
function puff(x,z,n,sp=1.4,s=1){for(let i=0;i<n;i++){const d=dust[di=(di+1)%ND],a=Math.random()*6.283;d.t=0;d.s=s*(.6+Math.random()*.8);d.p.set(x+cos(a)*.12,gh(x,z)+.1,z+sin(a)*.12);d.v.set(cos(a)*sp,.5+Math.random()*.6,sin(a)*sp*.6)}}
function stepDust(dt){dust.forEach((d,i)=>{d.t+=dt;const u=d.t/.6;if(u>=1)cM.makeScale(0,0,0);else{d.p.addScaledVector(d.v,dt);d.v.multiplyScalar(exp(-4*dt));const s=d.s*(.5+1.3*u)*(1-u*u);cM.makeScale(s,s,s);cM.setPosition(d.p)}dustM.setMatrixAt(i,cM)});dustM.instanceMatrix.needsUpdate=true}
// stones and fireballs
const shotG={rock:toned([[stoneHead(.2,.18,.2),STONE]]),fire:toned([[new THREE.IcosahedronGeometry(.17,2),'#ff7a1c',0,1]])},shotMat=fighterMat({uFx:{value:V3(0,0,0)}}),shots=[],tmpA=V3(0,0,0);
const FIRE=C('#ff8a2a'),RED=C('#ff4a28'),WHITE=C('#fff2d8'),BLUE=C('#6ec4ff');
function shoot(f,t){const m=new THREE.Mesh(shotG[f.ranged],shotMat);if(f.ranged==='rock')m.add(new THREE.Mesh(shotG.rock,outlineM));const s=f.ally?1:-1;m.position.set(f.x+s*.5*f.size,1.15*f.size,f.z+.1);scene.add(m);shots.push({m,f,t,ox:m.position.x,oy:m.position.y,oz:m.position.z,k:0,d:max(.18,abs(t.x-f.x)/9)});sfx.shot(f.ranged==='rock')}
function stepShots(dt){for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.k+=dt/s.d;const u=min(1,s.k),x=lerp(s.ox,s.t.x,u),y=lerp(s.oy,.75*s.t.size,u)+sin(u*PI)*s.d*1.6,z=lerp(s.oz,s.t.z,u);s.m.position.set(x,y,z);s.m.rotation.x+=dt*14;s.m.rotation.z+=dt*9;if(s.f.ranged==='fire'&&Math.random()<.7)sparks(x,y,z,2,FIRE,.5,.3,.16,.35);if(u>=1){scene.remove(s.m);shots.splice(i,1);strike(s.f,s.t)}}}

/* ───────────────────────── the fight ───────────────────────── */
const game={phase:'title',t:0,level:save.level,allies:[],foes:[],queue:[],next:0,base:100,baseMax:100,won:0,total:0,shake:0,slow:1,called:0,sent:0,kills:0,harm:{},clock:0,power:0,paused:false,halfW:5,cards:[]};
const PACE=.72; // the whole fight runs at this speed
const HOME=-3.9,baseT={x:HOME-.5,z:-1.2,base:true,size:1};let ids=0;const CAP=PHONE?12:15;
function fighter(k,red,s,x,z){const b=body3D(k,red),f={b,k,ally:!red,x,z,y:0,id:ids++*1.7,hp:s.hp,max:s.hp,dmg:s.dmg,rate:s.rate*1.12,speed:s.speed*.86*(.93+Math.random()*.14),reach:s.reach,size:s.size||1,splash:s.splash,ranged:s.ranged,pay:s.pay||0,act:'idle',t:Math.random()*9,at:0,dur:1,cool:.15,flinch:0,p:{...REST},sink:0,boss:s.pay===50};
  b.root.scale.setScalar(f.size*.9);b.root.rotation.y=red?-.85:.85;b.fx.set(0,0,0);pose(f,-1);return f}
const statsOf=c=>{const g=KINDS[c.k],k=pow(1.55,c.lv-1)*(1+board.bonus);return{...g,hp:g.hp*k,dmg:g.dmg*k}};
const toWorld=(px,py,z)=>{const e=camera.projectionMatrix.elements,d=camera.position.z-z;return[(px/innerWidth*2-1+e[8])*d/e[0]+camera.position.x,(1-py/innerHeight*2+e[9])*d/e[5]+camera.position.y]};
function summon(i,c){if(game.allies.filter(a=>!a.dead).length>=CAP){ui.tip('Your army is full. Hold on.');return false}
  const z=[.1,1.1,-.9,.6,-.4,1.4,-1.2][game.called++%7],[wx,wy]=toWorld(board.pos[i][0],board.pos[i][1],z),f=fighter(c.k,false,statsOf(c),wx,z);f.act='drop';f.ox=wx;f.oy=wy-.6*f.size;f.gx=HOME+.35+Math.random()*1.3;f.y=f.oy;game.allies.push(f);
  sfx.summon(c.k);ui.guide();return true}
function raider(key){const s=FOES[key],k=threat(game.level)*game.ease,f=fighter(s.like,true,{...s,hp:s.hp*k,dmg:s.dmg*(1+.85*min(1,(game.level-1)/5))*k},game.halfW+1+Math.random()*.6,[0,1,-.9,.5,-.4][floor(Math.random()*5)]);f.gear=game.sent++===floor(game.total/2)||Math.random()<.10;f.kind=key;f.pay=round(s.pay*(1+game.level*.12)*pow(1.05,max(0,game.level-12)));game.foes.push(f);if(f.boss){f.gear=true;ui.call('Red Chief!');sfx.boss();game.shake=.5}}
function strike(f,t){if(t.base){if(game.phase!=='fight')return;game.base-=f.dmg;game.harm[f.kind]=(game.harm[f.kind]||0)+f.dmg;game.shake=max(game.shake,.35);sparks(baseT.x,1,-1.5,8,FIRE,3,2,.12);house.kick=1;sfx.thud(1);ui.base();if(game.base<=0)lose();return}
  const list=f.splash?(f.ally?game.foes:game.allies).filter(o=>!o.dead&&o.act!=='drop'&&hypot(o.x-t.x,o.z-t.z)<f.splash):[t];if(f.splash){burst(waves,t.x,gh(t.x,t.z)+.05,t.z,f.splash*1.2,f.ranged?FIRE:WHITE,.4);puff(t.x,t.z,7,2,1.2);game.shake=max(game.shake,.2);if(f.ranged)sparks(t.x,.5,t.z,16,FIRE,4,2.5,.18,.5);sfx.thud(1)}
  for(const o of list)hurt(o,f.dmg*(.88+Math.random()*.24)*(o===t?1:.6),f)}
function hurt(o,d,f){if(o.dead)return;if(f.ally)d*=1+game.power;o.hp-=d;o.b.fx.x=.6;o.flinch=1;if(o.act!=='drop'){o.x+=(f.ally?.025:-.10)/o.size*(f.splash&&!f.ranged?2.4:1);if(!o.ally)o.x=min(o.x,max(game.halfW-.75,o.x-.4))}sparks(o.x,.8*o.size,o.z+.3,5,WHITE,2.8,1.4,.15,.3);f.b.style==='bash'||f.b.style==='slam'?sfx.thud(.6):sfx.knock(.6);ui.float(o.x,1.6*o.size,o.z,round(d).toLocaleString('en-IN'),o.ally?'bad':'');
  if(o.hp<=0){o.dead=true;o.act='die';o.at=0;puff(o.x,o.z,8,1.8);sparks(o.x,.8,o.z,10,o.ally?BLUE:RED,3.5,3,.15,.5);sfx.fall();if(!o.ally){game.kills++;dropLoot(o);ui.pips();if(o.boss){game.shake=1;game.slow=.35}}}}
function stepFighter(f,dt){f.t+=dt;f.at+=dt;f.cool-=dt;f.flinch*=exp(-9*dt);f.b.fx.x*=exp(-13*dt);const foes=f.ally?game.foes:game.allies,dir=f.ally?1:-1;let y=gh(f.x,f.z);
  if(f.act==='drop'){const u=min(1,f.at/.72);f.x=lerp(f.ox,f.gx,u);y=lerp(f.oy,gh(f.gx,f.z),u*u)+sin(u*PI)*.5;f.b.root.rotation.z=-u*2*PI*(f.gx<f.ox?-1:1);if(u>=1){f.act='idle';f.b.root.rotation.z=0;f.p.sq=-.38;puff(f.x,f.z,f.size>1.2?12:7,1.7,f.size);sfx.thud(.45);if(f.size>1.2)game.shake=max(game.shake,.25)}}
  else if(f.act==='die'){f.x+=-dir*dt*1.6*max(0,1-f.at*2);if(f.ally){if(f.at>.8){f.sink+=dt;y-=f.sink*1.1}}else{const k=1-smooth(.16,.34,f.at);f.b.root.scale.setScalar(max(.001,f.size*.9*k));if(k<=0){f.sink=1;f.b.root.visible=false}}}
  else if((game.phase==='win'||game.phase==='unlock')&&f.ally)f.act=f.act==='hit'&&f.at<f.dur?'hit':'cheer';
  else if((game.phase==='lose'||game.phase==='retry')&&!f.ally)f.act='cheer';
  else if(game.phase==='fight'||game.phase==='lose'){let t=null,best=99;for(const o of foes){if(o.dead||o.act==='drop'||o.x>game.halfW-.1)continue;const d=hypot(o.x-f.x,(o.z-f.z)*.6);if(d<best){best=d;t=o}}
    if(!f.ally&&(!t||best>abs(f.x-baseT.x)+.6)){t=baseT;best=abs(f.x-baseT.x)}
    const reach=f.reach*(f.ranged?1:.45+.55*f.size)+(t&&!t.base?(t.size-1)*.5:0);
    if(f.act==='hit'){if(!f.done&&f.at>=f.dur*.5){f.done=true;const a=f.aim;if(a&&(a.base||!a.dead)){if(f.ranged)shoot(f,a);else{if(f.b.style!=='poke')burst(arcs,f.x+dir*.4*f.size,.75*f.size,f.z+.3,.95*f.size,WHITE,.2,dir*1.1,(f.alt?-1:1)*.5);sfx.whoosh();strike(f,a)}}}if(f.at>=f.dur){f.act='idle';f.cool=max(0,f.rate-f.dur)}}
    else if(t&&best<=reach&&(f.ally||f.x<game.halfW-.7)){f.act='idle';if(f.cool<=0){f.act='hit';f.at=0;f.done=false;f.aim=t;f.alt=!f.alt;f.dur=min(.75,f.rate*.92)}}
    else{const gx=t?t.x:min(1.2,game.halfW-3)+(f.id%5)*.22,gz=t&&best<2.5&&!t.base?t.z+.12*sin(f.id*3):f.z,dx=gx-f.x,dz=gz-f.z,d=hypot(dx,dz);if(d>(t?.05:.3)){f.act='run';const v=f.speed*dt/d;f.x+=dx*v;f.z+=dz*v*.7;if(Math.random()<dt*2.2)puff(f.x-dir*.2,f.z,1,.4,.5)}else f.act='idle'}
    for(const o of f.ally?game.allies:game.foes)if(o!==f&&!o.dead&&o.act!=='drop'){const dx=f.x-o.x,dz=f.z-o.z,d=hypot(dx,dz)||.01,m=.72*(f.size+o.size)/2;if(d<m){const k=(m-d)*min(1,6*dt)/d;f.x+=dx*k*.6;f.z+=(dz||.02*(f.id%2-.5))*k}}
    f.z=clamp(f.z,-1.35,1.5);if(f.ally)f.x=min(f.x,game.halfW-1.1)}
  f.y=y;f.b.root.position.set(f.x,y,f.z);pose(f,dt)}
function clearField(){for(const f of[...game.allies,...game.foes]){f.b.root.rotation.z=0;dropBody(f.b)}game.allies=[];game.foes=[];for(const s of shots)scene.remove(s.m);shots.length=0;sweep()}
function sweep(){for(const l of loot.splice(0))collect(l)}

function startLevel(){clearField();game.level=save.level;game.phase='prep';game.clock=0;game.kills=0;game.harm={};game.t=0;house.level(game.level);game.called=0;game.won=0;game.sent=0;game.power=0;game.queue=wave(game.level);game.total=game.queue.length;game.next=1.2;game.ease=pow(.92,min(12,save.tries));game.baseMax=game.base=230*pow(threat(game.level),.95);game.slow=1;for(const c of board.cells)if(c)c.ch=0;
  sfx.drums(.35);ui.phase();ui.base();ui.pips();ui.call('Level '+game.level);ui.stats();ui.guide()}
const linked=()=>board.cells.some((c,i)=>c?.t==='w'&&i<PEGS&&board.dep[i]>=0);
/* setup lasts as long as the player likes: only the Start fight button (or Enter) begins the battle */
function launch(){if(game.phase!=='prep')return;if(!linked()){const e=$('prepText');e.className='';void e.offsetWidth;e.className='nudge';sfx.thud(.4);return}game.phase='fight';game.t=0;sfx.drums(1);sfx.horn();ui.phase();ui.call('Fight!');ui.guide()}
/* history: the last fifty battles and running totals */
function record(won){save.hist.unshift({l:game.level,w:won?1:0,s:round(game.clock),k:game.kills,c:game.won,d:Date.now()});save.hist.length=min(50,save.hist.length);const s=save.sum;s[won?'win':'loss']++;s.kills+=game.kills;s.coins+=game.won;if(won)s.best=max(s.best,game.level);store()}
function deal(L){ // three gears to choose from; the first one is the newly opened fighter
  const n=(v)=>({t:'n',lv:v}),w=(k,v)=>({t:'w',k,lv:v}),lv=1+floor((L+1)/9),k=floor(Math.random()*known()),own=board.cells.filter(c=>c?.t==='w'),o=own[floor(Math.random()*own.length)];
  if(L<8)return[w(L,1),n(1+(L>4)),o?w(o.k,max(1,min(o.lv,3))):w(0,1)];return[w(7-floor(Math.random()*3),lv),n(lv+1),o?w(o.k,max(lv,o.lv-(Math.random()<.5))):w(k,lv+1)]}
function win(){game.phase='win';game.t=0;const L=save.level;earn(round((10+L*4)*pow(1.05,max(0,L-12))));record(true);save.level++;save.tries=0;game.fresh=L<8?L:-1;game.cards=deal(L);persist();ui.phase();ui.call('Victory!');sfx.win();sfx.drums(0)}
function lose(){game.phase='lose';game.t=0;game.base=0;save.tries++;persist();ui.phase();ui.call('Your house fell');sfx.lose();sfx.drums(0);sparks(baseT.x,1,-1.6,40,FIRE,5,5,.2,.9);puff(baseT.x,-1.4,14,2.5,2);game.shake=1;house.fall=.01;for(let i=0;i<4;i++)puff(house.position.x+i*.7-1,-2,6,2,2.4);record(false)}
function stepBattle(dt){game.t+=dt;game.slow+=(1-game.slow)*(1-exp(-1.3*dt));
  if(game.phase==='fight'){if(game.queue.length&&(game.next-=dt)<=0&&game.foes.filter(f=>!f.dead).length<12){raider(game.queue.shift());const gap=max(.7,2.6-game.level*.09);game.next=game.level<4?gap:(game.total-game.queue.length)%3?.4:gap*2.3}
    if(!game.queue.length&&game.foes.every(f=>f.dead))win()}
  else if(game.phase==='win'&&game.t>1.9||game.phase==='lose'&&game.t>1.8){sweep();store();game.phase=game.phase==='win'?'unlock':'retry';if(game.phase==='unlock')sfx.unlock();ui.phase()}
  const d=dt*game.slow;for(const a of[game.allies,game.foes])for(let i=a.length-1;i>=0;i--){stepFighter(a[i],d);if(a[i].dead&&a[i].at>1.9){dropBody(a[i].b);a.splice(i,1)}}
  if(house.fall>0)house.fall=min(1,house.fall+dt*1.8);house.step(dt);
  stepShots(d);stepSparks(dt);stepFlash(dt);stepLoot(dt);stepDust(dt);drawBars()}
