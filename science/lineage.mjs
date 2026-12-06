// SCI06: fictional board-game collection. No actual organism, infection or growth model.
import {createCardBattle,STARTER,ROSTER,CARDS,playCard} from './deck.mjs';
import {MUTATIONS,MUTATION_BUDGET,mutationAllowed,validMutations,LAYOUTS,living,profile,distance} from './arena.mjs';
import {validTrait,traitOptions,traitLabel} from './traits.mjs';
import {rng} from './matrix.mjs';
export const CAPACITY=5,DEPLOY_LIMIT=3,STAGES=3;
export const STYLES=Object.freeze({S:'division',H:'budding',X:'copy'});
const none=['none','none','none'];
const active=c=>c.population.filter(p=>p.alive);
export const findPiece=(c,id)=>active(c).find(p=>p.id===id);
const countMutations=p=>p.filter(x=>x.mutation!=='none').length;
export function validDeployment(c,ids){
 if(!Array.isArray(ids)||!ids.length||ids.length>DEPLOY_LIMIT||new Set(ids).size!==ids.length)return false;
 const p=ids.map(id=>findPiece(c,id));
 return p.every(Boolean)&&countMutations(p)<=MUTATION_BUDGET;
}
function startBattle(c,ids,layout){
 const p=ids.map(id=>findPiece(c,id));
 c.deployed=[...ids];c.layout=layout;
 c.battle=createCardBattle({seed:c.seed+1009*c.stage,layout,rules:'identity-v1',decks:[c.deck,STARTER],rosters:[p.map(x=>x.cls),ROSTER],mutations:[p.map(x=>x.mutation),none]});
 for(let i=0;i<p.length;i++)if(p[i].trait)c.battle.units.find(u=>u.id==='0-'+i).trait={...p[i].trait};
 c.evolvedRound=1;c.phase='battle';
}
export function createLineage(seed=101){
 if(!Number.isSafeInteger(seed))throw new RangeError('Integer seed required');
 const population=ROSTER.map((cls,i)=>({id:'L'+i,cls,style:STYLES[cls],parent:null,founder:'L'+i,generation:0,mutation:'none',alive:true}));
 const c={seed,stage:0,phase:'setup',population,nextId:3,deck:[...STARTER],history:[],reward:null,evolutionHistory:[]};
 startBattle(c,population.map(x=>x.id),'original');return c;
}
export function finishBattle(c){
 if(c.phase!=='battle'||c.battle.winner===null)return false;
 const losses=[];
 for(let i=0;i<c.deployed.length;i++){
 const u=c.battle.units.find(x=>x.id==='0-'+i),p=findPiece(c,c.deployed[i]);
 if(!u||!p)throw Error('Deployment mismatch');
 if(u.hp===0){p.alive=false;losses.push(p.id);}
 }
 c.history.push({stage:c.stage,layout:c.layout,score:[...c.battle.score],winner:c.battle.winner,deployed:[...c.deployed],losses});
 c.phase=c.battle.winner!==0||!active(c).length?'lost':c.stage===STAGES-1?'won':'reward';return true;
}
export function lineageOffers(c){
 if(c.phase!=='reward')return [];
 const p=active(c),r=rng(c.seed+313*c.stage);
 const mutations=Object.keys(MUTATIONS).filter(m=>m!=='none'&&p.some(x=>x.mutation==='none'&&mutationAllowed(x.cls,m)));
 for(let i=mutations.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[mutations[i],mutations[j]]=[mutations[j],mutations[i]];}
 const cards=['formation','pressure','swarm','heavy','specialist','reserve'];
 const out=mutations.slice(0,2).map(id=>({kind:'mutation',id,targets:p.filter(x=>x.mutation==='none'&&mutationAllowed(x.cls,id)).map(x=>x.id)}));
 out.push({kind:'card',id:cards[Math.floor(r()*cards.length)]});
 if(p.length<CAPACITY)out.push({kind:'offspring',id:'offspring',targets:p.map(x=>x.id)});
 return out;
}
export function lineageReward(c,choice){
 if(c.phase!=='reward'||!choice)return false;
 if(choice.kind!=='skip'){
 const o=lineageOffers(c).find(o=>o.kind===choice.kind&&o.id===choice.id);
 if(!o||o.targets&&!o.targets.includes(choice.target))return false;
 if(o.kind==='mutation')findPiece(c,choice.target).mutation=o.id;
 if(o.kind==='card')c.deck.push(o.id);
 if(o.kind==='offspring'){
 const parent=findPiece(c,choice.target);
 c.population.push({...parent,...(parent.trait?{trait:{...parent.trait}}:{}),id:'L'+c.nextId++,parent:parent.id,generation:parent.generation+1});
 }
 }
 c.reward={...choice};c.phase='ready';return true;
}
export function nextLineage(c,ids,layout){
 if(c.phase!=='ready'||!LAYOUTS.includes(layout)||!validDeployment(c,ids))return false;
 c.stage++;startBattle(c,ids,layout);return true;
}
export function assertLineage(c){
 const ids=new Set(c.population.map(p=>p.id));if(ids.size!==c.population.length||active(c).length>CAPACITY)throw Error('Population invariant');
 for(const p of c.population){
 if(!validTrait(p.cls,p.trait)||!mutationAllowed(p.cls,p.mutation)||!ids.has(p.founder))throw Error('Trait invariant');
 if(p.parent){const q=c.population.find(x=>x.id===p.parent);if(!q||p.cls!==q.cls||p.founder!==q.founder||p.generation!==q.generation+1)throw Error('Ancestry invariant');}
 }
 if(c.deck.some(x=>!Object.hasOwn(CARDS,x)))throw Error('Deck invariant');
 if(['battle','evolve'].includes(c.phase)&&!validDeployment(c,c.deployed))throw Error('Deployment invariant');
 return true;
}

