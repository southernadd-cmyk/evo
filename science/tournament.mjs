// Fictional arena experiments. No biological or clinical data.
import {runArena,baseline,LAYOUTS,validMutations} from './arena.mjs';
import {DEFAULT,fuzzyPolicy} from './fuzzy.mjs';
import {defensive,randomPolicy} from './evolve.mjs';
import {CHAMPION} from './champion.mjs';
export const EVAL_SEEDS=Object.freeze([2003,2011,2017,2027]);
export const BUILDS=Object.freeze(Object.fromEntries(Object.entries({
 control:[['S','H','X'],['none','none','none']],
 mobile:[['S','H','X'],['stride','relay','none']],
 durable:[['S','H','X'],['bastion','none','anchor']],
 ranged:[['S','H','X'],['none','reach','reach']],
 power:[['S','H','X'],['surge','surge','none']],
 swarm:[['S','S','S'],['stride','relay','none']],
 heavy:[['H','H','H'],['relay','bastion','none']],
 specialist:[['X','X','X'],['reach','anchor','none']]
}).map(([k,[roster,mutations]])=>[k,Object.freeze({roster:Object.freeze(roster),mutations:Object.freeze(mutations)})])));
export const POLICIES=Object.freeze({
 baseline,default:fuzzyPolicy(DEFAULT),evolved:fuzzyPolicy(CHAMPION),defensive:fuzzyPolicy(defensive),
 territorial:fuzzyPolicy([1,1,.5,5,5,2,1,1,.5,.1]),aggressive:fuzzyPolicy([4,5,2,1,1,.5,.5,.5,4,.1]),random:randomPolicy
});
function acc(){return {games:0,wins:0,draws:0,losses:0,rounds:0,spent:0,unused:0,eliminationWins:0,territoryWins:0,firstGames:0,firstScore:0,secondScore:0};}
function record(a,s,side){
 const result=s.winner==='draw'?.5:s.winner===side?1:0;
 a.games++;a[result===1?'wins':result===0?'losses':'draws']++;a.rounds+=s.round;a.spent+=s.stats[side].spent;a.unused+=s.stats[side].unused;
 if(result===1)a[s.reason==='elimination'?'eliminationWins':'territoryWins']++;
 if(s.first===side){a.firstGames++;a.firstScore+=result;}else a.secondScore+=result;
}
function summary(a){return {...a,score:(a.wins+.5*a.draws)/a.games,meanRounds:a.rounds/a.games,firstRate:a.firstScore/a.firstGames,secondRate:a.secondScore/(a.games-a.firstGames)};}
export function paired({policyA,policyB,buildA,buildB,seeds=EVAL_SEEDS,layouts=LAYOUTS}){
 const a=BUILDS[buildA],b=BUILDS[buildB];
 if(!Object.hasOwn(POLICIES,policyA)||!Object.hasOwn(POLICIES,policyB)||!a||!b||!seeds.length||!layouts.length||!validMutations([a.roster,b.roster],[a.mutations,b.mutations]))throw RangeError('Invalid pairing');
 const all=acc(),byLayout={},bySeed={};
 for(const layout of layouts){const l=acc();for(const seed of seeds){const se=bySeed[seed]??=acc();
 for(const side of [0,1])for(const first of [0,1]){
 const policies=side?[POLICIES[policyB],POLICIES[policyA]]:[POLICIES[policyA],POLICIES[policyB]];
 const builds=side?[b,a]:[a,b];
 const s=runArena({seed,layout,first,policies,rosters:builds.map(x=>x.roster),mutations:builds.map(x=>x.mutations)});
 for(const x of [all,l,se])record(x,s,side);
 }}byLayout[layout]=summary(l);}
 return {policyA,policyB,buildA,buildB,...summary(all),byLayout,bySeed:Object.fromEntries(Object.entries(bySeed).map(([k,v])=>[k,summary(v)]))};
}
export function tournament({seeds=EVAL_SEEDS,layouts=LAYOUTS}={}){
 const p=Object.keys(POLICIES),b=Object.keys(BUILDS),policy=[],build=[],generalisation=[];
 // Mutated mixed roster in the policy comparison; unmodified control retained in build comparison.
 for(let i=0;i<p.length;i++)for(let j=i;j<p.length;j++)policy.push(paired({policyA:p[i],policyB:p[j],buildA:'mobile',buildB:'mobile',seeds,layouts}));
 for(let i=0;i<b.length;i++)for(let j=i;j<b.length;j++)build.push(paired({policyA:'evolved',policyB:'evolved',buildA:b[i],buildB:b[j],seeds,layouts}));
 for(const name of b)generalisation.push(paired({policyA:'evolved',policyB:'default',buildA:name,buildB:name,seeds,layouts}));
 return {seeds:[...seeds],layouts:[...layouts],games:[...policy,...build,...generalisation].reduce((n,x)=>n+x.games,0),policy,build,generalisation};
}
export function matrix(rows,labels,aKey,bKey){
 return labels.map(a=>labels.map(b=>{
 const direct=rows.find(x=>x[aKey]===a&&x[bKey]===b);
 if(direct)return direct.score;
 const reverse=rows.find(x=>x[aKey]===b&&x[bKey]===a);
 if(!reverse)throw Error('Missing matchup');
 return 1-reverse.score;
 }));
}
