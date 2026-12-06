import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createLineage,endLineageTurn,evolutionOffers,chooseEvolution,finishBattle,lineageReward,nextLineage} from '../science/lineage.mjs';
import {profile,unit,assertArena} from '../science/arena.mjs';
import {encodeSave,decodeSave} from '../science/playability.mjs';
const pass=()=>({kind:'pass'});
test('one real choice per round, exclusive ranks, symmetric opponent evolution',()=>{
 const c=createLineage();assert.equal(evolutionOffers(c).length,0);
 assert.ok(endLineageTurn(c,pass,()=>0));assert.equal(c.phase,'evolve');
 assert.ok(!endLineageTurn(c,pass,()=>0));
 const saved=decodeSave(encodeSave(c,[],'original',3));assert.equal(saved.c.phase,'evolve');
 const a=evolutionOffers(c).find(x=>x.path==='runner');
 assert.ok(chooseEvolution(c,a));assert.equal(profile(unit(c.battle,'0-0')).move,3);
 assert.equal(c.evolutionHistory.length,2);
 assert.ok(!chooseEvolution(c,a));
 assert.ok(endLineageTurn(c,pass,()=>0));
 assert.ok(!evolutionOffers(c).some(x=>x.unit==='0-0'&&x.path==='banner'));
 assert.ok(chooseEvolution(c,evolutionOffers(c).find(x=>x.path==='runner')));
 assert.equal(profile(unit(c.battle,'0-0')).move,4);
 assert.ok(assertArena(c.battle));
 assert.ok(endLineageTurn(c,pass,()=>0));
 assert.ok(!evolutionOffers(c).some(x=>x.unit==='0-0'&&x.kind==='trait'));
});
test('selected paths persist in offspring and future deployments',()=>{
 const c=createLineage();endLineageTurn(c,pass,()=>0);chooseEvolution(c,evolutionOffers(c).find(x=>x.path==='banner'));
 c.battle.winner=0;finishBattle(c);
 assert.ok(lineageReward(c,{kind:'offspring',id:'offspring',target:'L0'}));
 assert.deepEqual(c.population.at(-1).trait,{path:'banner',rank:1});
 assert.ok(nextLineage(c,['L3'],'open'));
 assert.equal(profile(unit(c.battle,'0-0')).zone,2);
});
test('recovery restores only a living unit, capped at maximum HP',()=>{
 const c=createLineage(),u=unit(c.battle,'0-0');u.hp=4;
 endLineageTurn(c,pass,()=>0);const o=evolutionOffers(c).find(x=>x.kind==='recover');
 assert.ok(chooseEvolution(c,o));assert.equal(u.hp,5);assert.equal(u.trait,undefined);
});
