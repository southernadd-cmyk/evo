// SCI02: abstract zero-sum strategy reference model. No biological parameters.
// Reference: Nash (1950), doi:10.1073/pnas.36.1.48; SCIENCE_FIRST.md S01.
export const LABELS=Object.freeze(['S','H','X']);
export const MATRIX=Object.freeze([[0,2,-2],[-2,0,2],[2,-2,0]].map(Object.freeze));
export const UNIFORM=Object.freeze([1/3,1/3,1/3]);
export const SEEDS=Object.freeze({tuning:Object.freeze([101,103,107,109,113,127,131,137]),holdout:Object.freeze([1009,1013,1019,1021,1031,1033,1039,1049])});
export function distribution(p){
 if(!Array.isArray(p)||p.length!==3||p.some(x=>!Number.isFinite(x)||x<0)||Math.abs(p.reduce((a,b)=>a+b,0)-1)>1e-10)throw new RangeError('Expected three probabilities summing to one');
 return p;
}
export function payoff(p,q){
 distribution(p);distribution(q);
 return p.reduce((v,x,i)=>v+x*q.reduce((w,y,j)=>w+MATRIX[i][j]*y,0),0);
}
export function bestResponse(q){
 distribution(q);
 const values=MATRIX.map(row=>row.reduce((a,x,j)=>a+x*q[j],0));
 const value=Math.max(...values);
 return {value,strategies:LABELS.filter((_,i)=>Math.abs(values[i]-value)<1e-10),values};
}
export function equilibriumGap(p,q){
 // Sum of unilateral improvement opportunities in the zero-sum reference game.
 const v=payoff(p,q);
 const rowGain=bestResponse(q).value-v;
 const colGain=bestResponse(p).value+v; // skew symmetry
 return {rowGain,colGain,gap:rowGain+colGain};
}
export function rng(seed){
 if(!Number.isSafeInteger(seed))throw new RangeError('Integer seed required');
 let v=seed>>>0;
 return ()=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296;};
}
function sample(p,u){return u<p[0]?0:u<p[0]+p[1]?1:2;}
export function experiment(p,q,{seed=101,trials=4096}={}){
 distribution(p);distribution(q);
 if(!Number.isSafeInteger(trials)||trials<2||trials>1000000)throw new RangeError('Trials must be 2..1000000');
 const random=rng(seed);let total=0,squares=0,wins=0,draws=0,losses=0;
 for(let i=0;i<trials;i++){
  const a=sample(p,random()),b=sample(q,random()),v=MATRIX[a][b];
  total+=v;squares+=v*v;if(v>0)wins++;else if(v<0)losses++;else draws++;
 }
 const mean=total/trials,variance=Math.max(0,(squares-trials*mean*mean)/(trials-1)),se=Math.sqrt(variance/trials);
 return {seed,trials,wins,draws,losses,mean,exact:payoff(p,q),standardError:se,normal95:[mean-1.96*se,mean+1.96*se]};
}
export const POLICIES=Object.freeze({
 swarm:Object.freeze([1,0,0]),heavy:Object.freeze([0,1,0]),specialist:Object.freeze([0,0,1]),
 mixed:UNIFORM,biased:Object.freeze([.6,.3,.1])
});
export function tournament({split='tuning',trials=4096}={}){
 if(!Object.hasOwn(SEEDS,split))throw new RangeError('Unknown seed split');
 const names=Object.keys(POLICIES);
 return {split,trials,seeds:[...SEEDS[split]],policies:names,matchups:names.flatMap(row=>names.map(col=>{
  const p=POLICIES[row],q=POLICIES[col];
  const runs=SEEDS[split].map(seed=>experiment(p,q,{seed,trials}));
  return {row,col,exact:payoff(p,q),mean:runs.reduce((a,r)=>a+r.mean,0)/runs.length,runs};
 }))};
}
