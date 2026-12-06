import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createArena,apply,legalActions,unit,profile,damage,zoneControl,assertArena,LAYOUTS,runArena,validMutations} from '../science/arena.mjs';
import {fuzzyPolicy,explain} from '../science/fuzzy.mjs';
import {CHAMPION} from '../science/champion.mjs';
import {BUILDS,paired,matrix,EVAL_SEEDS} from '../science/tournament.mjs';
import {SEEDS} from '../science/matrix.mjs';
const none=['none','none','none'];
const arena=(m)=>createArena({mutations:[m,none],layout:'open'});
test('all builds respect the two-point budget; invalid and class-incompatible mutations rejected',()=>{
 for(const b of Object.values(BUILDS))assert.ok(validMutations([b.roster,b.roster],[b.mutations,b.mutations]));
 assert.throws(()=>arena(['stride','surge','reach']),RangeError);
 assert.throws(()=>arena(['anchor','none','none']),RangeError);
 assert.throws(()=>arena(['unknown','none','none']),RangeError);
});
test('stride expands legal movement but reduces HP; no illegal teleport',()=>{
 const s=arena(['stride','none','none']),u=unit(s,'0-0');
 assert.equal(u.hp,3);assert.equal(profile(u).move,3);
 assert.ok(apply(s,{kind:'move',unit:u.id,x:4,y:1}));
 assert.ok(!apply(s,{kind:'move',unit:u.id,x:5,y:1}));
});
test('bastion and surge have opposing health and strike tradeoffs',()=>{
 const s=arena(['bastion','surge','none']),a=unit(s,'0-0'),b=unit(s,'0-1');
 assert.equal(a.hp,7);assert.equal(b.hp,5);
 assert.equal(damage(a,{cls:'H'}),2);assert.equal(damage(b,{cls:'X'}),4);
});
test('reach changes legal targeting and maximum HP',()=>{
 const s=arena(['reach','none','none']),a=unit(s,'0-0'),b=unit(s,'1-0');b.x=3;
 assert.equal(a.hp,3);assert.ok(legalActions(s).some(x=>x.kind==='strike'&&x.unit===a.id&&x.target===b.id));
 assert.ok(apply(s,{kind:'strike',unit:a.id,target:b.id}));
});
test('anchor increases guard while losing range',()=>{
 const s=arena(['none','none','anchor']),a=unit(s,'0-2');assert.equal(profile(a).range,1);
 assert.ok(apply(s,{kind:'guard',unit:a.id}));assert.equal(a.guard,4);assert.ok(assertArena(s));
});
test('relay changes local majority without increasing unit count',()=>{
 const s=arena(['relay','none','none']);unit(s,'0-0').x=3;unit(s,'1-0').x=5;
 assert.equal(zoneControl(s,s.zones[0]),0);assert.equal(unit(s,'0-0').hp,3);
});
test('all registered terrains and mutated games preserve invariants',()=>{
 const p=fuzzyPolicy(CHAMPION);
 for(const layout of LAYOUTS){
 const s=runArena({layout,mutations:[['stride','relay','none'],['none','reach','anchor']],policies:[p,p]});
 assert.ok(assertArena(s));assert.notEqual(s.winner,null);
 }
});
test('paired results balance sides and initiative and replay exactly',()=>{
 const args={policyA:'evolved',policyB:'default',buildA:'mobile',buildB:'durable',seeds:[2003],layouts:['open','channels']};
 const r=paired(args);assert.deepEqual(r,paired(args));assert.equal(r.games,8);assert.equal(r.firstGames,4);assert.equal(r.wins+r.losses+r.draws,8);
 assert.deepEqual(matrix([{a:'x',b:'x',score:.5},{a:'x',b:'y',score:.75},{a:'y',b:'y',score:.5}],['x','y'],'a','b'),[[.5,.75],[.25,.5]]);
 assert.ok(EVAL_SEEDS.every(x=>!SEEDS.tuning.includes(x)&&!SEEDS.holdout.includes(x)));
});
