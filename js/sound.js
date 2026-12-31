/* Gear Warriors: All sound. The background tune and every game sound are made in code, on two separate volume controls. */
'use strict';

const sfx={A:null,level:0,want:0,beat:0,nextT:0,last:{},
  start(){if(this.A){if(this.A.state!=='running')this.A.resume();return}try{const A=this.A=new(window.AudioContext||webkitAudioContext)();const c=A.createDynamicsCompressor();c.connect(A.destination);this.out=A.createGain();this.out.connect(c);this.tune=A.createGain();this.tune.connect(c);this.apply();
      const n=A.createBuffer(1,A.sampleRate,A.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.noise=n;this.nextT=A.currentTime+.1;setInterval(()=>this.drum(),60);}catch{this.A=null}},
  apply(){if(!this.A)return;this.out.gain.value=save.soundOn?save.sound*.75:0;this.tune.gain.value=save.musicOn?save.music*.6:0},
  gate(k,ms){const n=performance.now();if(n-(this.last[k]||0)<ms)return true;this.last[k]=n;return false},
  tone(f,d,v,{type='sine',to=f,at=0,attack=.003,bus=this.out}={}){const A=this.A;if(!A||!bus.gain.value)return;const t=A.currentTime+at,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(max(20,to),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(bus);o.start(t);o.stop(t+d+.02)},
  hiss(f,d,v,{q=1,to=f,at=0,type='bandpass',bus=this.out}={}){const A=this.A;if(!A||!bus.gain.value)return;const t=A.currentTime+at,s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=this.noise;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(g).connect(bus);s.start(t,Math.random()*.5,d+.02)},
  click(w,v=1){if(this.gate('click',28))return;const k=min(1,w/16);this.hiss(2600+k*1800,.03,.16*v,{q:4});this.tone(900+k*700,.045,.05*v,{type:'triangle'})},
  summon(i){[1,1.5,2,2.5].forEach((m,k)=>this.tone(196*pow(1.06,i)*m,1.1-k*.15,.2/(k+1),{at:k*.05,type:k?'triangle':'sine'}));this.hiss(300,.5,.4,{to:3000,q:.8});},
  clang(v){if(this.gate('clang',45))return;const f=1500+Math.random()*900;for(const m of[1,1.51,2.27,3.1])this.tone(f*m,.22,.07*v,{type:'square',to:f*m*.98});this.hiss(5000,.06,.25*v)},
  thud(v){if(this.gate('thud',45))return;this.tone(150,.16,.55*v,{to:48});this.hiss(700,.07,.3*v,{type:'lowpass'})},
  whoosh(){if(this.gate('wh',70))return;this.hiss(700,.16,.14,{to:2600,q:1.4})},shot(a){this.hiss(a?2500:500,.14,.2,{to:a?900:1600,q:2});if(a)this.tone(320,.1,.12,{to:180,type:'triangle'})},
  knock(v){if(this.gate('knock',45))return;this.tone(620+Math.random()*200,.07,.22*v,{to:300,type:'triangle'});this.hiss(1800,.05,.3*v,{q:2})},place(on){this.tone(240,.09,.3,{to:150,type:'triangle'});if(on){this.tone(660,.14,.12,{at:.05});this.tone(990,.2,.1,{at:.11})}},merge(l){[1,1.26,1.5,2].forEach((m,k)=>this.tone(330*pow(1.06,l)*m,.3,.15,{at:k*.06,type:'triangle'}))},
  fall(){this.tone(110,.3,.5,{to:36});this.hiss(1800,.25,.2,{to:300});for(let k=0;k<3;k++)this.tone(1800+Math.random()*1600,.09,.05,{at:.06+k*.06,type:'square'})},
  coin(){if(this.gate('coin',40))return;this.tone(1568,.08,.13);this.tone(2093,.22,.13,{at:.05})},buy(){[784,1046,1568].forEach((f,k)=>this.tone(f,.25,.14,{at:k*.06}))},
  power(){if(this.gate('power',50))return;this.tone(440,.28,.16,{to:1320,type:'triangle'});this.tone(1760,.2,.07,{at:.1})},
  horn(){[196,294].forEach((f,k)=>{this.tone(f,.7,.22,{at:k*.16,type:'sawtooth',attack:.05});this.tone(f*1.5,.7,.10,{at:k*.16,type:'sawtooth',attack:.05})})},
  tap(){this.tone(520,.06,.14,{type:'triangle'})},boss(){this.tone(82,1.4,.5,{type:'sawtooth',to:58,attack:.1});this.tone(123,1.4,.3,{type:'sawtooth',to:87,attack:.1})},
  win(){[523,659,784,1046,1318].forEach((f,k)=>{this.tone(f,.5,.16,{at:k*.11,type:'triangle'});this.tone(f*2,.4,.05,{at:k*.11})})},lose(){[392,330,262,196].forEach((f,k)=>this.tone(f,.6,.18,{at:k*.18,type:'triangle'}))},
  unlock(){[262,392,523,784,1046,1568].forEach((f,k)=>this.tone(f,1.4-k*.12,.13,{at:k*.07}));this.hiss(400,.9,.25,{to:6000,q:.7})},
  drums(v){this.want=v},
  /* background music: eight bars of marimba and bass in C, with drums that join in when a fight starts */
  drum(){const A=this.A;if(!A)return;if(document.hidden||!save.musicOn||!save.music){this.nextT=A.currentTime+.05;return}this.level+=(this.want-this.level)*.06;
    const step=60/(game.phase==='fight'?116:100)/4,b=this.tune,SC=[0,2,4,7,9,12,14,16,19,21],hz=n=>261.63*pow(2,n/12);
    if(this.nextT<A.currentTime-.2)this.nextT=A.currentTime+.02;
    while(this.nextT<A.currentTime+.14){const at=max(0,this.nextT-A.currentTime),n=this.beat++%128,k=n%16,bar=n>>4,v=this.level,root=[0,0,5,7,0,9,5,7][bar]-24;this.nextT+=step;
      const c=['4..4..5.7..5..4.','2..2..4.5...4...','3..5..7.8..7..5.','6..5..3.2...1...','4..4..5.7..5..7.','9..8..7.5...4...','5..7..8.7..5..3.','2..4..3.2...0...'][bar][k];
      if(c!=='.'){const f=hz(SC[+c]);this.tone(f,.34,.20,{at,type:'triangle',bus:b});this.tone(f*4,.07,.05,{at,bus:b})}
      if(k%4===2){const h=[4,7][(k>>2)%2];this.tone(hz(root+24+(root===-15?h-1+(h===7?1:0):h)),.16,.05,{at,type:'triangle',bus:b})}
      if('x.....x.x.....x.'[k]==='x')this.tone(hz(root),.32,.30,{at,type:'triangle',bus:b});
      if(v<.05)continue;if('x..x..x.x..x..x.'[k]==='x')this.tone(k%8===0?92:78,.24,.40*v,{to:44,at,bus:b});if('..x..x.x..x.xx.x'[k]==='x'){this.tone(410,.06,.08*v,{to:300,at,type:'triangle',bus:b});this.hiss(2300,.045,.11*v,{at,q:2,bus:b})}
      if(v>.8&&k%4===2)this.hiss(7000,.03,.06,{at,q:1,bus:b})}}};
