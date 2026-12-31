/* Gear Warriors: starts the game. Waits for the local fonts (signs are painted with them), then loads each file in order. */
'use strict';
(()=>{
  const FILES=['lib/three.min.js','lib/three-addons.js','js/core.js','js/shapes.js','js/valley.js','js/trees.js','js/effects.js','js/fighters.js','js/house.js','js/board.js','js/battle.js','js/players.js','js/coach.js','js/sound.js','js/ui.js','js/main.js'];
  const go=document.getElementById('go');let failed=false;
  const fail=why=>{if(failed||!go.disabled)return;failed=true;go.textContent='Could not start';document.getElementById('tag').textContent='The 3D scene did not load. Turn on WebGL (hardware acceleration) in this browser, then reload. ('+why+')'};
  addEventListener('error',e=>fail(e.message||'a file did not load'));addEventListener('unhandledrejection',e=>fail(e.reason?.message||'startup stopped'));
  const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error(src+' is missing'));document.head.append(s)});
  const fonts=Promise.all(['400 40px "Rozha One"','700 40px Mukta','500 40px Mukta'].map(f=>document.fonts.load(f,'Aचाय'))).catch(()=>{});
  (async()=>{await Promise.race([fonts,new Promise(r=>setTimeout(r,2500))]);let n=0;for(const f of FILES){await load(f);if(failed)return;go.textContent='Waking the tribe '+Math.round(++n/FILES.length*90)+'%';await new Promise(r=>setTimeout(r))}})();
})();
