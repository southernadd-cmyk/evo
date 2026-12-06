// Offline genetic search in the abstract SCI03 board game. Fixed legal action engine.
import {runArena,baseline,legalActions} from './arena.mjs';
import {rng,SEEDS} from './matrix.mjs';
import {DEFAULT,fuzzyPolicy,validateWeights} from './fuzzy.mjs';
export const randomPolicy=(s,r)=>{const a=legalActions(s);return a[Math.floor(r()*a.length)]};
export const defensive=Object.freeze([1,2,1,1,2,4,4,4,.2,.3]);
export const TRAIN=Object.freeze({population:8,generations:3,mutationRate:.25,seed:2027});
export function evaluate(weights,{seeds=SEEDS.tuning,opponents=[baseline,fuzzyPolicy(defensive)],rosters=[['S','H','X'],['S','H','X']]}={}){
 const policy=fuzzyPolicy(weights);let wins=0,draws=0,losses=0,rounds=0;const results=[];
 for(const seed of seeds)for(let j=0;j<opponents.length;j++)for(const side of [0,1])for(const first of [0,1]){
  const policies=side?[opponents[j],policy]:[policy,opponents[j]];
  const s=runArena({seed,first,rosters:side?[rosters[1],rosters[0]]:rosters,policies});
  const result=s.winner==='draw'?.5:s.winner===side?1:0;
  if(result===1)wins++;else if(result===.5)draws++;else losses++;
  rounds+=s.round;results.push({seed,opponent:j,side,first,result});
 }
 const n=wins+draws+losses;if(!n)throw RangeError('No evaluation games');
 return {games:n,wins,draws,losses,fitness:(wins+.5*draws)/n,meanRounds:rounds/n,results};
}
export function breed(a,b,random,rate=TRAIN.mutationRate){
 validateWeights(a);validateWeights(b);
 return a.map((x,i)=>{const inherited=random()<.5?x:b[i];const change=random()<rate?(random()*2-1)*1.5:0;return Math.round(Math.max(0,Math.min(6,inherited+change))*1000)/1000;});
}
export function train({population=TRAIN.population,generations=TRAIN.generations,seed=TRAIN.seed,seeds=SEEDS.tuning}={}){
 if(!Number.isInteger(population)||population<4||population>64||!Number.isInteger(generations)||generations<1||generations>100||!seeds.length||seeds.some(s=>!SEEDS.tuning.includes(s)))throw RangeError('Invalid training configuration');
 const random=rng(seed),archive=[],history=[];
 let pop=[Array.from(DEFAULT),Array.from(defensive),...Array.from({length:population-2},()=>DEFAULT.map(()=>Math.round(random()*6000)/1000))];
 for(let gen=0;gen<generations;gen++){
  const opponents=[baseline,fuzzyPolicy(defensive),...archive.slice(-2).map(w=>fuzzyPolicy(w))];
  const ranked=pop.map(weights=>({weights,...evaluate(weights,{seeds,opponents})})).sort((a,b)=>b.fitness-a.fitness);
  const best=ranked[0];history.push({generation:gen+1,fitness:best.fitness,games:ranked.reduce((n,r)=>n+r.games,0),weights:best.weights,opponents:opponents.length});
  archive.push([...best.weights]);
  const elites=ranked.slice(0,2).map(r=>[...r.weights]);
  const select=()=>{const a=ranked[Math.floor(random()*ranked.length)],b=ranked[Math.floor(random()*ranked.length)];return a.fitness>=b.fitness?a.weights:b.weights;};
  pop=[...elites];while(pop.length<population)pop.push(breed(select(),select(),random));
 }
 // Select from archived champions against a common fixed panel, avoiding comparison of changing fitness panels.
 const panel=[baseline,fuzzyPolicy(defensive),randomPolicy];
 const finalists=[Array.from(DEFAULT),...archive].map(weights=>({weights,...evaluate(weights,{seeds,opponents:panel})})).sort((a,b)=>b.fitness-a.fitness);
 return {config:{population,generations,seed,seeds:[...seeds]},history,archive,selectionGames:finalists.reduce((n,r)=>n+r.games,0),champion:{weights:finalists[0].weights,fitness:finalists[0].fitness},controlFitness:finalists.find(r=>r.weights.every((w,i)=>w===DEFAULT[i])).fitness};
}
