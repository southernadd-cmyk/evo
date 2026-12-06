// SCI04: fuzzy policy for a fictional abstract board game; no biological model.
// Fixed antecedents, bounded genetically tuned rule weights (zero-order weighted rule scores).
import {legalActions,living,unit,distance,damage,profile,zoneControl,strikeOutcome,guardRecipients} from './arena.mjs';
export const RULES=Object.freeze(['strike','finish','counter','advance','claim','hold','guard','retreat','approach','pass']);
export const DEFAULT=Object.freeze([2.5,3,1,2,3,1,2,2,1,.15]);
export const clamp=x=>Math.max(0,Math.min(1,x));
export const and=(...v)=>Math.min(...v);
export const low=x=>clamp(1-x);
export const high=x=>clamp(x);
export const mid=x=>clamp(1-Math.abs(2*x-1));
export function validateWeights(w){if(!Array.isArray(w)||w.length!==RULES.length||w.some(x=>!Number.isFinite(x)||x<0||x>6))throw new RangeError('Invalid rule weights');return w;}
function threat(u,p,enemies){
 return clamp(enemies.reduce((n,v)=>n+damage(v,u)*clamp(1-Math.max(0,distance(v,p)-profile(v).range)/3),0)/Math.max(1,u.hp));
}
export function explain(s,a,w=DEFAULT){
 validateWeights(w);
 const f=Array(RULES.length).fill(0);
 if(a.kind==='pass'){f[9]=1;}
 else{
 const u=unit(s,a.unit),foes=living(s).filter(v=>v.side!==u.side);
 const danger=threat(u,u,foes),weak=low(u.hp/profile(u).hp);
 const owns=s.zones.some(z=>distance(z,u)<=1&&zoneControl(s,z)===u.side);
 if(a.kind==='strike'){
 const v=unit(s,a.target),{raw,dealt:d}=strikeOutcome(s,u,v);
 f[0]=high(d/3);f[1]=and(high(d/Math.max(1,v.hp)),high(d/2));
 f[2]=and(high((raw-1)/2),high(d/2));
 }else if(a.kind==='guard'){
 f[5]=and(owns?1:0,danger);f[6]=Math.max(and(danger,weak),and(danger,mid(u.hp/profile(u).hp)),.4*danger,clamp(guardRecipients(s,u).length*.6));
 }else if(a.kind==='move'){
 const targets=s.zones.filter(z=>zoneControl(s,z)!==u.side);
 const zones=targets.length?targets:s.zones;
 const before=Math.min(...zones.map(z=>distance(u,z))),after=Math.min(...zones.map(z=>distance(a,z)));
 const nextThreat=threat(u,a,foes);
 f[3]=high((before-after)/2);
 f[4]=targets.some(z=>distance(a,z)<=1&&distance(u,z)>1)?1:0;
 f[5]=owns&&s.zones.some(z=>distance(a,z)<=1&&distance(u,z)<=1)?and(danger,.5):0;
 f[7]=and(high(danger-nextThreat),Math.max(weak,danger));
 const nearest=p=>Math.min(...foes.map(v=>distance(p,v)));
 f[8]=and(high((nearest(u)-nearest(a))/2),low(danger),u.acted?0:1);
 }
 }
 const contributions=RULES.map((rule,i)=>({rule,membership:f[i],weight:w[i],value:f[i]*w[i]}));
 // Common additive rule scale, not a probability distribution.
 return {action:a,score:contributions.reduce((n,r)=>n+r.value,0),contributions};
}
export function fuzzyPolicy(weights=DEFAULT){
 const w=Object.freeze([...validateWeights(weights)]);
 return (s,random=()=>0)=>{
 const actions=legalActions(s);if(!actions.length)return null;
 const scored=actions.map(a=>explain(s,a,w)),best=Math.max(...scored.map(a=>a.score));
 const ties=scored.filter(a=>Math.abs(a.score-best)<1e-9);
 return ties[Math.min(ties.length-1,Math.floor(random()*ties.length))].action;
 };
}
