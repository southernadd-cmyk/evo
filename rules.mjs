// All mechanics are deterministic and independent of rendering.
const card=(name,kind,cost,desc,effect={})=>({name,kind,cost,desc,...effect});
export const CARDS={
 flagellum:card('Flagellum','evolve',1,'Grow a tail. +2 movement.'),
 wall:card('Cell wall','evolve',1,'Reinforce membrane. Resist 2 damage.'),
 photo:card('Photosynthesis','evolve',1,'Gain 1 energy each generation.'),
 cilia:card('Cilia','evolve',1,'Grow tiny hairs. +1 movement.'),
 capsule:card('Slime capsule','evolve',1,'Coat your cell. Resist 1 damage.'),
 spines:card('Surface spines','evolve',2,'Grow spines. Contact attackers take 2 damage.'),
 vacuole:card('Digestive vacuole','evolve',1,'Recover 3 extra health from feeding.'),
 receptors:card('Chemoreceptors','evolve',1,'Grow receptors. +1 ranged attack reach.'),
 engulf:card('Engulf','attack',1,'3 damage. Range 3.6.',{damage:3,range:3.6}),
 toxin:card('Toxin','attack',1,'2 damage. Range 6.',{damage:2,range:6}),
 puncture:card('Puncture','attack',1,'4 damage. Range 2.5.',{damage:4,range:2.5}),
 acid:card('Acid secretion','attack',2,'6 damage. Range 4.',{damage:6,range:4}),
 lysis:card('Membrane lysis','attack',1,'2 damage; 5 against weakened prey.',{damage:2,range:4,weakBonus:3}),
 lash:card('Flagellar lash','attack',1,'3 damage and push target back.',{damage:3,range:3.5,push:2,requires:'flagellum'}),
 venom:card('Persistent toxin','attack',2,'3 damage plus 2 poison next turn.',{damage:3,range:6,poison:2}),
 burst:card('Osmotic burst','attack',2,'5 damage. Range 3; heals 2 on hit.',{damage:5,range:3,heal:2}),
 brace:card('Contract','defend',1,'Block 4 damage this generation.',{block:4}),
 harden:card('Harden membrane','defend',2,'Block 8 damage.',{block:8}),
 mucus:card('Mucus release','defend',1,'Block 3 and push attackers away.',{block:3,repel:1.8}),
 evade:card('Evasive drift','defend',1,'Avoid the next incoming hit.',{evade:true}),
 counter:card('Counter secretion','defend',1,'Block 3; return 2 damage on contact.',{block:3,counter:2}),
 repair:card('Membrane repair','defend',1,'Recover 4 health; no reward draw.',{heal:4}),
 split:card('Rapid division','defend',2,'Recover 7 health; no reward draw.',{heal:7}),
 buffer:card('Osmotic buffer','defend',1,'Block 2; recover 2 health.',{block:2,heal:2})
};
export const EON={name:'Primordial',duration:12,hazard:'Oxygen shock',hazardDamage:5};
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
const organism=(id,kind,x,z,hp,damage=0)=>({id,kind,x,z,hp,maxHp:hp,damage,poison:0});
const clamp=n=>Math.max(-14,Math.min(14,n));
export const maxEnergy=s=>3+(s.traits.includes('photo')?1:0);
export const attackRange=(s,c)=>c.range+(c.range>=4&&s.traits.includes('receptors')?1:0);
export const hasRequirement=(s,c)=>!c.requires||s.traits.includes(c.requires);
const alive=s=>s.life.filter(o=>o.hp>0&&o.kind!=='food');
const resolveTarget=(s,id)=>id==='self'?s:s.life.find(o=>o.id===id&&o.hp>0);
function nearest(a,targets){return targets.filter(t=>t!==a).sort((u,v)=>distance(a,u)-distance(a,v)||u.id.localeCompare(v.id))[0];}
export function planIntents(s){
 const organisms=alive(s),prey=organisms.filter(o=>o.kind==='prey');
 for(const o of organisms.filter(o=>o.kind==='enemy')){
 const target=nearest(o,[...prey,...(s.hp>0?[s]:[])]);
 o.intent=target?{target:target.id,kind:distance(o,target)<=3.2?'attack':'pursue',damage:o.damage}:null;
 }
}
export function createState(seed=84){const r=rng(seed);
 const life=[organism('p0','prey',2.4,1,4),organism('p1','prey',7,-4,5),organism('h0','enemy',6,-3,13,6),organism('h1','enemy',-2.9,.4,12,5)];
 for(let i=2;i<13;i++){const a=r()*Math.PI*2,rad=5+r()*9;life.push(organism('p'+i,'prey',Math.cos(a)*rad,Math.sin(a)*rad,4+Math.floor(r()*3)));}
 const a=r()*6.28;life.push(organism('h2','enemy',Math.cos(a)*12,Math.sin(a)*12,16,7));
 const hand=['flagellum','engulf','brace','wall','toxin'];
 const deck=['photo','puncture','evade','cilia','acid','repair','capsule','lysis','mucus','spines','harden','venom','vacuole','burst','counter','receptors','lash','buffer','split','engulf','brace'];
 const s={id:'self',seed,turn:1,completed:0,phase:'playing',hp:30,maxHp:30,energy:3,evo:0,shield:0,evade:false,counter:0,repel:0,x:0,z:0,moved:false,traits:[],hand,deck,discard:[],life,draws:0,events:[],message:'Predators are hunting. Choose a card or move away.'};planIntents(s);return s;
}
function draw(s){if(s.hand.length>=5)return false;if(!s.deck.length){s.deck=s.discard.splice(0).reverse();}if(!s.deck.length)return false;s.hand.push(s.deck.shift());return true;}
function reward(s){if(s.draws<2&&draw(s))s.draws++;}
function heal(s,n){if(s.hp<=0)return 0;const old=s.hp;s.hp=Math.min(s.maxHp,s.hp+n);return s.hp-old;}
function pushAway(a,b,amount){const d=distance(a,b);if(d>.001){b.x=clamp(b.x+(b.x-a.x)/d*amount);b.z=clamp(b.z+(b.z-a.z)/d*amount);}}
function approach(a,b,amount){const d=distance(a,b);if(d>.001){const k=Math.min(1,amount/d);a.x=clamp(a.x+(b.x-a.x)*k);a.z=clamp(a.z+(b.z-a.z)*k);}}
function record(s,e){s.events.push(e);}
export function move(s,x,z){if(s.phase!=='playing'||s.hp<=0||s.moved||!Number.isFinite(x)||!Number.isFinite(z))return false;const reach=3.4+(s.traits.includes('flagellum')?2:0)+(s.traits.includes('cilia')?1:0);if(Math.hypot(x-s.x,z-s.z)<.1)return false;approach(s,{x,z},reach);s.moved=true;s.message='Moved. Incoming attacks can miss if you leave their reach.';s.events=[];return true;}
function killReward(s,t){const points=t.kind==='enemy'?8:3;s.evo+=points;heal(s,4+(s.traits.includes('vacuole')?3:0));return points;}
export function play(s,index,targetId){const key=s.hand[index],c=CARDS[key];if(!c||s.phase!=='playing'||s.hp<=0||s.energy<c.cost)return false;if(!hasRequirement(s,c)){s.message='Requires '+CARDS[c.requires].name+'.';return false;}let target;if(c.kind==='attack'){target=s.life.find(x=>x.id===targetId&&x.hp>0&&x.kind!=='food');if(!target||distance(s,target)>attackRange(s,c)){s.message='Select a living target within '+attackRange(s,c)+' body lengths.';return false;}}if(c.kind==='evolve'&&s.traits.includes(key))return false;s.events=[];s.energy-=c.cost;s.hand.splice(index,1);
 if(c.kind==='evolve'){s.traits.push(key);s.message=c.name+' acquired permanently.';return true;}
 s.discard.push(key);
 if(c.kind==='defend'){s.shield+=c.block||0;s.evade=s.evade||!!c.evade;s.counter+=c.counter||0;s.repel=Math.max(s.repel,c.repel||0);const recovered=heal(s,c.heal||0);s.message=c.name+(recovered?' · recovered '+recovered+' health':' · defence ready');return true;}
 const damage=Math.min(target.hp,c.damage+(c.weakBonus&&target.hp<=target.maxHp/2?c.weakBonus:0));target.hp-=damage;target.poison=Math.max(target.poison,c.poison||0);target.poisonOwner=c.poison?'self':target.poisonOwner;if(c.push&&target.hp>0)pushAway(s,target,c.push);if(c.heal)heal(s,c.heal);
 record(s,{kind:'hit',from:'self',to:target.id,damage,killed:!target.hp,card:key});
 if(!target.hp){const points=killReward(s,target);s.message=c.name+' · '+damage+' damage · consumed prey · +'+points+' EVO';}else s.message=c.name+' · '+damage+' damage · '+target.hp+' health left';reward(s);return true;
}
export function feed(s,id){const t=s.life.find(o=>o.id===id&&o.kind==='food'&&o.hp>0);if(s.phase!=='playing'||!t||distance(s,t)>2||s.hp<=0)return false;t.hp=0;const n=heal(s,4+(s.traits.includes('vacuole')?3:0));s.message='Absorbed nutrients · +'+n+' health';s.events=[];return true;}
export function rest(s){if(s.phase!=='playing'||s.hp<=0||s.energy<1||s.hand.length>=5||(!s.deck.length&&!s.discard.length))return false;s.energy--;draw(s);s.events=[];s.message='Recovered one card.';return true;}
export function advance(s){if(s.phase!=='playing'||s.hp<=0)return false;s.events=[];let defended=false;
 // Poison resolves first; the player receives credit only for their own lethal toxin.
 for(const o of alive(s)){if(o.poison>0){const damage=Math.min(o.hp,o.poison);o.hp-=damage;o.poison=0;record(s,{kind:'poison',from:o.poisonOwner,to:o.id,damage,killed:!o.hp});if(!o.hp&&o.poisonOwner==='self')killReward(s,o);}}
 // Predators resolve the visible intent they committed to before the player acted.
 for(const o of alive(s).filter(o=>o.kind==='enemy')){if(o.hp<=0)continue;const intent=o.intent,t=intent&&resolveTarget(s,intent.target);if(!t||t.hp<=0)continue;
 if(intent.kind==='attack'){
  if(distance(o,t)>3.2){record(s,{kind:'miss',from:o.id,to:t.id,damage:0});continue;}
  if(t===s){const raw=o.damage,armour=(s.traits.includes('wall')?2:0)+(s.traits.includes('capsule')?1:0);let blocked=Math.min(raw,armour),remaining=raw-blocked;const dodge=s.evade&&remaining>0;if(dodge){blocked+=remaining;remaining=0;s.evade=false;defended=true;}const shield=Math.min(s.shield,remaining);s.shield-=shield;remaining-=shield;blocked+=shield;if(shield>0)defended=true;const damage=Math.min(s.hp,remaining);s.hp-=damage;record(s,{kind:'hit',from:o.id,to:'self',damage,blocked,killed:!s.hp});const retaliation=(s.traits.includes('spines')?2:0)+s.counter;if(retaliation&&!dodge){const dealt=Math.min(o.hp,retaliation);o.hp-=dealt;record(s,{kind:'hit',from:'self',to:o.id,damage:dealt,killed:!o.hp});if(!o.hp)killReward(s,o);}if(s.repel&&o.hp>0)pushAway(s,o,s.repel);
  }else{const damage=Math.min(t.hp,o.damage);t.hp-=damage;record(s,{kind:'hit',from:o.id,to:t.id,damage,killed:!t.hp});if(!t.hp)o.hp=Math.min(o.maxHp,o.hp+2);}
 }else if(distance(o,t)<=14)approach(o,t,2.1);
 }
 // Prey flee the nearest threat, otherwise approach nutrients.
 for(const o of alive(s).filter(o=>o.kind==='prey')){const threat=nearest(o,[...alive(s).filter(p=>p.kind==='enemy'),...(s.hp>0?[s]:[])]);if(threat&&distance(o,threat)<5)pushAway(threat,o,1.5);else{const food=nearest(o,s.life.filter(p=>p.kind==='food'&&p.hp>0));if(food){approach(o,food,.8);if(distance(o,food)<.9){food.hp=0;o.hp=Math.min(o.maxHp,o.hp+1);}}}}
 if(defended)reward(s);
 const loss=s.events.filter(e=>e.to==='self').reduce((sum,e)=>sum+e.damage,0),blocked=s.events.filter(e=>e.to==='self').reduce((sum,e)=>sum+(e.blocked||0),0),npcKills=s.events.filter(e=>e.killed&&e.from!=='self'&&e.to!=='self').length;
 s.hp=Math.max(0,s.hp-1);s.completed++;if(s.completed===EON.duration&&s.hp>0){const damage=Math.min(s.hp,Math.max(0,EON.hazardDamage-(s.traits.includes('wall')?2:0)-(s.traits.includes('capsule')?1:0)));s.hp-=damage;record(s,{kind:'hazard',from:'environment',to:'self',damage,killed:!s.hp});}if(s.hp<=0)s.phase='extinct';else if(s.completed>=EON.duration)s.phase='complete';s.shield=0;s.evade=false;s.counter=0;s.repel=0;s.turn=Math.min(EON.duration,s.turn+1);s.energy=maxEnergy(s);s.moved=false;s.draws=0;planIntents(s);
 s.message=s.hp===0?'Your lineage has become extinct.':s.phase==='complete'?'Oxygen shock survived. Primordial eon complete.':[loss?'Predators hit you for '+loss:blocked?'Blocked '+blocked+' damage':'No incoming damage',npcKills?npcKills+' prey consumed by predators':'','Metabolism −1 HP'].filter(Boolean).join(' · ');return true;
}
