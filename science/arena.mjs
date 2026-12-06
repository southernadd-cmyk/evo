// SCI03: fictional two-player board-game engine. No real biological or clinical parameters.
// S01 composition, S02 shared budget, S04 spatial games, S08 bounded policies.
import {rng,MATRIX,LABELS} from './matrix.mjs';
import {traitRank,validTrait} from './traits.mjs';
export const WIDTH=9,HEIGHT=7,BUDGET=4,ROUND_LIMIT=12,GOAL=7;
export const CLASSES=Object.freeze({
 S:Object.freeze({name:'Swarm',hp:5,move:2,range:1,attack:2}),
 H:Object.freeze({name:'Heavy',hp:7,move:1,range:1,attack:2}),
 X:Object.freeze({name:'Specialist',hp:4,move:1,range:2,attack:2})
});
// Registered abstract board layouts; default preserves SCI03 exactly.
export const LAYOUTS=Object.freeze(['original','open','channels','islands']);
// Fictional specialisations, not biological mechanisms. Each has a real downside.
export const MUTATION_BUDGET=2;
export const MUTATIONS=Object.freeze(Object.fromEntries(Object.entries({
 none:{name:'Unmodified',cost:0,description:'Original class profile'},
 stride:{name:'Stride',cost:1,move:1,hp:-2,description:'+1 movement, -2 HP'},
 bastion:{name:'Bastion',cost:1,hp:2,attack:-1,description:'+2 HP, -1 base strike'},
 reach:{name:'Reach',cost:1,range:1,hp:-2,description:'+1 range, -2 HP'},
 surge:{name:'Surge',cost:1,attack:1,hp:-2,description:'+1 base strike, -2 HP'},
 anchor:{name:'Anchor',cost:1,guard:2,range:-1,description:'+2 guard, -1 range (minimum 1); specialist only'},
 relay:{name:'Relay',cost:1,zone:1,hp:-2,description:'Counts twice for zone control, -2 HP'}
}).map(([k,v])=>[k,Object.freeze(v)])));
export const mutationAllowed=(cls,m)=>Object.hasOwn(MUTATIONS,m)&&(m!=='anchor'||cls==='X');
export function profile(u){
 const b=CLASSES[u.cls],m=MUTATIONS[u.mutation||'none'];
 return {hp:b.hp+(m.hp||0),move:b.move+(m.move||0)+traitRank(u,'runner'),range:b.range+(m.range||0)+traitRank(u,'lookout'),attack:b.attack+(m.attack||0),guard:2+(m.guard||0)+traitRank(u,'citadel'),zone:1+(m.zone||0)+traitRank(u,'banner')};
}
export function validMutations(rosters,mutations){
 return Array.isArray(mutations)&&mutations.length===2&&mutations.every((r,i)=>Array.isArray(r)&&r.length===rosters[i].length&&r.every((m,j)=>mutationAllowed(rosters[i][j],m))&&r.reduce((a,m)=>a+MUTATIONS[m].cost,0)<=MUTATION_BUDGET);
}
// R01 rules are opt-in so archived experiments keep their original mechanics.
export const hasIdentity=s=>s.rules==='identity-v1';
export const moveLimit=(s,u)=>hasIdentity(s)&&u.cls==='S'?2:1;
export const movesUsed=u=>u.movesUsed??(u.moved?1:0);
export function strikeOutcome(s,u,v){
 const bonus=(u.momentum||0)+(u.rallied||0)+(v.markedBy===u.side?(v.markPower||0):0),raw=damage(u,v)+bonus,pierced=hasIdentity(s)&&u.cls==='X'?Math.min(raw,v.guard,1+traitRank(u,'lance')):0;
 const blocked=Math.min(Math.max(0,raw-pierced),Math.max(0,v.guard-pierced));
 const dealt=Math.min(v.hp,raw-blocked);
 return {raw,pierced,blocked,dealt,remaining:v.hp-dealt,...(bonus?{bonus}:{})};
}
export function guardRecipients(s,u){
 return hasIdentity(s)&&u.cls==='H'?living(s).filter(v=>v.side===u.side&&v.id!==u.id&&distance(u,v)<=1+traitRank(u,'bastion')&&v.guard<Math.min(2,profile(v).guard)):[];
}
export const ORDERS=Object.freeze({move:1,strike:1,guard:1,pass:0});
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
export const key=(x,y)=>x+','+y;
export const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const inside=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<WIDTH&&y<HEIGHT;
export const living=s=>s.units.filter(u=>u.hp>0);
export const at=(s,x,y)=>living(s).find(u=>u.x===x&&u.y===y);
const open=(s,x,y)=>inside(x,y)&&!s.rocks.includes(key(x,y))&&!at(s,x,y);
export const unit=(s,id)=>living(s).find(u=>u.id===id);
export const damage=(a,b)=>Math.max(1,profile(a).attack+MATRIX[LABELS.indexOf(a.cls)][LABELS.indexOf(b.cls)]/2);
export function createArena({seed=101,rosters=[['S','H','X'],['S','H','X']],first=0,layout='original',rules='classic',mutations=[['none','none','none'],['none','none','none']]}={}){
 if(!['classic','identity-v1'].includes(rules)||!LAYOUTS.includes(layout)||![0,1].includes(first)||!Number.isSafeInteger(seed)||!Array.isArray(rosters)||rosters.length!==2||rosters.some(r=>!Array.isArray(r)||r.length<1||r.length>3||r.some(c=>!Object.hasOwn(CLASSES,c))))throw new RangeError('Invalid arena configuration');
 if(!validMutations(rosters,mutations))throw new RangeError('Invalid mutation loadout');
 const random=rng(seed);
 const rows=[1,3,5],rockRow=random()<.5?2:4;
 const units=rosters.flatMap((roster,side)=>roster.map((cls,i)=>({id:side+'-'+i,side,cls,x:side?7:1,y:rows[i],mutation:mutations[side][i],hp:profile({cls,mutation:mutations[side][i]}).hp,guard:0,moved:false,acted:false})));
 const rocks=layout==='original'?[key(3,rockRow),key(5,HEIGHT-1-rockRow)]:layout==='open'?[]:layout==='channels'?['3,1','3,2','5,4','5,5']:['3,0','3,4','5,2','5,6'];
 return {seed,layout,...(rules==='identity-v1'?{rules}:{}),units,rocks,zones:[{x:4,y:1},{x:4,y:3},{x:4,y:5}],score:[0,0],round:1,first,active:first,turns:0,cp:BUDGET,winner:null,reason:null,log:[],stats:[0,1].map(()=>({moves:0,strikes:0,guards:0,spent:0,unused:0,turns:0}))};
}
export function reachable(s,u){
 const seen=new Map([[key(u.x,u.y),0]]),q=[{x:u.x,y:u.y,d:0}];
 for(let i=0;i<q.length;i++){const p=q[i];if(p.d>=profile(u).move)continue;for(const [dx,dy] of dirs){const x=p.x+dx,y=p.y+dy,k=key(x,y);if(!seen.has(k)&&open(s,x,y)){seen.set(k,p.d+1);q.push({x,y,d:p.d+1});}}}
 return q.slice(1).map(({x,y})=>({x,y}));
}
export function zoneControl(s,z){
 const counts=[0,0];for(const u of living(s))if(distance(u,z)<=1)counts[u.side]+=profile(u).zone;
 return counts[0]>counts[1]?0:counts[1]>counts[0]?1:null;
}
export function legalActions(s){
 if(s.winner!==null)return [];
 const out=[{kind:'pass'}];if(s.cp===0)return out;
 for(const u of living(s).filter(u=>u.side===s.active)){
  if(movesUsed(u)<moveLimit(s,u))for(const p of reachable(s,u))out.push({kind:'move',unit:u.id,...p});
  if(!u.acted){
   for(const v of living(s).filter(v=>v.side!==u.side&&distance(v,u)<=profile(u).range))out.push({kind:'strike',unit:u.id,target:v.id});
   out.push({kind:'guard',unit:u.id});
  }
 }
 return out;
}
function matches(a,b){return a.kind===b.kind&&a.unit===b.unit&&a.target===b.target&&a.x===b.x&&a.y===b.y;}
function finish(s,winner,reason){s.winner=winner;s.reason=reason;}
export function apply(s,a){
 if(!a||!legalActions(s).some(b=>matches(a,b)))return false;
 const side=s.active,stats=s.stats[side];
 if(a.kind==='pass'){
  for(const u of s.units){if(u.side===side){delete u.momentum;delete u.rallied;}if(u.markedBy===side){delete u.markedBy;delete u.markPower;}}
  stats.unused+=s.cp;stats.turns++;s.turns++;s.log.push({round:s.round,side,kind:'pass',unused:s.cp});
  if(s.turns%2===0){
   const awarded=[0,0];for(const z of s.zones){const owner=zoneControl(s,z);if(owner!==null)awarded[owner]++;}
   for(let i=0;i<2;i++)s.score[i]+=awarded[i];s.log.push({round:s.round,kind:'score',awarded,score:[...s.score]});
   if(Math.max(...s.score)>=GOAL||s.round===ROUND_LIMIT){finish(s,s.score[0]===s.score[1]?'draw':s.score[0]>s.score[1]?0:1,'territory');return true;}
   s.round++;
   // Keep the same first side each round; side-swapped trials control initiative.
   s.active=s.first;
  }else s.active=1-side;
  s.cp=BUDGET;
  for(const u of living(s).filter(u=>u.side===s.active)){u.guard=0;u.moved=false;u.acted=false;if(hasIdentity(s))u.movesUsed=0;}
  return true;
 }
 const u=unit(s,a.unit);s.cp--;stats.spent++;
 if(a.kind==='move'){u.x=a.x;u.y=a.y;if(hasIdentity(s))u.movesUsed=movesUsed(u)+1;u.moved=true;stats.moves++;s.log.push({round:s.round,side,...a,...(hasIdentity(s)&&u.cls==='S'&&u.movesUsed===2?{ability:'Double march'}:{})});}
 if(a.kind==='guard'){const recipients=guardRecipients(s,u);u.guard=profile(u).guard;for(const v of recipients)v.guard=Math.min(2,profile(v).guard);u.acted=true;stats.guards++;s.log.push({round:s.round,side,...a,...(hasIdentity(s)&&u.cls==='H'?{ability:'Shelter',shielded:recipients.map(v=>v.id)}:{})});}
 if(a.kind==='strike'){
  const v=unit(s,a.target),{raw,blocked,dealt,pierced,bonus}=strikeOutcome(s,u,v);
  delete u.momentum;delete u.rallied;if(v.markedBy===side){delete v.markedBy;delete v.markPower;}
  v.guard-=blocked;v.hp-=dealt;u.acted=true;stats.strikes++;
  s.log.push({round:s.round,side,...a,raw,blocked,dealt,...(bonus?{bonus}:{}),...(pierced?{ability:'Piercing strike',pierced}:{}),eliminated:v.hp===0});
  if(!living(s).some(x=>x.side===1-side))finish(s,side,'elimination');
 }
 return true;
}
export function assertArena(s){
 const alive=living(s);
 if(![0,1].includes(s.active)||!Number.isInteger(s.cp)||s.cp<0||s.cp>BUDGET)throw Error('Command invariant');
 if(new Set(s.units.map(u=>u.id)).size!==s.units.length||new Set(alive.map(u=>key(u.x,u.y))).size!==alive.length)throw Error('Occupancy invariant');
 for(const u of s.units)if(!validTrait(u.cls,u.trait)||!inside(u.x,u.y)||s.rocks.includes(key(u.x,u.y))||u.hp<0||u.hp>profile(u).hp||u.guard<0||u.guard>profile(u).guard||(hasIdentity(s)&&(!Number.isInteger(movesUsed(u))||movesUsed(u)<0||movesUsed(u)>moveLimit(s,u))))throw Error('Unit invariant');
 if(s.round<1||s.round>ROUND_LIMIT||s.score.some(v=>!Number.isInteger(v)||v<0))throw Error('Score invariant');
 return true;
}
// Baseline opponent, not an optimal policy. Scores are explicitly provisional.
export function baseline(s,random=()=>0){
 const actions=legalActions(s);if(!actions.length)return null;
 const scored=actions.map(a=>{
  if(a.kind==='pass')return {a,v:-1};
  const u=unit(s,a.unit),enemies=living(s).filter(v=>v.side!==u.side);
  if(a.kind==='strike'){const v=unit(s,a.target),d=strikeOutcome(s,u,v).dealt;return {a,v:2*d+(d===v.hp?4:0)};}
  if(a.kind==='guard')return {a,v:(enemies.some(v=>distance(v,u)<=profile(v).range)?1.5:-.5)+guardRecipients(s,u).length};
  const before=Math.min(...s.zones.map(z=>distance(u,z))),after=Math.min(...s.zones.map(z=>distance(a,z)));
  const contest=s.zones.some(z=>distance(a,z)<=1&&distance(u,z)>1&&zoneControl(s,z)!==u.side);
  return {a,v:2*(before-after)+(contest?2:0)-.1};
 });
 const max=Math.max(...scored.map(x=>x.v)),ties=scored.filter(x=>Math.abs(x.v-max)<1e-9);
 return ties[Math.floor(random()*ties.length)].a;
}
export function runArena({seed=101,rosters,first=0,layout='original',mutations,policies=[baseline,baseline]}={}){
 const s=createArena({seed,rosters,first,layout,mutations}),random=rng(seed);
 let actions=0;while(s.winner===null){const a=policies[s.active](s,random);if(!apply(s,a))throw Error('Policy chose illegal action');assertArena(s);if(++actions>ROUND_LIMIT*2*(BUDGET+1))throw Error('Action limit exceeded');}
 return s;
}
