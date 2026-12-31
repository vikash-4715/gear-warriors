/* Gear Warriors: The coach. Recommends a gear after a win, and reviews a lost battle with ways to win it. Loaded in order by boot.js; the files share one scope. */
'use strict';

const gearName=c=>c.t==='n'?'Power '+c.lv:KINDS[c.k].name+(c.lv>1?' '+c.lv:'');
const plural=(n,a,b=a+'s')=>n+' '+(n===1?a:b);
/* army strength if every gear were linked: how much fighting power drops per turn of the crank */
function strength(list){const f=list.filter(c=>c.t==='w').map(c=>{const k=KINDS[c.k];return sqrt(k.dmg/k.rate*(k.splash?1.6:1)*(k.ranged?1.25:1)*k.hp)*pow(1.55,c.lv-1)/k.turns}),p=list.reduce((s,c)=>s+(c.t==='n'?powerUp(c.lv):0),0);return f.reduce((a,b)=>a+b,0)*(1+p)/(1+.08*max(0,f.length-1))}
const mergeAll=list=>{const a=list.map(c=>({...c}));for(let go=true;go;){go=false;for(let i=0;i<a.length&&!go;i++)for(let j=i+1;j<a.length;j++)if(board.same(a[i],a[j])){a[i].lv++;a.splice(j,1);go=true;break}}return a};
const owned=()=>board.cells.filter(c=>c&&c.t!=='c').map(c=>({t:c.t,k:c.k,lv:c.lv}));

function recommend(cards){const own=owned(),score=cards.map(c=>strength(mergeAll([...own,c]))),i=score.indexOf(max(...score)),c=cards[i],twin=own.some(o=>board.same(o,c)),n=own.filter(o=>o.t==='w').length;
  const why=twin?`It merges with the ${gearName(c)} you already have to make level ${c.lv+1}.`:c.t==='n'?`It makes all your linked fighters stronger${n>1?', and you have '+n:''}.`:n<3?'You need more fighters on the board.':'It adds the most strength to your army.';return{i,why}}

/* what each kind of raider is weak against, best answer first: [fighter kind, reason] */
const COUNTER={goon:[[5,'fireballs burn whole groups of Red Bashers'],[2,'his spear hits Red Bashers first']],dart:[[3,'Red Runners cannot get past a turtle shell quickly'],[0,'he is quick to call when Red Runners rush in']],pelt:[[4,'he reaches Red Slingers fast'],[3,'his shell takes the stones for the others']],tank:[[5,'fire hurts Red Shellbacks from a safe distance'],[4,'many quick blows wear down a shell']],brute:[[7,'he is strong enough for Red Tuskers'],[1,'he hits Red Tuskers before they come close']],boss:[[7,'he can stand up to the Red Chief'],[6,'his hammer hurts the Red Chief most'],[1,'he stays away from the Red Chief’s axe']]};
function review(){const own=owned(),on=(c,i)=>c&&i<PEGS&&board.dep[i]>=0,idle=board.cells.filter((c,i)=>c&&c.t!=='c'&&!on(c,i)),fighters=board.cells.filter((c,i)=>on(c,i)&&c.t==='w').length,power=board.cells.some((c,i)=>on(c,i)&&c.t==='n'),room=board.room(),spots=board.cells.filter((c,i)=>i<PEGS&&!c&&isOpen(i)).length;
  const left=game.total-game.kills,worst=Object.entries(game.harm).sort((a,b)=>b[1]-a[1])[0]?.[0],seen=worst||wave(game.level)[0],tips=[],add=(h,x)=>tips.push([h,x]);
  const text=`You beat ${game.kills} of ${plural(game.total,'raider')}${left<=2?', so you were very close':''}. ${worst?FOES[worst].name+(worst==='boss'?' did':'s did')+' the most damage to your house.':''}`;
  const pair=own.find((c,i)=>own.some((o,j)=>j>i&&board.same(o,c)));
  if(pair)add('Merge your pair',`You have two ${gearName(pair)} gears. Drop one on the other to make level ${pair.lv+1}.`);
  if(idle.length&&spots)add('Use every gear',`${plural(idle.length,'gear')} ${idle.length===1?'was':'were'} not linked to the crank. Join ${idle.length===1?'it':'them'} to the line so ${idle.length===1?'it works':'they work'}.`);
  const buys=(()=>{let n=0,c=save.coins,b=save.bought;while(n<room){const p=round(12*pow(1.075,b));if(c<p)break;c-=p;b++;n++}return n})();
  if(buys)add('Spend your coins',`You can buy ${plural(buys,'more gear')} right now.`);
  if(!room){const low=own.filter(c=>c.lv<max(...own.map(o=>o.lv))).sort((a,b)=>a.lv-b.lv||(a.k??9)-(b.k??9))[0];if(low)add('Make room',`Your board is full. Sell a weak gear like ${gearName(low)}, then buy a better one.`)}
  tips.length=min(2,tips.length); // always keep room for advice about the raider that did the harm
  const ans=(COUNTER[seen]||[]).find(([k])=>k<known());if(ans){const have=own.some(c=>c.t==='w'&&c.k===ans[0]);add(have?`Build up your ${KINDS[ans[0]].name}`:`Get a ${KINDS[ans[0]].name}`,`${have?'Merge him higher, because':'He helps here, because'} ${ans[1]}.`)}
  if(!power)add('Add a number gear','Link one to the crank. It makes every fighter on the line stronger.');
  if(fighters<3)add('Link more fighters',`Only ${plural(fighters,'fighter gear')} ${fighters===1?'was':'were'} working. Three or more keep raiders busy.`);
  if(tips.length<3)add('Push the crank','Drag round the golden crank during the fight. Warriors come faster.');if(tips.length<3)add('Try again','Raiders get a little weaker each time you retry this level.');
  return{text,tips:tips.slice(0,3)}}
