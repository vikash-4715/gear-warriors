/* Gear Warriors: Labels, floating numbers, the helping hand and the reward cards. Loaded in order by boot.js; the files share one scope. */
'use strict';

let toastT=0;function toast(t){const e=$('toast');e.textContent=t;e.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('show'),2400)}
const floats=[...Array(18)].map(()=>{const e=document.createElement('b');$('floats').append(e);return{e,t:9,p:V3(0,0,0),dx:0}});let fi=0;const fv=V3(0,0,0);
const short=n=>n<1e4?n.toLocaleString('en-IN'):n<1e6?(n/1e3).toFixed(n<1e5?1:0)+'K':(n/1e6).toFixed(1)+'M';
const ui={tipT:-9e9,callT:0,mode:'',
  coins(){$('coins').textContent=short(save.coins);{const c=price();$('cost').textContent=c<1000?c:c<1e6?(c/1e3).toFixed(c<1e4?1:0)+'K':(c/1e6).toFixed(1)+'M'};$('buy').classList.toggle('poor',save.coins<price())},
  base(){const k=clamp(game.base/game.baseMax);$('gateBar').style.transform=`scaleX(${k})`;$('gateBar').className=k<.35?'low':''},
  pips(){const n=game.total-game.queue.length-game.foes.filter(f=>!f.dead).length;$('pips').className=game.total>7?'many':'';$('pips').innerHTML=wave(game.level).map((k,i)=>`<i class="${k==='boss'?'big ':''}${i<n?'off':''}"></i>`).join('')},
  tip(t){const n=performance.now();if(n-this.tipT<4000)return;this.tipT=n;toast(t)},
  call(t){const e=$('call');clearTimeout(this.callT);e.className='';void e.offsetWidth;e.textContent=t;e.className='show';this.callT=setTimeout(()=>e.className='hide',1300)},
  slot(x,y,z,t,c,flat){const f=floats[fi=(fi+1)%floats.length];f.t=0;f.flat=flat;f.p.set(x,y,z);f.dx=(Math.random()-.5)*30;f.e.textContent=t;f.e.className=c},
  float(x,y,z,t,c=''){this.slot(x,y,z,t,c,false)},px(x,y,t,c=''){this.slot(x,y,0,t,c,true)},
  /* the hand shows the next useful move: link the first fighter gear, spin, then merge or place what you win */
  guide(){let m='';if(game.phase==='fight'||game.phase==='prep'){const lone=board.cells.findIndex((c,i)=>c?.t==='w'&&(i>=PEGS||board.dep[i]<0)),live=board.cells.some((c,i)=>c?.t==='w'&&i<PEGS&&board.dep[i]>=0);
      if(!live&&lone>=0)m='link';else if(save.level>1&&save.level<6&&board.cells.some((c,i)=>c&&i>=PEGS))m='place';}
    if(m!==this.mode){this.mode=m;document.body.classList.toggle('guide',!!m);$('tip').textContent={link:'Drag the fighter gear next to a golden gear',place:'Drag your new gear onto the board, or onto its twin to merge'}[m]||$('tip').textContent}},
  target(from){const c=board.cells[from],i=board.cells.findIndex((x,i)=>i!==from&&board.same(x,c));if(i>=0)return i;for(const s of[25,23,16,18,10,...Array(PEGS).keys()])if(!board.cells[s]&&isOpen(s)&&[1,-1,COLS,-COLS].some(d=>s+d>=0&&s+d<PEGS&&board.dep[s+d]>=0&&(abs(d)>1||floor((s+d)/COLS)===floor(s/COLS))))return s;return 25},
  step(dt){for(const f of floats){if(f.t>.85){if(f.on){f.e.style.opacity=0;f.on=false}continue}f.on=true;f.t+=dt;let x=f.p.x,y=f.p.y;if(!f.flat){fv.copy(f.p).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);x=(fv.x*.5+.5)*innerWidth;y=(.5-fv.y*.5)*innerHeight}const u=f.t/.85;f.e.style.opacity=min(1,(1-u)*2.5);f.e.style.transform=`translate(${(x+f.dx*u).toFixed(1)}px,${(y-40*(1-(1-u)*(1-u))).toFixed(1)}px) translate(-50%,-50%) scale(${(1+.6*max(0,1-u*6)).toFixed(2)})`}
    $('buy').classList.toggle('sell',!!board.drag);const lab=board.drag?'Sell':'Buy',bs=$('buy').firstElementChild;if(bs.textContent!==lab){bs.textContent=lab;if(board.drag)$('cost').textContent='+'+short(max(1,worth(board.cells[board.drag.i])));else this.coins()}
    this.guide();if(game.phase==='prep'){const ok=linked(),m=ok?'Set up your gears, then start when ready':'Link a fighter gear to a golden gear';if($('prepText').textContent!==m)$('prepText').textContent=m;$('ready').classList.toggle('wait',!ok)}if(!this.mode)return;const t=G.uTime.value;let x,y;{const from=board.cells.findIndex((c,i)=>c&&c.t!=='c'&&(this.mode==='place'?i>=PEGS:c.t==='w'&&(i>=PEGS||board.dep[i]<0)));if(from<0)return;const a=board.pos[from],b=board.pos[this.target(from)],u=smooth(.15,.8,t*.55%1);x=lerp(a[0],b[0],u);y=lerp(a[1],b[1],u)}
    $('hand').style.opacity=board.drag||board.grab?0:'';$('hand').style.transform=`translate(${x-20}px,${y-4}px)`;$('tip').style.top=board.pos[PEGS][1]+board.s*.66+'px'},
  stats(){$('speed').textContent='×'+(autoSpeed(game.level)/autoSpeed(1)).toFixed(2);$('power').textContent='+'+round(game.power*100)+'%'},
  /* windows: the game waits while one is open. A window opened from another goes back to it. */
  win:null,from:null,
  modal(id,back=null){if(this.win)$(this.win).hidden=true;const was=this.win;this.win=id;this.from=id?back:null;game.paused=!!id;board.drag=board.grab=null;board.key=0;if(!id){$(was==='history'?'book':was==='nameBox'&&!this.nameFrom?'gate':'gear').focus({preventScroll:true});return}
    $(id).hidden=false;if(id==='settings')this.settings();if(id==='history')this.history();if(id==='howTo')this.howTo();if(id==='nameBox')this.nameEdit();if(id!=='nameBox')$(id).querySelector('.back').focus({preventScroll:true})},
  back(){this.modal(this.from)},
  el(t,c,x){const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},
  tab:'battles',
  /* history: your battles, newest first, and the top 100 */
  history(){const el=this.el,s=save.sum,n=s.win+s.loss,time=v=>floor(v/60)+':'+String(v%60).padStart(2,'0'),top=this.tab==='top';
    $('tabBattles').setAttribute('aria-selected',!top);$('tabTop').setAttribute('aria-selected',top);$('battles').hidden=top;$('topTen').hidden=!top;if(top){this.table();return}
    $('sums').replaceChildren(...[['Highest level won',s.best||'None yet'],['Battles won',n?s.win+' of '+n:'0'],['Raiders beaten',short(s.kills)],['Coins earned',short(s.coins)]].map(([a,b])=>{const d=el('div');d.append(el('b','',b),el('span','',a));return d}));
    $('log').replaceChildren(...(save.hist.length?save.hist.map(h=>{const r=el('li',h.w?'won':'lost'),d=new Date(h.d);r.append(el('b','','Level '+h.l),el('em','',h.w?'Won':'Lost'),el('span','',`${time(h.s)} min, ${h.k} beaten, ${short(h.c)} coins`),el('small','',d.toLocaleDateString(undefined,{day:'numeric',month:'short'})+', '+d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})));return r}):[el('li','none','No battles yet. Finish one and it will be listed here.')]));$('log').scrollTop=0},
  table(){const el=this.el,t=standings(),state=t.rank<=3?'podium':t.rank<=10?'ten':t.inside?'in':'out';
    $('standing').className=state;$('standing').textContent=t.rank===1?'You lead the table!':t.rank<=3?`Place ${t.rank}. You stand on the podium!`:t.inside?`You are number ${t.rank}. Pass level ${t.next.level} to climb higher.`:`Reach level ${t.need} to enter the top 100.`;
    $('ranks').replaceChildren(...t.rows.map((p,i)=>{const r=el('li',(i<3?'p'+(i+1):'')+(p.me?' me '+state:''));r.append(el('b','',p.me&&!t.inside?'100+':i+1),el('span','',p.name),el('em','','Level '+p.level));if(p.me){r.querySelector('span').append(el('i','','You'));r.setAttribute('aria-current','true')}return r}));
    const up=$('ranks').children[t.rank-2];$('ranks').scrollTop=t.inside&&up?max(0,up.offsetTop+up.offsetHeight-$('ranks').clientHeight/2):0},
  /* how to play, with the real gears as pictures */
  howTo(){if($('steps').children.length)return;const el=this.el,W=(k,lv=1)=>({t:'w',k,lv}),N=lv=>({t:'n',lv}),row=(p,h,x)=>{const r=el('li'),im=el('img'),d=el('div');im.src=thumb(p);im.alt='';d.append(el('b','',h),el('span','',x));r.append(im,d);return r};
    $('steps').replaceChildren(...[[{t:'c'},'Set up your gears','Drag gears from the box onto the board. A fighter gear works only when a line of gears joins it to the golden crank.'],[W(0),'Press Start fight','Take all the time you need first. When the fight starts, the crank turns by itself, a little faster on every level. Drag round it for an extra push.'],[W(2),'Fighters drop in','When the green ring round a fighter gear is full, a warrior jumps down and fights on his own.'],[N(3),'Number gears add power','Every fighter on the line hits harder and lasts longer. Bigger numbers help more.'],[W(4,2),'Merge two alike','Drop a gear on another of the same kind and level to make one stronger gear.'],[N(1),'Beaten raiders become gears or power','Gears fly to your box. Blue bolts make your army stronger until the battle ends.'],[W(1),'Buy and sell','Buy gears with coins. Drag a gear onto the Buy button to sell it.'],[W(6),'Open the side lines','The left and right lines start locked. One spot opens after every 10 levels.'],[W(7),'Protect your house','Raiders attack the house on the left. If it falls, you try the level again. It grows as you win.']].map(a=>row(...a)));
    $('army').replaceChildren(...KINDS.map((k,i)=>row(W(i),k.name,k.about)))},
  /* player name */
  name(){$('gateName').textContent=save.name;$('myName').textContent=save.name;$('gate').title=canName()?'Change your name':'Win level '+NAME_LEVEL+' to choose your own name';$('gate').classList.toggle('can',canName());$('nameEdit').textContent=canName()?'Change':'Opens after level '+NAME_LEVEL;$('nameEdit').disabled=!canName()},
  askName(from=null){if(!canName()){toast('Win level '+NAME_LEVEL+' to choose your own name');return}this.nameFrom=from;this.modal('nameBox',from)},
  nameEdit(){const f=$('nameField');f.value=save.name;$('nameMsg').textContent='';this.nameCount();f.focus();f.select()},
  nameCount(){const n=$('nameField').value.length;$('nameCount').textContent=n+'/'+NAME_MAX;$('nameCount').classList.toggle('full',n>=NAME_MAX)},
  nameSave(){const v=cleanName($('nameField').value);if(v.length<2){$('nameMsg').textContent='Use at least 2 letters or numbers.';$('nameField').focus();return}save.name=v;store();this.name();sfx.buy();this.back()},
  settings(){for(const k of['music','sound']){const on=save[k+'On'];$(k+'On').setAttribute('aria-checked',on);$(k+'On').firstElementChild.textContent=on?'On':'Off';$(k+'Vol').value=round(save[k]*100);$(k+'Vol').style.setProperty('--v',round(save[k]*100)+'%');$(k+'Row').classList.toggle('off',!on)}},
  /* the coach's box in the end-of-battle card */
  advice(h,list){const el=this.el,u=el('ul');u.append(...list.map(([a,b])=>{const l=el('li');if(a)l.append(el('b','',a));l.append(el('span','',b));return l}));$('advice').replaceChildren(el('h3','',h),u)},
  desc(p){return p.t==='n'?['Power '+p.lv,`Every linked fighter gets ${round(powerUp(p.lv)*100)}% stronger.`]:[KINDS[p.k].name+(p.lv>1?' '+p.lv:''),KINDS[p.k].about]},
  phase(){const p=game.phase;document.body.dataset.phase=p;$('toast').classList.remove('show');$('lv').textContent='Level '+game.level;this.coins();this.name();board.want=['prep','fight','win','lose'].includes(p)?1:0;if(p!=='fight'&&p!=='prep'){board.drag=null}
    if(p==='title')$('go').textContent=save.level>1?'Play level '+save.level:'Play';
    if(p==='unlock'){$('aTitle').textContent=game.fresh>=0?KINDS[game.fresh].name+' gear unlocked':'Choose a gear';$('aText').textContent=`You won ${game.won.toLocaleString('en-IN')} coins. ${house.news(save.level)?`Your house gets ${house.news(save.level)}! `:house.grows(save.level)?'Your house grows bigger. ':''}${(save.level-1)%10===0&&save.level<=81?`A new gear spot opened on the ${((save.level-1)/10)%2?'left':'right'} line. `:''}${save.level===NAME_LEVEL+1?'You can now choose your own name: tap it at the top. ':''}Pick one gear to keep.`;$('next').hidden=true;
      const tip=recommend(game.cards),best=game.cards[tip.i];this.advice('Recommended: '+gearName(best),[[null,tip.why]]);
      $('cards').innerHTML=game.cards.map((c,i)=>{const[a,b]=this.desc(c),n=i===0&&game.fresh>=0,g=i===tip.i,tag=n&&g?'New, best':n?'New':g?'Best':'';return`<button data-i="${i}" class="${g?'best':''}">${tag?`<em>${tag}</em>`:''}<img alt="" src="${thumb(c)}">${a}<span>${b}</span></button>`}).join('')}
    if(p==='retry'){$('aTitle').textContent='Your house fell';const v=review();$('aText').textContent=v.text+(game.won?` You keep the ${game.won.toLocaleString('en-IN')} coins you won.`:'');this.advice('How to win level '+game.level,v.tips);$('cards').innerHTML='';$('next').hidden=false;$('next').textContent='Try level '+save.level+' again'}
    this.guide()}};
