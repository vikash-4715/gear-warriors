/* Crank Tribe: Camera, input and the frame loop. Loaded in order by boot.js; the files share one scope. */
'use strict';

/* ───────────────────────── framing: a straight side view, wide enough for the whole lane ───────────────────────── */
const cam={half:11,shift:0,y:3.4,x:0},D=22;let snap=true;
function layout(){const w=innerWidth||1,h=innerHeight||1;board.layout(w,h);house.place();frameTo()}
function frameTo(){const a=(innerWidth||1)/(innerHeight||1),t=game.phase==='title'||game.phase==='load',tall=a<1;const o=cam.to={};
  if(t){o.half=tall?min(10,4.1/a):5;o.y=tall?3.4:2.5;o.at=tall?-.46:-.56;o.x=tall?-.9:-1}else{o.half=tall?max(5.6/a,8):6.3;o.y=tall?6:4.1;o.at=tall?-.56:-.60;o.x=tall?-.35:.7}
  o.shift=o.at+o.y/o.half;game.halfW=(t?6:o.half*a)+o.x}
function frameShot(dt){const o=cam.to,e=snap?1:1-exp(-3.2*dt);for(const k of['half','shift','y','x'])cam[k]+=(o[k]-cam[k])*e;snap=false;
  camera.position.set(cam.x+(CALM?0:.12*sin(G.uTime.value*.3)),cam.y,D);game.shake*=exp(-6*dt);if(!CALM&&game.shake>.01){const q=game.shake*.12;camera.position.x+=(Math.random()-.5)*q;camera.position.y+=(Math.random()-.5)*q}
  camera.fov=2*Math.atan(cam.half/D)*180/PI;camera.updateProjectionMatrix();camera.projectionMatrix.elements[9]=-cam.shift;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();camera.updateMatrixWorld();sky.position.copy(camera.position);uPx.value=H/(2*cam.half/D)}

/* ───────────────────────── opening screen: your strongest fighters pose on the path ───────────────────────── */
function toTitle(){clearField();game.phase='title';game.level=save.level;house.level(save.level);const n=known(),ks=n<3?[0,2,1]:[n-1,n-2,n-3];ks.forEach((k,i)=>{const f=fighter(k,false,{...KINDS[k]},[0,-1.35,1.35][i],[.7,0,0][i]);f.b.root.rotation.y=[.12,.45,-.4][i];game.allies.push(f)});frameTo();ui.phase()}
function begin(){for(const f of game.allies)f.b.root.rotation.y=.85;startLevel();layout()}
function start(){if($('go').disabled||game.phase!=='title')return;sfx.start();begin()}
function next(){if(game.phase==='prep'){launch();return}if(game.phase!=='retry')return;sfx.start();sfx.tap();begin()}
$('go').onclick=start;$('next').onclick=next;const tap=f=>()=>{sfx.start();sfx.tap();f()};$('gear').onclick=tap(()=>ui.modal('settings'));$('book').onclick=tap(()=>ui.modal('history'));$('howBtn').onclick=tap(()=>ui.modal('howTo','settings'));$('gate').onclick=tap(()=>ui.askName());$('nameEdit').onclick=tap(()=>ui.askName('settings'));
for(const id of['settings','history','howTo','nameBox']){$(id).onclick=e=>{if(e.target===$(id))ui.back()};$(id).querySelector('.back').onclick=tap(()=>ui.back())}
$('tabBattles').onclick=tap(()=>{ui.tab='battles';ui.history()});$('tabTop').onclick=tap(()=>{ui.tab='top';ui.history()});for(const k of['tabBattles','tabTop'])$(k).onkeydown=e=>{if(e.code==='ArrowLeft'||e.code==='ArrowRight'){const o=k==='tabTop'?'tabBattles':'tabTop';$(o).click();$(o).focus()}};
$('nameForm').onsubmit=e=>{e.preventDefault();ui.nameSave()};$('nameNew').onclick=tap(()=>{$('nameField').value=armyName();$('nameMsg').textContent='';ui.nameCount()});$('nameField').oninput=()=>{$('nameMsg').textContent='';ui.nameCount()};
for(const k of['music','sound']){const keep=()=>{sfx.start();sfx.apply();store();ui.settings()};$(k+'On').onclick=()=>{save[k+'On']=!save[k+'On'];if(save[k+'On']&&!save[k])save[k]=.5;keep();sfx.tap()};$(k+'Vol').oninput=e=>{save[k]=e.target.value/100;save[k+'On']=save[k]>0;keep();if(k==='sound'&&!sfx.gate('try',140))sfx.coin()}}
addEventListener('pointerdown',()=>sfx.start(),true);$('buy').onclick=()=>{sfx.start();if(['prep','fight'].includes(game.phase))buy()};
$('fx').onclick=()=>{const m={auto:'high',high:'low',low:'auto'}[fx.mode];setFx(m);save.fx=m;store()};
$('cards').onclick=e=>{const b=e.target.closest('button');if(!b||game.phase!=='unlock')return;const c=game.cards[+b.dataset.i];sfx.buy();if(!board.give(c)){const v=max(1,worth(c));save.coins+=v;toast('The board is full, so you got '+v+' coins instead');persist()}begin()};

