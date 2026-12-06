import {tournament,matrix,POLICIES,BUILDS} from './tournament.mjs';
const r=tournament();
const p=Object.keys(POLICIES),b=Object.keys(BUILDS);
const compact=x=>({games:x.games,score:x.score,wins:x.wins,draws:x.draws,losses:x.losses,firstRate:x.firstRate,secondRate:x.secondRate,meanRounds:x.meanRounds});
console.log(JSON.stringify({games:r.games,seeds:r.seeds,layouts:r.layouts,policyLabels:p,policyMatrix:matrix(r.policy,p,'policyA','policyB'),buildLabels:b,buildMatrix:matrix(r.build,b,'buildA','buildB'),generalisation:r.generalisation.map(x=>({build:x.buildA,...compact(x),layouts:Object.fromEntries(Object.entries(x.byLayout).map(([k,v])=>[k,compact(v)]))})),policyDetails:r.policy.map(x=>({a:x.policyA,b:x.policyB,...compact(x)}))}));
