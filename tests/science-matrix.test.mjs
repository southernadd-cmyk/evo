import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MATRIX,UNIFORM,SEEDS,POLICIES,payoff,bestResponse,equilibriumGap,experiment,tournament,distribution} from '../science/matrix.mjs';
const near=(a,b,e=1e-10)=>assert.ok(Math.abs(a-b)<=e,`${a} vs ${b}`);
test('reference matrix is antisymmetric and all pure strategies have a counter',()=>{
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)near(MATRIX[i][j],-MATRIX[j][i]);
 for(const p of Object.values(POLICIES).slice(0,3))near(bestResponse(p).value,2);
});
test('uniform equilibrium is exact, with no unilateral gain',()=>{
 for(const p of Object.values(POLICIES)){near(payoff(p,UNIFORM),0);near(payoff(UNIFORM,p),0);}
 near(equilibriumGap(UNIFORM,UNIFORM).gap,0);
 assert.deepEqual(bestResponse(UNIFORM).strategies,['S','H','X']);
});
test('biased self-play has zero payoff but is exploitable',()=>{
 near(payoff(POLICIES.biased,POLICIES.biased),0);
 near(bestResponse(POLICIES.biased).value,.6);
 near(equilibriumGap(POLICIES.biased,POLICIES.biased).gap,1.2);
});
test('reject invalid distributions and experiment parameters',()=>{
 for(const p of [[1,1,0],[-1,1,1],[NaN,0,1],[1,0]])assert.throws(()=>distribution(p),RangeError);
 assert.throws(()=>experiment(UNIFORM,UNIFORM,{trials:0}),RangeError);
 assert.throws(()=>tournament({split:'other'}),RangeError);
});
test('exact pure results, deterministic sampling and complete accounting',()=>{
 const a=experiment(POLICIES.swarm,POLICIES.heavy,{seed:101,trials:100});
 near(a.mean,2);near(a.standardError,0);assert.equal(a.wins,100);
 const b=experiment(UNIFORM,POLICIES.biased,{seed:107,trials:4096});
 assert.deepEqual(b,experiment(UNIFORM,POLICIES.biased,{seed:107,trials:4096}));
 assert.equal(b.wins+b.losses+b.draws,b.trials);
 near(b.mean,b.exact,.12);
});
test('registered seed splits do not overlap; tuning tournament agrees with exact payoffs',()=>{
 assert.ok(SEEDS.tuning.every(s=>!SEEDS.holdout.includes(s)));
 const t=tournament();assert.equal(t.matchups.length,25);
 for(const m of t.matchups){near(m.mean,m.exact,.12);assert.equal(m.runs.length,8);}
});