/* ───────────────────────── input ───────────────────────── */
const cv=renderer.domElement;
cv.addEventListener('pointerdown',e=>{sfx.start();if(game.paused||board.drag||board.grab)return;try{cv.setPointerCapture(e.pointerId)}catch{}board.down(e.clientX,e.clientY,e.pointerId)});
cv.addEventListener('pointermove',e=>board.move(e.clientX,e.clientY,e.pointerId));
cv.addEventListener('pointerup',e=>board.up(e.clientX,e.clientY,e.pointerId));for(const k of['pointercancel','lostpointercapture'])cv.addEventListener(k,e=>{if(board.drag?.id===e.pointerId)board.drag=null;if(board.grab?.id===e.pointerId)board.grab=null});
cv.addEventListener('wheel',e=>{e.preventDefault();if(game.phase==='fight')board.w=clamp(board.w+e.deltaY*.022,-18,18)},{passive:false});cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code,onBtn=e.target.tagName==='BUTTON';if(c==='Escape'&&ui.win){ui.back();return}if(e.target.id==='nameField')return;if(c==='KeyM'){const on=!(save.musicOn||save.soundOn);save.musicOn=save.soundOn=on;sfx.apply();store();ui.settings();toast(on?'Music and sounds on':'Music and sounds off')}if(game.paused)return;if(c==='KeyB'&&!e.repeat)$('buy').click();if(c==='Enter'&&!onBtn){start();next()}
  if(['Space','ArrowRight','ArrowLeft'].includes(c)&&game.phase==='fight'){e.preventDefault();sfx.start();board.key=c==='ArrowLeft'?-1:1}});
addEventListener('keyup',e=>{if(['Space','ArrowRight','ArrowLeft'].includes(e.code)){if(game.phase==='fight')e.preventDefault();board.key=0}});
const rest=()=>{board.key=0;board.drag=null;board.grab=null};addEventListener('blur',rest);document.addEventListener('visibilitychange',()=>{if(document.hidden)rest()});

/* ───────────────────────── frame loop ───────────────────────── */
function update(dt){G.uTime.value+=dt;frameShot(dt);board.step(dt);if(game.phase==='fight')game.clock+=dt;stepBattle(dt*PACE);clouds.forEach((c,i)=>{c.position.x+=dt*(.25+.05*i);if(c.position.x>110)c.position.x=-110});ui.step(dt)}
let last=0;function loop(t){requestAnimationFrame(loop);const raw=(t-last)/1000;last=t;if(raw<=0||document.hidden)return;const dt=min(raw,.05);if(!game.paused)update(dt);render();guard(raw)}
window.gw={game,save,board,fx,cam,update,render,renderer,scene,camera,setFx,ui,start,next,toTitle,begin,KINDS,FOES,frame(n=1,dt=1/60){for(let i=0;i<n;i++)update(dt);render()}}; // handy for testing from the console
$('ready').onclick=()=>{sfx.start();launch()};
(async()=>{ui.settings();ui.coins();setFx(save.fx);resize();board.load(save.board);toTitle();for(const k of[0])dropBody(body3D(k,true));
  board.show=1;board.want=1;update(1/60);await renderer.compileAsync(scene,camera);render();board.show=0;$('go').disabled=false;ui.phase();update(1/60);render();requestAnimationFrame(t=>{last=t;loop(t+.01)})})();
