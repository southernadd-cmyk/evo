// SCI08: fictional tactical game UX helpers; no biological simulation.
import {GOAL,zoneControl,unit,profile,damage,CLASSES,ROUND_LIMIT,strikeOutcome,hasIdentity} from './arena.mjs';
import {cardActions,CARDS,assertCards} from './deck.mjs';
import {assertLineage,validDeployment,STAGES} from './lineage.mjs';
import {rng} from './matrix.mjs';
export const SAVE_KEY='evo-lineage-r02';
export function objective(s){
 const owners=s.zones.map(z=>zoneControl(s,z)),held=[0,0];
 for(const owner of owners)if(owner!==null)held[owner]++;
 return {held,owners,goal:GOAL,remaining:s.score.map(x=>Math.max(0,GOAL-x)),roundsLeft:ROUND_LIMIT-s.round+1};
}
export function orderHint(s,selected,card){
 if(s.winner!==null)return 'Battle complete.';
 if(s.active!==0)return 'Opponent taking its turn.';
 const a=cardActions(s).filter(x=>x.kind!=='pass');
 if(!a.length)return 'No legal orders remain. End your turn to draw a new hand.';
 if(card===null)return 'Choose an order card. Compatible troops will be marked.';
 if(!selected)return 'Select a compatible friendly troop.';
 const choices=a.filter(x=>x.card===card&&x.unit===selected);
 if(!choices.length)return 'This card cannot be used by the selected troop. Choose another troop or card.';
 const n=choices.filter(x=>x.kind==='move').length,m=choices.filter(x=>x.kind==='strike').length,g=choices.some(x=>x.kind==='guard');
 return [n?n+' highlighted destinations':null,m?m+' attack targets':null,g?'Guard available':null].filter(Boolean).join(' · ');
}
export function strikePreview(s,a){
 if(a.kind!=='strike')return null;
 const u=unit(s,a.unit),v=unit(s,a.target);if(!u||!v)return null;
 return strikeOutcome(s,u,v);
}
export function describeOrder(s,e){
 if(e.kind==='evolution')return e.text;
 if(e.kind==='score')return 'Zones scored: Legion +'+e.awarded[0]+' / Guard +'+e.awarded[1];
 const u=s.units.find(u=>u.id===e.unit),name=u?CLASSES[u.cls].name:'';
 if(e.kind==='strike'){const v=s.units.find(u=>u.id===e.target);return name+' struck '+(v?CLASSES[v.cls].name:'target')+' for '+e.dealt+' HP'+(e.blocked?' ('+e.blocked+' blocked)':'')+(e.pierced?' · pierced '+e.pierced+' guard':'')+(e.eliminated?' — eliminated':'');}
 if(e.kind==='guard')return name+' guarded'+(e.shielded?.length?' · Shelter protected '+e.shielded.length+' adjacent ally'+(e.shielded.length===1?'':' allies'):'');
 if(e.kind==='move')return name+' moved to '+(e.x+1)+','+(e.y+1)+(e.ability?' · '+e.ability:'');
 return 'End turn'+(e.unused?' · '+e.unused+' CP unused':'');
}
// Restore RNG by advancing one sample for each enemy decision already logged.
// Each card policy invocation consumes exactly one random sample.
export function battleRandom(s){const r=rng(s.seed+17);for(const e of s.log)if(e.side===1&&e.kind!=='evolution')r();return r;}
export function encodeSave(c,deploy,layout,guide){
 return JSON.stringify({version:1,c,deploy,layout,guide});
}
export function decodeSave(raw){
 try{
 const v=JSON.parse(raw);if(v?.version!==1)return null;
 const c=v.c;if(!c||!Number.isInteger(c.stage)||c.stage<0||c.stage>=STAGES||!['battle','evolve','reward','ready','lost','won'].includes(c.phase))return null;
 if(!Array.isArray(c.history)||!Array.isArray(c.population)||!Array.isArray(c.deck)||!Array.isArray(c.deployed)||!Array.isArray(v.deploy)||!['original','open','channels','islands'].includes(v.layout))return null;
 if(!Number.isSafeInteger(c.seed)||!Number.isSafeInteger(c.nextId)||!Number.isInteger(v.guide)||v.guide<0||v.guide>4)return null;
 if(['battle','evolve'].includes(c.phase)&&(c.battle.active!==0||c.battle.winner!==null))return null;
 if(!['battle','evolve'].includes(c.phase)&&c.battle.winner===null)return null;
 if(!hasIdentity(c.battle)||!Array.isArray(c.evolutionHistory)||!Number.isInteger(c.evolvedRound)||c.evolvedRound<1||c.evolvedRound>c.battle.round)return null;
 if(c.phase==='evolve'&&c.evolvedRound!==c.battle.round-1)return null;
 if(c.phase==='battle'&&c.evolvedRound!==c.battle.round)return null;
 assertLineage(c);assertCards(c.battle);
 return v;
 }catch{return null;}
}
export const GUIDE=Object.freeze([
 'Select a March or Reserve card, then move a friendly troop towards a central zone.',
 'Use your remaining cards to move, strike or guard. Each troop may move once and strike or guard once; Swarm can move twice, Heavy shields adjacent allies when guarding, and Specialist pierces one guard.',
 'End your turn. Both armies score their zones, then choose an evolution before your next turn.',
 'Choose one evolution or recovery each round. Keep contesting zones to reach seven points or defeat the opposing army.',
 'After victory, choose a reward: offspring, a mutation or a new tactical card. Then choose your next deployment.'
]);
export function guideAfter(step,event){if(step===0&&event==='move')return 1;if(step===1&&['move','strike','guard'].includes(event))return 2;if(step<3&&event==='pass')return 3;if(step<4&&event==='reward')return 4;return step;}
