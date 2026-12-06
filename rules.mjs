// R02: pure deterministic tactical rules. Rendering has no authority over outcomes.
export const W=9,H=7,MAX_HAND=5;
const C=(name,kind,cost,text,effect={})=>({name,kind,cost,text,...effect});
export const CARDS={
 bite:C('Engulf','attack',1,'Deal 3 damage to adjacent prey or predator.',{damage:3,range:1}),
 toxin:C('Toxin','attack',1,'Deal 2 damage within 2 tiles.',{damage:2,range:2}),
 brace:C('Contract','defend',1,'Block 3 incoming damage.',{block:3}),
 repel:C('Repel','defend',1,'Push an adjacent creature 1 tile.',{push:1,range:1}),
 drift:C('Drift','move',1,'Move to a free tile within 2 steps.',{range:2}),
 repair:C('Repair','defend',1,'Recover 2 health.',{heal:2}),
 harden:C('Harden','defend',2,'Block 6 incoming damage.',{block:6}),
 flagellum:C('Flagellum','mutation',1,'Grow a tail. Unlock Burst swim and Lash.',{unlocks:['swim','lash']}),
 photo:C('Photosynthesis','mutation',1,'Grow light-harvesting bodies. Unlock Bask.',{unlocks:['bask']}),
 spines:C('Spines','mutation',1,'Grow spines. Contact attacks take 2 damage.',{unlocks:['counter']}),
 wall:C('Cell wall','mutation',1,'Reduce each incoming attack and oxygen shock by 1.',{unlocks:['harden']}),
 adhesion:C('Adhesion','mutation',1,'Shelter blocks 2 damage rather than 1.',{unlocks:['anchor']}),
 colony:C('Cell colony','mutation',2,'Become a colony. +4 maximum health. Unlock Divide.',{unlocks:['divide'],requires:2}),
 swim:C('Burst swim','move',1,'Move up to 3 steps.',{range:3}),
 lash:C('Tail lash','attack',1,'Deal 3 damage within 2 tiles and push.',{damage:3,range:2,push:1}),
 bask:C('Bask','feed',1,'On sunlight: gain 2 biomass and 1 EVO, using its light.',{}),
 counter:C('Counter','defend',1,'Block 2; return 2 damage on contact.',{block:2,counter:2}),
 anchor:C('Anchor','defend',1,'In shelter: block 5 damage.',{block:5,shelter:true}),
 divide:C('Divide','defend',2,'Spend 1 biomass to recover 5 health.',{heal:5,biomass:1}),
 cilia:C('Cilia','mutation',1,'Grow a fringe of cilia. Unlock Glide: move and feed together.',{unlocks:['glide']}),
 venom:C('Venom vesicles','mutation',1,'Grow toxin sacs. Unlock Sting: poison prey or predators.',{unlocks:['sting']}),
 mimicry:C('Camouflage','mutation',1,'Grow a mottled surface. Unlock Vanish: evade a predator this turn.',{unlocks:['vanish']}),
 vacuole:C('Storage vacuole','mutation',1,'The first nutrient absorption each turn refunds 1 energy. Unlock Digest.',{unlocks:['digest']}),
 scavenger:C('Scavenger enzymes','mutation',1,'Carrion provides 1 extra biomass. Unlock Recycle.',{unlocks:['recycle']}),
 siphon:C('Feeding proboscis','mutation',1,'Unlock Siphon: take biomass from living prey without killing it.',{unlocks:['sip']}),
 bioelectric:C('Electrical organ','mutation',2,'After developing venom, unlock Pulse: stun a group of creatures.',{unlocks:['pulse'],prerequisite:'venom'}),
 cyst:C('Protective cyst','mutation',1,'Resist 1 oxygen damage. Unlock Encyst: powerful defence and healing.',{unlocks:['encyst']}),
 glide:C('Glide','move',1,'Move up to 2 steps and absorb a nutrient at your destination if present.',{range:2,harvest:true}),
 sting:C('Sting','attack',1,'Deal 1 damage within 2 tiles; poison for 2 damage over each of the next 2 turns.',{damage:1,range:2,poison:2}),
 vanish:C('Vanish','defend',1,'Cancel attacks and pursuit targeting you this turn.',{hide:true}),
 digest:C('Digest','feed',0,'Spend 1 biomass to recover 2 energy (max 3).',{biomass:1,restore:2}),
 recycle:C('Recycle','feed',1,'Consume one nearby carrion resource for 3 biomass and 1 EVO.',{carrion:true}),
 sip:C('Siphon','feed',1,'Gain 2 biomass and 1 EVO from adjacent living prey, once per prey.',{range:1,siphon:true,targeted:true}),
 pulse:C('Pulse','attack',2,'Deal 2 damage to a target within 2 tiles and its adjacent creatures; stun survivors.',{damage:2,range:2,area:true,stun:true}),
 encyst:C('Encyst','defend',1,'Block 4 incoming damage and recover 1 health.',{block:4,heal:1})
};
const MUTATIONS=['flagellum','photo','spines','wall','adhesion','colony','cilia','venom','mimicry','vacuole','scavenger','siphon','bioelectric','cyst'];
export const HABITATS={
 origin:{name:'First Life',goal:6,limit:12,food:[[1,2],[2,3],[3,2],[5,4],[7,4]],light:[[3,1],[4,1],[5,1]],shelter:[[4,4],[5,4],[6,4],[7,3]],rocks:[[0,0],[1,0],[2,0],[0,1],[0,5],[1,6],[2,6],[3,6],[4,0],[4,1],[4,2],[4,5],[4,6],[6,0],[7,0],[8,0],[8,1],[8,2],[8,4],[8,5],[8,6]],prey:[[3,3],[6,2]],pred:[[6,3]]},
 sun:{name:'Sunlit shallows',goal:6,limit:11,food:[[1,2],[2,4],[4,2],[6,4],[7,2]],light:[[2,1],[3,1],[4,1],[5,1],[6,1],[5,2],[6,2]],shelter:[[3,5],[5,5]],rocks:[[4,4],[6,3]],prey:[[3,3],[5,3],[7,5]],pred:[[7,1]]},
 reef:{name:'Sheltered reef',goal:6,limit:11,food:[[1,2],[2,3],[3,5],[4,5],[5,4],[6,5],[7,2]],light:[[2,1],[6,1]],shelter:[[2,4],[3,4],[5,3],[6,4]],rocks:[[4,2],[4,3],[5,2]],prey:[[3,2],[6,2],[7,4],[5,5]],pred:[[6,3],[7,3]]},
 trench:{name:'Carrion trench',goal:7,limit:12,food:[[1,2],[2,4],[5,1],[7,4]],light:[[2,1],[3,1]],shelter:[[3,4],[4,4],[5,4],[6,4]],rocks:[[4,2],[4,3],[6,2]],prey:[[3,2],[5,2],[7,2],[7,5]],pred:[[5,3],[7,3]],carrion:[[2,3],[5,5]]},
 oxygen:{name:'Oxygen front',goal:7,limit:12,food:[[1,2],[2,3],[3,5],[4,2],[5,4],[6,5],[7,2]],light:[[2,1],[3,1],[4,1],[5,1]],shelter:[[3,4],[5,5],[6,4]],rocks:[[4,3],[6,2]],prey:[[3,2],[5,2],[7,4]],pred:[[6,3],[7,1]],hazard:true}
};
export const key=(x,y)=>x+','+y;
export const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const at=(arr,x,y)=>arr.some(p=>p[0]===x&&p[1]===y);
export function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
function shuffle(a,r){for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const living=s=>s.actors.filter(a=>a.hp>0);
export const tile=(s,x,y)=>x===8&&y===3?'nest':at(s.habitat.rocks,x,y)?'rock':at(s.habitat.shelter,x,y)?'shelter':at(s.habitat.light,x,y)?'light':x===8&&y===3?'nest':'water';
export const entityAt=(s,x,y)=>living(s).find(a=>a.x===x&&a.y===y);
export const foodAt=(s,x,y)=>s.food.find(a=>a.x===x&&a.y===y&&a.amount>0);
function free(s,x,y,ignore){return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<W&&y>=0&&y<H&&tile(s,x,y)!=='rock'&&!(s.x===x&&s.y===y)&&!living(s).some(a=>a!==ignore&&a.x===x&&a.y===y);}
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
// BFS gives actual traversable distance, rather than teleporting through rock or organisms.
export function reachable(s,range){const seen=new Map([[key(s.x,s.y),0]]),q=[[s.x,s.y,0]];for(let i=0;i<q.length;i++){const [x,y,d]=q[i];if(d>=range)continue;for(const [dx,dy] of dirs){const nx=x+dx,ny=y+dy,k=key(nx,ny);if(!seen.has(k)&&free(s,nx,ny)){seen.set(k,d+1);q.push([nx,ny,d+1]);}}}seen.delete(key(s.x,s.y));return seen;}
const trait=(s,id)=>s.traits.includes(id);
function draw(s){if(s.hand.length>=MAX_HAND)return false;if(!s.deck.length)s.deck=shuffle(s.discard.splice(0),rng(s.seed+s.turn*83+s.stage*41));if(!s.deck.length)return false;s.hand.push(s.deck.shift());return true;}
function reward(s){if(s.draws<2&&draw(s))s.draws++;}
function gain(s,b,e){s.biomass+=b;s.evo+=e;}
function heal(s,n){s.hp=Math.min(s.maxHp,s.hp+n);}
function note(s,t){s.message=t;}
function target(s,id){return id==='self'&&s.hp>0?s:living(s).find(a=>a.id===id);}
function nearest(a,arr){return arr.slice().sort((u,v)=>distance(a,u)-distance(a,v)||u.id.localeCompare(v.id))[0];}
function step(s,a,t,away=false){const opts=dirs.map(([dx,dy])=>({x:a.x+dx,y:a.y+dy})).filter(p=>free(s,p.x,p.y,a));opts.sort((u,v)=>(away?-1:1)*(distance(u,t)-distance(v,t)));return opts[0]||{x:a.x,y:a.y};}
export function plan(s){const alive=living(s);for(const a of alive){if(a.kind==='predator'){if(s.habitat.id==='origin'&&s.x<4&&a.x>=5){a.intent={kind:'guard',target:null,damage:a.damage};continue;}const t=nearest(a,[s,...alive.filter(b=>b.kind==='prey')]);a.intent={kind:distance(a,t)===1?'attack':'hunt',target:t.id,damage:a.damage};}else{if(s.habitat.id==='origin'&&((a.id==='p0'&&s.tutorial.attacks===0)||(a.id==='p1'&&s.x<4))){a.intent={kind:'idle',target:null};continue;}const t=nearest(a,[s,...alive.filter(b=>b.kind==='predator')]);a.intent={kind:distance(a,t)<=2?'flee':'idle',target:t.id};}}}
function load(s,id){const h=HABITATS[id];s.habitat={...h,id};s.x=0;s.y=3;s.biomass=0;s.energy=3;s.turn=1;s.moved=false;s.block=0;s.counter=0;s.draws=0;s.hidden=false;s.refunded=false;s.events=[];s.tutorial={moves:0,feeds:0,attacks:0,defences:0,mutations:0};s.food=h.food.map(([x,y],i)=>({x,y,amount:2,id:'f'+i}));if(h.carrion)s.food.push(...h.carrion.map(([x,y],i)=>({x,y,amount:2,id:'old-c'+i,carrion:true})));s.light=h.light.map(([x,y])=>({x,y,amount:2}));s.actors=[...h.prey.map(([x,y],i)=>({id:'p'+i,kind:'prey',x,y,hp:3,maxHp:3,biomass:3})),...h.pred.map(([x,y],i)=>({id:'h'+i,kind:'predator',x,y,hp:id==='origin'?12:7,maxHp:id==='origin'?12:7,damage:4+i%2,biomass:4}))];s.phase='play';plan(s);note(s,'Gather '+h.goal+' biomass and reach the division zone.');}
export function createState(seed=84){const s={id:'self',seed,stage:0,hp:12,maxHp:12,evo:0,traits:[],hand:['bite','brace','drift','repair'],deck:['repel','bite','brace','drift','toxin','repair'],discard:[],history:[],offers:[],message:''};load(s,'origin');return s;}
export function eligibleMutations(s){const owned=new Set([...s.traits,...s.hand,...s.deck,...s.discard]);return MUTATIONS.filter(id=>!owned.has(id)&&(!CARDS[id].requires||s.traits.length>=CARDS[id].requires)&&(!CARDS[id].prerequisite||trait(s,CARDS[id].prerequisite)));}
export function mutationOffers(s){if(s.habitat.id==='origin'&&!s.traits.length)return ['flagellum','wall','photo'].filter(id=>eligibleMutations(s).includes(id));const pool=eligibleMutations(s);const r=rng(s.seed+17*s.stage+31*s.traits.length+7*s.history.length);const special=pool.filter(id=>CARDS[id].prerequisite||id==='colony');const picks=shuffle(pool.filter(id=>!special.includes(id)),r).slice(0,special.length?2:3);if(special.length)picks.push(shuffle(special,r)[0]);return picks;}
export function buyMutation(s,id){if(!['play','route'].includes(s.phase)||s.evo<3||!mutationOffers(s).includes(id))return false;s.evo-=3;if(s.hand.length>=MAX_HAND)s.deck.unshift(s.hand.pop());s.hand.push(id);note(s,CARDS[id].name+' acquired. Play it to evolve.');return true;}
export function move(s,x,y){if(s.phase!=='play'||(s.moved&&s.energy<1)||!reachable(s,1).has(key(x,y)))return false;if(s.moved)s.energy--;s.x=x;s.y=y;s.moved=true;s.tutorial.moves++;note(s,'Moved. Further moves cost 1 energy.');return true;}
function absorb(s,f,paid=true){f.amount--;if(paid)s.energy--;const b=f.carrion&&trait(s,'scavenger')?2:1;gain(s,b,1);s.tutorial.feeds++;let bonus='';if(paid&&trait(s,'vacuole')&&!s.refunded){s.refunded=true;s.energy=Math.min(3,s.energy+1);bonus=' · vacuole refunded 1 energy';}note(s,'Absorbed '+(f.carrion?'carrion':'nutrients')+': +'+b+' biomass, +1 EVO'+bonus+'.');}
export function feed(s,x,y){if(s.phase!=='play'||s.energy<1||distance(s,{x,y})>1)return false;const f=foodAt(s,x,y);if(!f)return false;absorb(s,f);return true;}
export function rest(s){if(s.phase!=='play'||s.energy<1||!draw(s))return false;s.energy--;note(s,'Rested and drew a card.');return true;}
function kill(s,a,player){a.hp=0;if(player){gain(s,a.biomass,2);note(s,'Consumed '+a.kind+': +'+a.biomass+' biomass, +2 EVO.');}else{s.food.push({x:a.x,y:a.y,amount:2,id:'c-'+a.id,carrion:true});}}
function push(s,a){const p=step(s,a,s,true);if(distance(p,s)<=distance(a,s))return false;a.x=p.x;a.y=p.y;return true;}
export function play(s,i,t={}){
 const id=s.hand[i],c=CARDS[id];if(s.phase!=='play'||!c||s.energy<c.cost)return false;
 let a,light,carrion;if(c.kind==='attack'||c.push&&c.kind==='defend'||c.targeted){a=target(s,t.id);if(!a||a===s||distance(s,a)>c.range)return false;}
 if(c.siphon&&(a.kind!=='prey'||a.siphoned))return false;
 if(c.carrion){carrion=s.food.find(f=>f.carrion&&f.amount>0&&distance(s,f)<=1);if(!carrion)return false;}
 if(c.kind==='move'&&!reachable(s,c.range).has(key(t.x,t.y)))return false;
 if(id==='bask'){light=s.light.find(l=>l.x===s.x&&l.y===s.y&&l.amount>0);if(!light)return false;}
 if(c.shelter&&tile(s,s.x,s.y)!=='shelter')return false;
 if(c.biomass&&s.biomass<c.biomass)return false;
 if(c.restore&&s.energy===3)return false;
 if(c.kind==='mutation'&&(trait(s,id)||c.requires&&s.traits.length<c.requires||c.prerequisite&&!trait(s,c.prerequisite)))return false;
 s.hand.splice(i,1);s.energy-=c.cost;s.events=[];
 if(c.kind==='mutation'){s.traits.push(id);s.tutorial.mutations++;if(id==='colony'){s.maxHp+=4;heal(s,4);}s.deck.unshift(...c.unlocks);if(['cilia','venom','mimicry','vacuole','scavenger','siphon','bioelectric','cyst'].includes(id))draw(s);note(s,c.name+' evolved. New ability '+CARDS[c.unlocks[0]].name+' unlocked.');return true;}
 s.discard.push(id);
 if(c.kind==='attack'){s.tutorial.attacks++;const victims=c.area?living(s).filter(v=>distance(v,a)<=1):[a];for(const v of victims){v.hp=Math.max(0,v.hp-c.damage);s.events.push({kind:'hit',from:'self',to:v.id,damage:c.damage});if(!v.hp)kill(s,v,true);else{if(c.poison)v.poison=Math.max(v.poison||0,c.poison);if(c.stun)v.stunned=true;if(c.push)push(s,v);}}if(a.hp)note(s,c.name+' hit '+victims.length+' creature'+(victims.length===1?'':'s')+(c.poison?' · poisoned':c.stun?' · stunned':'')+'.');reward(s);}
 if(c.kind==='defend'){s.tutorial.defences++;s.block+=c.block||0;s.counter+=c.counter||0;if(c.hide)s.hidden=true;if(c.heal)heal(s,c.heal);if(c.biomass)s.biomass-=c.biomass;if(c.push&&push(s,a)&&a.intent?.kind==='attack'&&a.intent.target==='self'&&distance(a,s)>1){reward(s);note(s,'Repelled an incoming attack. Drew a card.');}else note(s,c.hide?'Camouflaged until the next turn.':c.name+' prepared.');}
 if(c.kind==='move'){s.tutorial.moves++;s.x=t.x;s.y=t.y;note(s,c.name+' moved your organism.');if(c.harvest){const f=foodAt(s,s.x,s.y);if(f)absorb(s,f,false);}}
 if(c.kind==='feed'){s.tutorial.feeds++;if(light){light.amount--;gain(s,2,1);note(s,'Harvested light: +2 biomass, +1 EVO.');}else if(c.restore){s.biomass-=c.biomass;s.energy=Math.min(3,s.energy+c.restore);note(s,'Digested 1 biomass into energy.');}else if(carrion){carrion.amount--;gain(s,3,1);note(s,'Recycled carrion: +3 biomass, +1 EVO.');}else if(c.siphon){a.siphoned=true;gain(s,2,1);note(s,'Siphoned 2 biomass without killing prey.');}}
 return true;
}
export function canReproduce(s){return s.phase==='play'&&s.biomass>=s.habitat.goal&&(s.habitat.id!=='origin'||s.traits.length>0)&&tile(s,s.x,s.y)==='nest';}
export function reproduce(s){if(!canReproduce(s))return false;s.biomass-=s.habitat.goal;s.history.push({habitat:s.habitat.id,turn:s.turn,traits:[...s.traits]});s.stage++;s.evo+=2;s.generationReward=false;heal(s,3);s.phase=s.stage===3?'won':'route';note(s,s.phase==='won'?'Lineage established. Eon complete.':'Reproduced! Inherited all mutations and cards. Choose the next habitat.');return true;}
export function routes(s){return s.phase!=='route'?[]:s.stage===1?['sun','reef','trench']:['oxygen'];}
export function claimAdaptation(s,id){if(s.phase!=='route'||s.generationReward||!mutationOffers(s).includes(id))return false;s.generationReward=true;if(s.hand.length>=MAX_HAND)s.deck.unshift(s.hand.pop());s.hand.push(id);note(s,CARDS[id].name+' inherited as a mutation card. Play it next generation.');return true;}
export function chooseRoute(s,id){if(!routes(s).includes(id))return false;load(s,id);while(draw(s)){}return true;}
export function endTurn(s){if(s.phase!=='play')return false;s.events=[];let blocked=0,damage=0,evaded=false;for(const a of living(s)){if(a.poison>0){a.poison--;a.hp=Math.max(0,a.hp-2);s.events.push({kind:'hit',from:'self',to:a.id,damage:2});if(!a.hp)kill(s,a,true);}}for(const a of living(s).filter(a=>a.kind==='predator')){if(a.hp<=0||s.hp<=0||a.stunned)continue;if(a.intent?.kind==='guard')continue;const t=target(s,a.intent?.target);if(!t)continue;if(t===s&&s.hidden){if(a.intent.kind==='attack'&&distance(a,s)===1)evaded=true;continue;}if(a.intent.kind==='attack'){if(distance(a,t)!==1){s.events.push({kind:'miss',from:a.id,to:t.id});continue;}if(t===s){const armour=(trait(s,'wall')?1:0)+(tile(s,s.x,s.y)==='shelter'?(trait(s,'adhesion')?2:1):0);const raw=Math.max(0,a.damage-armour),b=Math.min(raw,s.block),d=raw-b;s.block-=b;blocked+=b;damage+=d;s.hp=Math.max(0,s.hp-d);s.events.push({kind:'hit',from:a.id,to:'self',damage:d,blocked:b});const ret=(trait(s,'spines')?2:0)+s.counter;if(ret&&s.hp>0){a.hp=Math.max(0,a.hp-ret);if(!a.hp)kill(s,a,true);}}else{t.hp=Math.max(0,t.hp-a.damage);s.events.push({kind:'hit',from:a.id,to:t.id,damage:a.damage});if(!t.hp){kill(s,t,false);a.hp=Math.min(a.maxHp,a.hp+1);}}}else{const p=step(s,a,t);a.x=p.x;a.y=p.y;}}
 if(blocked||evaded)reward(s);
 for(const a of living(s).filter(a=>a.kind==='prey')){const t=target(s,a.intent?.target);if(!a.stunned&&a.intent?.kind==='flee'&&t){const p=step(s,a,t,true);a.x=p.x;a.y=p.y;}}
 for(const a of living(s))a.stunned=false;
 let shock=0;if(s.habitat.hazard&&s.turn%3===0){shock=Math.max(0,2-(trait(s,'wall')?1:0)-(trait(s,'cyst')?1:0)-(tile(s,s.x,s.y)==='shelter'?1:0));s.hp=Math.max(0,s.hp-shock);}
 if(s.hp<=0||s.turn>=s.habitat.limit){s.phase='lost';note(s,s.hp<=0?'Extinct: fatal damage.':'Extinct: habitat collapsed before reproduction.');return true;}
 s.turn++;s.energy=3;if(s.hand.length<2)draw(s);s.moved=false;s.block=0;s.counter=0;s.draws=0;s.hidden=false;s.refunded=false;plan(s);note(s,[evaded?'Attack evaded':'',damage?'Took '+damage+' damage':'No damage',blocked?'blocked '+blocked:'',shock?'oxygen shock −'+shock+' HP':'','new turn'].filter(Boolean).join(' · '));return true;}

export function tutorialStep(s){
 if(s.habitat.id!=='origin')return null;
 const t=s.tutorial;
 if(!t.moves)return {n:1,title:'Move your cell',text:'Select the highlighted tile to your right. Your first step each turn is free; further steps cost 1 energy.',focus:'1,3'};
 if(t.feeds<3&&s.biomass<3)return {n:2,title:'Feed and grow',text:'Select a nutrient tile within one step to absorb it for 1 energy. Biomass grows your cell; EVO buys mutations. Select empty water to move.',focus:null};
 if(!t.attacks&&s.biomass<s.habitat.goal&&s.x<4)return {n:3,title:'Try an attack',text:'Move next to the teal prey. Select Engulf, then select the prey. A successful hit draws a card; consuming prey yields biomass.',focus:'3,3'};
 if(!s.traits.length)return {n:4,title:'Evolve',text:'Spend 3 EVO on Discover mutation. Choose an adaptation, then play its card to change your organism permanently.',focus:null};
 if(s.x<6&&!s.history.length)return {n:5,title:'Pass the predator',text:'Red predator: 12 health, 4 damage. It guards the passage. Read its intent, use Contract or Repel, or swim past. You need not kill it.',focus:null};
 return {n:6,title:'Reach the division zone',text:'Reach the glowing zone on the right with 6 biomass and an adaptation. Select Divide cell to reproduce. Your offspring inherit your deck and traits.',focus:'8,3'};
}
export function objective(s){return {biomass:s.biomass>=s.habitat.goal,adapted:s.habitat.id!=='origin'||s.traits.length>0,atZone:tile(s,s.x,s.y)==='nest',distance:distance(s,{x:8,y:3})};}
