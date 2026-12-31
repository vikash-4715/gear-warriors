/* Gear Warriors: Player name, army names and the top 100 table. Loaded in order by boot.js; the files share one scope. */
'use strict';

const RANKS=['Captain','Major','Sergeant','Colonel','General','Marshal','Corporal','Admiral','Havildar','Subedar','Brigadier','Scout'],CALLS=['Storm','Falcon','Cobra','Tiger','Blaze','Wolf','Rhino','Hawk','Titan','Vajra','Rudra','Shera','Bheem','Arjun','Raptor','Viper','Rocky','Bolt','Steel','Fury','Flint','Panther','Drona','Karna'];
const NAME_MAX=16,NAME_LEVEL=10; // players may choose their own name once they have won this level
const cleanName=t=>String(t??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u206f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,NAME_MAX).trim();
const armyName=()=>{for(;;){const n=RANKS[floor(Math.random()*RANKS.length)]+' '+CALLS[floor(Math.random()*CALLS.length)];if(n.length<=NAME_MAX&&n!==save.name)return n}};
save.name=cleanName(save.name)||armyName();store();
const canName=()=>save.level>NAME_LEVEL;

/* The table holds 100 computer rivals with fixed levels, from 120 down to 15. The player is placed among them by level. */
const RIVALS=(()=>{let s=4242;const r=()=>(s=s*16807%2147483647)/2147483647,used=new Set(),o=[];for(let i=0;i<100;i++){let n;do n=RANKS[floor(r()*RANKS.length)]+' '+CALLS[floor(r()*CALLS.length)];while(used.has(n)||n.length>NAME_MAX);used.add(n);o.push({name:n,level:round(15+105*pow(1-i/99,1.35))})}return o})();
function standings(level=save.level){ // a player above the last rival takes a place in the hundred; otherwise the player is listed last, under it
  const above=RIVALS.filter(r=>r.level>=level).length,me={name:save.name,level,me:true},rows=RIVALS.map(r=>({...r}));if(above<100){rows.splice(above,0,me);rows.length=100}else rows.push(me);
  return{rows,rank:above+1,inside:above<100,need:RIVALS[99].level+1,next:above?RIVALS[min(above,100)-1]:null}}
