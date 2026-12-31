/* Gear Warriors: The gear board: pegs, golden crank, number gears, fighter gears, tray, linking, merging and spinning. Loaded in order by boot.js; the files share one scope. */
'use strict';

/* A piece is {t:'c'} the golden crank, {t:'n',lv} a number gear, or {t:'w',k,lv} a fighter gear. Slots 0..27 are pegs (seven columns, the outer two open one spot at a time), 28..31 the tray. */
const COLS=7,ROWS=4,PEGS=28,TRAY=4,SLOTS=PEGS+TRAY,CRANK=17;
const SIDES=[14,20,21,27,7,13,0,6],opensAt=i=>{const k=SIDES.indexOf(i);return k<0?0:10*(k+1)}; // side spots: left and right in turn, one after every ten levels
const isOpen=i=>save.level>opensAt(i);
const powerUp=n=>n?.22*n*(1+.12*(n-1)):0; // how much stronger number gears make every fighter on the chain
const STEEL=['#b9c4d0','#f2b632','#ff6a4a','#36c486','#8f6bff','#ff5fae','#2fc6e8'];
const GMAT={gold:std('ggold',{color:0xffa410,metalness:.35,roughness:.26,envMapIntensity:1.5}),brown:std('gbrown',{color:0x7a431c,roughness:.6}),peg:std('gpeg',{color:0x8e98a6,metalness:.35,roughness:.5}),wood:std('gwood',{color:0x9a5f30,roughness:.7},{map:'diffuseColor.rgb*=.72+.5*texture2D(uNoise,vO.xy*vec2(.9,7.)).g;'}),wood2:std('gwood2',{color:0x6e4020,roughness:.8}),
  line:new THREE.MeshBasicMaterial({color:0x2a1608}),steel:STEEL.map((c,i)=>std('gsteel',{color:c,metalness:.5,roughness:.32,envMapIntensity:1.4}))};
const cogShape=(n,root,tip,w0,w1)=>{const s=new THREE.Shape(),pts=[];for(let i=0;i<n;i++)for(const[a,r]of[[-w0,root],[-w1,tip],[w1,tip],[w0,root]])pts.push([(i+a)/n*2*PI,r]);
  pts.forEach(([a,r],i)=>{const x=cos(a)*r,y=sin(a)*r;i?s.lineTo(x,y):s.moveTo(x,y);if(r===root&&i%4===3){const b=pts[(i+1)%pts.length][0]+(i===pts.length-1?2*PI:0);for(let k=1;k<4;k++){const t=lerp(a,b,k/4);s.lineTo(cos(t)*root,sin(t)*root)}}});s.closePath();return s};
