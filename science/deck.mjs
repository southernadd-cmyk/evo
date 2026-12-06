// SCI05: card-gated fictional board game. No biological or medical simulation.
import {createArena,legalActions,apply,assertArena,unit,profile,mutationAllowed,MUTATIONS,MUTATION_BUDGET,BUDGET,ROUND_LIMIT,LAYOUTS,living,distance,strikeOutcome} from './arena.mjs';
import {SIGNATURES,signatureFor} from './traits.mjs';
import {rng} from './matrix.mjs';
import {explain,DEFAULT} from './fuzzy.mjs';
export const HAND=5;
export const CARDS=Object.freeze(Object.fromEntries(Object.entries({
 march:{name:'March',kinds:['move'],cost:1},
 strike:{name:'Strike',kinds:['strike'],cost:1},
 guard:{name:'Guard',kinds:['guard'],cost:1},
 reserve:{name:'Reserve order',kinds:['move','strike','guard'],cost:2},
 swarm:{name:'Swarm orders',cls:'S',kinds:['move','strike'],cost:1},
 heavy:{name:'Heavy orders',cls:'H',kinds:['strike','guard'],cost:1},
 specialist:{name:'Specialist orders',cls:'X',kinds:['move','guard'],cost:1},
 formation:{name:'Formation',kinds:['move','guard'],cost:1},
 pressure:{name:'Pressure',kinds:['move','strike'],cost:1},
 ...Object.fromEntries(Object.values(SIGNATURES).map(v=>[v.id,{...v,kinds:[v.kind],cost:1}]))
}).map(([k,v])=>[k,Object.freeze({...v,kinds:Object.freeze(v.kinds)})])));
export const STARTER=Object.freeze(['march','march','march','strike','strike','strike','guard','guard','reserve','reserve']);
export const ROSTER=Object.freeze(['S','H','X']);
const none=()=>['none','none','none'];
function shuffled(cards,seed){const r=rng(seed),a=[...cards];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function deckState(cards,seed){if(!Array.isArray(cards)||cards.length<1||cards.some(c=>!Object.hasOwn(CARDS,c)))throw RangeError('Invalid deck');return {original:[...cards],hand:[],draw:shuffled(cards,seed),discard:[],seed,cycles:0,plays:0,deadTurns:0,turnStarts:0};}
function draw(d){while(d.hand.length<HAND){if(!d.draw.length){if(!d.discard.length)break;d.draw=shuffled(d.discard.splice(0),d.seed+7919*++d.cycles);}d.hand.push(d.draw.pop());}}
export function createCardBattle({seed=101,decks=[STARTER,STARTER],...opts}={}){
 if(!Array.isArray(decks)||decks.length!==2)throw RangeError('Two decks required');
 const state=createArena({seed,...opts}),d=decks.map((cards,i)=>deckState(cards,seed+10007*i));
 state.cards=d;draw(d[state.active]);d[state.active].turnStarts++;if(cardActions(state).length===1)d[state.active].deadTurns++;return state;
}
export function cardActions(s){
 const actions=legalActions(s);if(!actions.length)return [];
 const out=[{kind:'pass'}],d=s.cards[s.active];
 for(let i=0;i<d.hand.length;i++){
 const c=CARDS[d.hand[i]];if(c.cost>s.cp)continue;
 for(const a of actions){if(!c.kinds.includes(a.kind))continue;const u=unit(s,a.unit);if(c.cls&&u.cls!==c.cls||c.path&&u.trait?.path!==c.path)continue;out.push({...a,card:i});}
 }
 return out;
}
const equal=(a,b)=>a.kind===b.kind&&a.unit===b.unit&&a.target===b.target&&a.x===b.x&&a.y===b.y&&a.card===b.card;
export function playCard(s,a){
 if(!a||!cardActions(s).some(b=>equal(a,b)))return false;
 const side=s.active,d=s.cards[side];
 if(a.kind==='pass'){
 d.discard.push(...d.hand.splice(0));if(!apply(s,{kind:'pass'}))throw Error('Pass rejected');
 if(s.winner===null){const next=s.cards[s.active];draw(next);next.turnStarts++;if(cardActions(s).length===1)next.deadTurns++;}
 return true;
 }
 const id=d.hand[a.card],c=CARDS[id],before=s.cp;
 const {card,...order}=a;if(!apply(s,order))throw Error('Legal card rejected');
 s.cp-=c.cost-1;s.stats[side].spent+=c.cost-1;d.discard.push(d.hand.splice(a.card,1)[0]);d.plays++;
 const entry=s.log.at(-1);Object.assign(entry,{card:id,cost:c.cost,cpBefore:before});
 if(c.path)entry.synergy=resolveSignature(s,order,c);
 return true;
}
// Give a newly unlocked card immediately to the active side; put it atop
// the other side's draw pile. Keep exactly one copy per path and conserve cards.
export function unlockSignature(s,u){
 const v=signatureFor(u);if(!v)return false;
 const d=s.cards[u.side],id=v.id;
 if(!d.original.includes(id))d.original.push(id);
 else if(d.hand.includes(id))return true;
 else {for(const pile of [d.draw,d.discard]){const i=pile.indexOf(id);if(i>=0){pile.splice(i,1);break;}}}
 if(s.active===u.side){
  if(d.hand.length>=HAND)d.draw.push(d.hand.pop());
  d.hand.unshift(id);
 }else d.draw.push(id);
 return true;
}
function resolveSignature(s,a,c){
 const u=unit(s,a.unit),rank=u.trait.rank,allies=living(s).filter(v=>v.side===u.side&&v.id!==u.id);
 const v=unit(s,a.target);
 if(c.path==='runner'){u.momentum=rank;return 'Breakaway: next strike +'+rank+' damage';}
 if(c.path==='banner'){
  const near=allies.filter(v=>distance(u,v)<=rank+1&&!v.acted);
  for(const ally of near)ally.rallied=1;
  return 'Rally: empowered '+near.length+' allies';
 }
 if(c.path==='bastion'){
  const near=allies.filter(v=>distance(u,v)<=rank&&v.guard<profile(v).guard);
  for(const ally of near)ally.guard++;
  return 'Escort: protected '+near.length+' allies';
 }
 if(c.path==='citadel'){
  const amount=s.zones.some(z=>distance(u,z)<=1)?Math.min(rank,profile(u).hp-u.hp):0;
  u.hp+=amount;return 'Holdfast: recovered '+amount+' HP';
 }
 if(c.path==='lance'){const amount=v?.guard||0;if(v)v.guard=0;return 'Shatter: stripped '+amount+' remaining guard';}
 if(c.path==='lookout'){if(v){v.markedBy=u.side;v.markPower=rank;}return v?'Spotlight: next allied strike +'+rank+' damage':'Spotlight: target eliminated';}
 return '';
}
function synergyValue(s,a,c){
 if(!c.path)return 0;
 const u=unit(s,a.unit),r=u.trait.rank,allies=living(s).filter(v=>v.side===u.side&&v.id!==u.id);
 if(c.path==='runner')return u.acted?0:.5*r;
 if(c.path==='banner')return .7*allies.filter(v=>distance(u,v)<=r+1&&!v.acted).length;
 if(c.path==='bastion')return .7*allies.filter(v=>distance(a,v)<=r&&v.guard<profile(v).guard).length;
 if(c.path==='citadel')return s.zones.some(z=>distance(u,z)<=1)?Math.min(r,profile(u).hp-u.hp):0;
 const v=unit(s,a.target),p=strikeOutcome(s,u,v);
 if(c.path==='lance')return p.remaining>0?.5*Math.max(0,v.guard-p.blocked):0;
 if(c.path==='lookout')return p.remaining>0?.6*r*allies.filter(x=>!x.acted&&distance(x,v)<=profile(x).range).length:0;
 return 0;
}
export function assertCards(s){
 assertArena(s);
 for(const d of s.cards){
 const sort=a=>[...a].sort().join(',');
 if(d.hand.length>HAND||sort([...d.hand,...d.draw,...d.discard])!==sort(d.original))throw Error('Card conservation invariant');
 }
 return true;
}
// Same fuzzy inference as previous lab, with a provisional scarcity penalty for cost and flexible cards.
export function cardPolicy(weights=DEFAULT){
 return (s,random=()=>0)=>{
 const actions=cardActions(s);if(!actions.length)return null;
 const d=s.cards[s.active],scores=actions.map(a=>({a,v:explain(s,a,weights).score+(a.kind==='pass'?0:synergyValue(s,a,CARDS[d.hand[a.card]]))-(a.kind==='pass'?0:.65*(CARDS[d.hand[a.card]].cost-1)+.12*(CARDS[d.hand[a.card]].kinds.length-1))}));
 const best=Math.max(...scores.map(x=>x.v)),ties=scores.filter(x=>Math.abs(x.v-best)<1e-9);
 return ties[Math.floor(random()*ties.length)].a;
 };
}
export function runCardBattle({policies=[cardPolicy(),cardPolicy()],...opts}={}){
 const s=createCardBattle(opts),r=rng(s.seed+17);let n=0;
 while(s.winner===null){if(!playCard(s,policies[s.active](s,r)))throw Error('Illegal card policy');assertCards(s);if(++n>ROUND_LIMIT*2*(BUDGET+1))throw Error('Action limit');}
 return s;
}
export const CAMPAIGN_LAYOUTS=Object.freeze(['original','channels','islands']);
export function createCampaign(seed=101){
 if(!Number.isSafeInteger(seed))throw RangeError('Integer seed required');
 return {seed,stage:0,phase:'battle',mutations:none(),deck:[...STARTER],history:[],reward:null,battle:createCardBattle({seed})};
}
export function rewardOffers(c){
 if(c.phase!=='reward')return [];
 const r=rng(c.seed+313*c.stage),possible=[];
 for(const id of Object.keys(MUTATIONS).filter(x=>x!=='none')){
 const targets=ROSTER.map((cls,i)=>c.mutations[i]==='none'&&mutationAllowed(cls,id)?i:-1).filter(i=>i>=0);
 if(targets.length&&c.mutations.filter(x=>x!=='none').length<MUTATION_BUDGET)possible.push({kind:'mutation',id,targets});
 }
 const mutation=shuffled(possible,c.seed+313*c.stage).slice(0,2);
 const cards=['swarm','heavy','specialist','formation','pressure','reserve'];
 const card=cards[Math.floor(r()*cards.length)];
 return [...mutation,{kind:'card',id:card}];
}
export function settle(c){
 if(c.phase!=='battle'||c.battle.winner===null)return false;
 c.history.push({stage:c.stage,score:[...c.battle.score],winner:c.battle.winner,mutations:[...c.mutations],deck:[...c.deck]});
 c.phase=c.battle.winner!==0?'lost':c.stage===CAMPAIGN_LAYOUTS.length-1?'won':'reward';
 return true;
}
export function chooseReward(c,choice){
 if(c.phase!=='reward'||!choice)return false;
 if(choice.kind==='skip'){c.reward={kind:'skip'};c.phase='ready';return true;}
 const offer=rewardOffers(c).find(x=>x.kind===choice.kind&&x.id===choice.id);if(!offer)return false;
 if(offer.kind==='mutation'){if(!offer.targets.includes(choice.slot))return false;c.mutations[choice.slot]=offer.id;}
 else c.deck.push(offer.id);
 c.reward={...choice};c.phase='ready';return true;
}
export function advance(c){
 if(c.phase!=='ready')return false;
 c.stage++;c.phase='battle';c.battle=createCardBattle({seed:c.seed+1009*c.stage,layout:CAMPAIGN_LAYOUTS[c.stage],decks:[c.deck,STARTER],mutations:[c.mutations,none()]});return true;
}
// Exact hypergeometric opening-hand availability, without replacement.
export function choose(n,k){if(!Number.isInteger(n)||!Number.isInteger(k)||n<0||k<0||k>n)return 0;let r=1;for(let i=1;i<=Math.min(k,n-k);i++)r=r*(n-i+1)/i;return r;}
export function availability(cards,kind,cls,hand=HAND){
 if(!Array.isArray(cards)||!cards.length||cards.some(x=>!Object.hasOwn(CARDS,x))||!Number.isInteger(hand)||hand<0)throw RangeError('Invalid probability input');
 const k=cards.filter(id=>CARDS[id].kinds.includes(kind)&&(!CARDS[id].cls||CARDS[id].cls===cls)).length,n=cards.length,h=Math.min(hand,n);
 return 1-choose(n-k,h)/choose(n,h);
}