export function beginEvolution(c){
 const s=c.battle;
 if(c.phase!=='battle'||s.winner!==null||s.active!==0||s.round<=c.evolvedRound)return false;
 c.phase='evolve';return true;
}
export function evolutionOffers(c,side=0){
 if(c.phase!=='evolve'||![0,1].includes(side))return [];
 const out=[];
 for(const u of living(c.battle).filter(u=>u.side===side)){
  for(const o of traitOptions(u))out.push({kind:'trait',unit:u.id,...o});
  if(u.hp<profile(u).hp)out.push({kind:'recover',unit:u.id,name:'Recover',description:'Restore up to 2 HP without changing your chosen path.'});
 }
 out.push({kind:'skip',name:'Keep current form',description:'Continue without changing an organism.'});
 return out;
}
const same=(a,b)=>a.kind===b.kind&&a.unit===b.unit&&a.path===b.path&&a.rank===b.rank;
function applyEvolution(c,side,choice){
 const s=c.battle,u=living(s).find(u=>u.id===choice.unit&&u.side===side);
 let text='Kept current forms';
 if(choice.kind==='trait'){
  u.trait={path:choice.path,rank:choice.rank};
  if(side===0){const p=findPiece(c,c.deployed[Number(u.id.split('-')[1])]);if(!p)throw Error('Missing deployed lineage');p.trait={...u.trait};}
  text=traitLabel(u)+' — '+choice.description;
 }else if(choice.kind==='recover'){
  const amount=Math.min(2,profile(u).hp-u.hp);u.hp+=amount;text='Recovered '+amount+' HP';
 }
 const entry={round:s.round,side,kind:'evolution',unit:choice.unit,choice:{...choice},text};
 s.log.push(entry);c.evolutionHistory.push({stage:c.stage,...entry});
}
export function opponentEvolution(c){
 const s=c.battle,options=evolutionOffers(c,1);
 const score=o=>{
  if(o.kind==='skip')return -1;
  const u=living(s).find(v=>v.id===o.unit),missing=profile(u).hp-u.hp;
  if(o.kind==='recover')return missing>=2&&u.hp<=2?8:missing*.6;
  const nearest=Math.min(...s.zones.map(z=>distance(u,z)));
  return 3+o.rank*.25+(o.path==='banner'&&nearest<=2?2:o.path==='runner'&&nearest>2?2:o.path==='lance'&&living(s).some(v=>v.side===0&&v.guard>0)?1:0);
 };
 return options.reduce((best,o)=>!best||score(o)>score(best)?o:best,null);
}
export function chooseEvolution(c,choice){
 if(c.phase!=='evolve'||!choice)return false;
 const option=evolutionOffers(c).find(o=>same(o,choice));if(!option)return false;
 const opponent=opponentEvolution(c);
 applyEvolution(c,0,option);applyEvolution(c,1,opponent);
 c.evolvedRound=c.battle.round;c.phase='battle';return true;
}
export function endLineageTurn(c,policy,random){
 const s=c.battle;if(c.phase!=='battle'||s.active!==0||s.winner!==null)return false;
 if(!playCard(s,{kind:'pass'}))return false;
 let count=0;while(s.winner===null&&s.active===1){
  if(!playCard(s,policy(s,random)))throw Error('Illegal AI order');
  if(++count>5)throw Error('Enemy turn action limit');
 }
 if(!finishBattle(c))beginEvolution(c);
 return true;
}