const ext=(s,d,b,seg=3)=>new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:seg,curveSegments:40});
/* unit gears: pitch radius .5 so two neighbours exactly mesh one unit apart */
const cog8=T(ext(cogShape(8,.40,.545,.30,.17),.12,.028),0,0,-.06),cogL=T(ext(cogShape(8,.425,.57,.315,.19),.02,.028,1),0,0,-.13);
const hub=T(Cyl(.315,.315,.05,48),0,0,.09,PI/2),hubRim=T(new THREE.TorusGeometry(.325,.028,10,56),0,0,.10);
const pegG=T(ext(cogShape(6,.155,.205,.30,.18),.05,.02),0,0,-.05),pegL=T(ext(cogShape(6,.175,.225,.31,.19),.01,.02,1),0,0,-.09);
const crankG=mergeGeometries([T(new THREE.TorusGeometry(.395,.105,18,64),0,0,.02,0,0,0,[1,1,.9]),T(RBox(.19,.20,.17,.06,5),0,.535,.02)].map(strip)),crankL=mergeGeometries([T(new THREE.TorusGeometry(.395,.135,12,64),0,0,-.10,0,0,0,[1,1,.5]),T(RBox(.25,.26,.10,.05,3),0,.535,-.10)].map(strip));
const numTex=[];function numberMat(n){if(!numTex[n]){numTex[n]=new THREE.MeshBasicMaterial({transparent:true,map:tex(canvas(160,160,g=>{g.font='400 '+(n>9?92:122)+'px "Rozha One",serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=20;g.strokeStyle='#2a1206';g.strokeText(n,80,86);g.fillStyle='#fff';g.fillText(n,80,86)}),true,false)})}return numTex[n]}
const arcMat=()=>new THREE.ShaderMaterial({transparent:true,uniforms:{p:{value:0}},vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float p;void main(){float a=fract(atan(q.x,q.y)/6.2831853);vec3 c=a<p?vec3(.12,.85,.25):vec3(.10,.07,.06);gl_FragColor=vec4(c,1.);}'}),arcG=T(new THREE.RingGeometry(.315,.375,64),0,0,.112);
const quad=new THREE.PlaneGeometry(1,1),faceMat=fighterMat({uFx:{value:V3(0,0,0)}});
function pieceMesh(p){const g=new THREE.Group(),rot=new THREE.Group();g.add(rot);g.rot=rot;const m=(geo,mat,par=g)=>{const o=new THREE.Mesh(geo,mat);par.add(o);return o};
  if(p.t==='c'){m(crankL,GMAT.line,rot);m(crankG,GMAT.gold,rot);m(hub,GMAT.brown,rot).position.z=-.06;m(T(RBox(.15,.44,.06,.03,3),0,0,.05),GMAT.wood2,rot)}
  else if(p.t==='n'){m(cogL,GMAT.line,rot);m(cog8,GMAT.gold,rot);m(hub,GMAT.brown);m(hubRim,GMAT.gold);const q=m(quad,numberMat(p.lv));q.scale.setScalar(.56);q.position.z=.2}
  else{m(cogL,GMAT.line,rot);m(cog8,GMAT.steel[(p.lv-1)%STEEL.length],rot);m(hub,GMAT.brown);g.arc=m(arcG,arcMat());const f=new THREE.Group();f.position.set(0,-.29,.16);f.scale.setScalar(.56);g.add(f);g.face=f;const L=look(p.k,false);f.add(new THREE.Mesh(L.face,faceMat));const o=new THREE.Mesh(L.face,outlineM);f.add(o);
    if(p.lv>1){const b=m(quad,numberMat(p.lv));b.scale.setScalar(.36);b.position.set(.34,-.34,.75)}}
  g.pop=1;return g}
/* pegs and tray */
const lockMat=n=>new THREE.MeshBasicMaterial({transparent:true,map:tex(canvas(128,128,g=>{g.fillStyle='#2a1206';g.beginPath();g.arc(64,64,60,0,7);g.fill();g.fillStyle='#6b3a1a';g.beginPath();g.arc(64,64,52,0,7);g.fill();g.strokeStyle='#ffd98a';g.lineWidth=8;g.beginPath();g.arc(64,38,13,PI,0);g.lineTo(77,48);g.moveTo(51,38);g.lineTo(51,48);g.stroke();g.fillStyle='#ffd98a';g.beginPath();g.roundRect(43,44,42,26,6);g.fill();g.fillStyle='#fff';g.font='700 46px Mukta,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,64,93)}),true,false)});
const pegI=[...Array(SLOTS)].map((_,i)=>{const g=new THREE.Group();g.add(new THREE.Mesh(pegL,GMAT.line),new THREE.Mesh(pegG,GMAT.peg));g.hot=0;if(opensAt(i)){g.lock=new THREE.Mesh(quad,lockMat(opensAt(i)));g.lock.scale.setScalar(.8);g.lock.position.z=.3;g.add(g.lock)}bscene.add(g);return g});
const plank=new THREE.Group();bscene.add(plank);const plankA=new THREE.Mesh(new RoundedBoxGeometry(1,1,1,4,.12),GMAT.wood),plankB=new THREE.Mesh(new RoundedBoxGeometry(1,1,1,4,.12),GMAT.line);plank.add(plankA,plankB);

/* The crank stands still during setup, then turns by itself once the fight starts, a little faster on every level. Dragging or tapping it adds a push on top. */
const autoSpeed=L=>min(8.4,3+.2*(L-1)); // radians a second
const board={cells:Array(SLOTS).fill(null),meshes:Array(SLOTS).fill(null),s:60,pos:[...Array(SLOTS)].map(()=>[0,0]),dep:Array(SLOTS).fill(-1),bonus:0,load1:1,show:0,want:0,drag:null,a:0,w:0,key:0,queue:0,grab:null,tick:0,spun:0,
  layout(w,h){const tall=h>w,hud=$('hud'),top=max(100,hud.offsetTop+hud.offsetHeight+8),s=this.s=tall?min(w/8.3,(h*.565-top)/5.48):min(62,h*(h<480?.43:.36)/4.4),x0=w/2-s*2,y0=tall?max(top+s*.57,h*.565-s*4.95):max(s*.62,h*.03+s*.5);
    for(let i=0;i<PEGS;i++)this.pos[i]=[x0+(i%COLS-1)*s,y0+floor(i/COLS)*s];for(let i=0;i<TRAY;i++)this.pos[PEGS+i]=[x0+i*s,y0+s*4.45];
    const b=$('buy').style,q=this.pos[PEGS+3];b.left=q[0]+s*.57+3+max(10,s*.2)+'px';{const bh=max(48,s*1.04);b.top=q[1]-bh/2-2+'px';b.width=max(70,s*1.28)+'px';b.height=bh+'px'}},
  load(a){this.cells=a.map(c=>c?{...c}:null);this.refresh()},
  refresh(){for(let i=0;i<SLOTS;i++){const p=this.cells[i],m=this.meshes[i],key=p?p.t+(p.k??'')+'/'+(p.lv??''):'';if(m&&m.key!==key){bscene.remove(m);this.meshes[i]=null}if(p&&!this.meshes[i]){const n=this.meshes[i]=pieceMesh(p);n.key=key;n.x=this.pos[i][0];n.y=this.pos[i][1];bscene.add(n)}}this.link()},
  link(){this.dep.fill(-1);this.dep[CRANK]=0;const q=[CRANK];let sum=0;while(q.length){const i=q.shift(),x=i%COLS,y=floor(i/COLS);if(this.cells[i].t==='n')sum+=powerUp(this.cells[i].lv);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy,j=Y*COLS+X;if(X<0||Y<0||X>=COLS||Y>=ROWS||!this.cells[j]||this.dep[j]>=0)continue;this.dep[j]=this.dep[i]+1;q.push(j)}}this.bonus=sum;this.load1=1+.08*max(0,this.cells.filter((c,i)=>c?.t==='w'&&i<PEGS&&this.dep[i]>=0).length-1)}, // every extra fighter gear makes the chain a little heavier
  liftY(y){return y-(PHONE?this.s*.38:0)}, // on a phone the gear floats above the finger, and lands where you see it
  near(x,y,r=.72){let b=-1,d=this.s*r;for(let i=0;i<SLOTS;i++){if(!isOpen(i))continue;const k=hypot(x-this.pos[i][0],y-this.pos[i][1]);if(k<d){d=k;b=i}}return b},
  same:(a,b)=>a&&b&&a.t===b.t&&a.k===b.k&&a.lv===b.lv&&a.t!=='c',
  drop(from,to){const A=this.cells[from],B=this.cells[to];if(from===to||!A||A.t==='c'||B?.t==='c')return false;if(this.same(A,B)){this.cells[to]={...B,lv:B.lv+1,ch:B.ch};this.cells[from]=null;this.refresh();this.meshes[to].pop=2.2;sfx.merge(B.lv);const q=this.pos[to];ui.px(q[0],q[1]-this.s*.6,'Level '+(B.lv+1),'gold')}
    else{this.cells[to]=A;this.cells[from]=B;const m=this.meshes[to];this.meshes[to]=this.meshes[from];this.meshes[from]=m;this.link();sfx.place(this.dep[to]>=0&&to<PEGS)}persist();return true},
  room(){return this.cells.filter((c,i)=>!c&&isOpen(i)).length},
  free(){let i=this.cells.findIndex((c,i)=>i>=PEGS&&!c);if(i<0)i=this.cells.findIndex((c,i)=>i<PEGS&&!c&&isOpen(i)&&[1,-1,COLS,-COLS].some(d=>this.dep[i+d]>=0&&(abs(d)>1||floor((i+d)/COLS)===floor(i/COLS))));if(i<0)i=this.cells.findIndex((c,i)=>!c&&isOpen(i));return i},
  give(p){const i=this.free();if(i<0)return false;this.cells[i]={ch:0,...p};this.refresh();this.meshes[i].pop=2.4;persist();return true},
  /* pointer */
  down(x,y,id){if(!this.want)return;const i=this.near(x,y,.55),p=i>=0&&this.cells[i];if(p&&p.t!=='c'){this.drag={i,id,x,y,x0:x,y0:y};sfx.tap();return}
    if(game.phase!=='fight'){if(i===CRANK&&game.phase==='prep')ui.tip('The gears start turning when the fight begins');return}
    const[cx,cy]=this.pos[CRANK];this.grab={id,a:atan2(y-cy,x-cx),t:performance.now(),live:performance.now(),w:0,x0:x,y0:y,t0:performance.now(),on:i===CRANK}},
  move(x,y,id){if(this.drag?.id===id){this.drag.x=x;this.drag.y=y;return}const d=this.grab;if(!d||d.id!==id)return;const[cx,cy]=this.pos[CRANK],dx=x-cx,dy=y-cy,a=atan2(dy,dx);if(hypot(dx,dy)<this.s*.13){d.a=a;return}let k=a-d.a;k=clamp(atan2(sin(k),cos(k)),-1.2,1.2);d.a=a;const now=performance.now(),dt=max(.004,(now-d.t)/1000);d.t=now;d.w+=(clamp(k/dt,-24,24)-d.w)*min(1,dt*22);if(abs(k)>.002)d.live=now;this.queue+=k},
  up(x,y,id){if(this.drag?.id===id){const d=this.drag,s=this.near(d.x,this.liftY(d.y));this.drag=null;const r=$('buy').getBoundingClientRect();if(d.x>r.left&&d.x<r.right&&this.liftY(d.y)>r.top&&this.liftY(d.y)<r.bottom){sell(d.i);return}if(s>=0)this.drop(d.i,s);else{const l=SIDES.find(i=>!isOpen(i)&&hypot(d.x-this.pos[i][0],this.liftY(d.y)-this.pos[i][1])<this.s*.6);if(l!==undefined)toast('This spot opens after level '+opensAt(l))}return}
    const g=this.grab;if(!g||g.id!==id)return;this.grab=null;const now=performance.now();if(g.on&&now-g.t0<260&&hypot(x-g.x0,y-g.y0)<9){this.w=clamp(this.w+5.5,-20,20);sfx.click(6);return} // a tap gives the crank a push
    this.w=now-g.live>110?0:clamp(g.w*1.08,-22,22)},
  turn(d){this.a-=d;this.spun+=abs(d);const t=floor(this.a*8/(2*PI));if(t!==this.tick){this.tick=t;if(this.grab||this.key)sfx.click(abs(this.w));else if(game.phase==='fight'&&t%2===0)sfx.click(abs(this.w),.22)}if(game.phase!=='fight')return;const q=abs(d)/(2*PI)/this.load1;
    for(let i=0;i<PEGS;i++){const c=this.cells[i];if(c?.t!=='w'||this.dep[i]<0)continue;if(this.drag?.i===i)continue;c.ch=(c.ch||0)+q/KINDS[c.k].turns;if(c.ch>=1){if(summon(i,c)){c.ch=0;this.meshes[i].pop=1.28}else c.ch=1}}},
  step(dt){const on=game.phase==='fight',base=on?autoSpeed(game.level):0;if(!on)this.grab=null;if(this.grab){const m=clamp(this.queue,-33*dt,33*dt);this.queue-=m;if(abs(this.queue)>1.5)this.queue=0;if(performance.now()-this.grab.live>90)this.grab.w*=exp(-14*dt);this.w=this.grab.w;this.turn(abs(m)>base*dt?m:base*dt)}
    else{this.queue=0;if(this.key)this.w+=((base+6)*this.key-this.w)*(1-exp(-1.6*dt));if(!this.key)this.w+=(base-this.w)*(1-exp(-(!on?5:abs(this.w)>base?.9:2.2)*dt));this.turn(this.w*dt)}
    this.show+=(this.want-this.show)*(1-exp(-6*dt));const off=(1-this.show)*(this.s*5.6+120),h=innerHeight,over=this.drag?this.near(this.drag.x,this.liftY(this.drag.y)):-1,e=1-exp(-18*dt),vis=this.show>.01;
    plank.visible=vis;const a=this.pos[PEGS],b=this.pos[PEGS+3];plank.position.set((a[0]+b[0])/2,h-a[1]+off,-90);plankA.scale.set(b[0]-a[0]+this.s*1.14,this.s*1.04,16);plankB.scale.set(b[0]-a[0]+this.s*1.14+6,this.s*1.04+6,8);plankB.position.z=-12;
    for(let i=0;i<SLOTS;i++){const g=pegI[i],[x,y]=this.pos[i];g.visible=vis&&!(this.cells[i]&&this.drag?.i!==i);if(g.lock){const o=isOpen(i);g.lock.visible=!o;g.children[0].visible=g.children[1].visible=o;g.lock.material.opacity=opensAt(i)-save.level<10?1:.6}g.hot+=((i===over?1:this.drag?.i>=0&&isOpen(i)?.25:0)-g.hot)*e;g.position.set(x,h-y+off,-60);g.scale.setScalar(this.s*(1+.75*g.hot))}
    for(let i=0;i<SLOTS;i++){const m=this.meshes[i],c=this.cells[i];if(!m||!c)continue;m.visible=vis;const lift=this.drag?.i===i,X=lift?this.drag.x:this.pos[i][0],Y=lift?this.liftY(this.drag.y):this.pos[i][1],k=lift?1-exp(-40*dt):e;m.x+=(X-m.x)*k;m.y+=(Y-m.y)*k;m.pop+=(1-m.pop)*(1-exp(-9*dt));
      const live=i<PEGS&&this.dep[i]>=0&&!lift,x=i%COLS,y=floor(i/COLS),par=(x+y)%2===(CRANK%COLS+floor(CRANK/COLS))%2;m.rot.rotation.z=c.t==='c'?this.a:live?(par?this.a:-this.a+PI/8):m.rot.rotation.z;
      m.position.set(m.x,h-m.y+off,lift?120:c.t==='c'?10:-20+i*.1);m.scale.setScalar(this.s*m.pop*(lift?1.14:i>=PEGS?.8:1));
      if(m.arc){m.arc.material.uniforms.p.value=clamp(c.ch||0);}if(m.face){const sp=live?min(1,abs(this.w)/10):0;m.face.rotation.set(0,.35*sin(G.uTime.value*1.3+i),.10*sp*sin(G.uTime.value*22+i))}}}};
/* small pictures of gears for the reward cards */
const thumbs={};function thumb(p){const key=p.t+(p.k??'')+p.lv;if(thumbs[key])return thumbs[key];const N=192,rt=new THREE.WebGLRenderTarget(N,N,{samples:4}),c=new THREE.OrthographicCamera(-.62,.62,.62,-.62,-5,5),m=pieceMesh(p),hold=[...bscene.children];for(const o of hold)if(!o.isLight)bscene.remove(o);if(m.arc)m.arc.visible=false;bscene.add(m);const w=outlineU.value;
  renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(bscene,c);const d=new Uint8Array(N*N*4);renderer.readRenderTargetPixels(rt,0,0,N,N,d);bscene.remove(m);for(const o of hold)if(!o.isLight)bscene.add(o);rt.dispose();renderer.setRenderTarget(null);
  return thumbs[key]=canvas(N,N,g=>{const im=g.createImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=((N-1-y)*N+x)*4,b=(y*N+x)*4;for(let k=0;k<3;k++)im.data[b+k]=255*pow(d[a+k]/255,1/2.2);im.data[b+3]=d[a+3]}g.putImageData(im,0,0)}).toDataURL()}
