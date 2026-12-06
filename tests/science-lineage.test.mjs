import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createLineage,finishBattle,lineageOffers,lineageReward,nextLineage,validDeployment,assertLineage,findPiece} from '../science/lineage.mjs';
import {assertCards,cardActions,playCard,cardPolicy} from '../science/deck.mjs';
import {createArena,assertArena} from '../science/arena.mjs';
const win=c=>{c.battle.winner=0;assert.ok(finishBattle(c));};
test('losses persist and extinct pieces cannot be restored or selected',()=>{
 const c=createLineage();c.battle.units[0].hp=0;win(c);
 assert.equal(findPiece(c,'L0'),undefined);assert.deepEqual(c.history[0].losses,['L0']);
 assert.ok(!lineageReward(c,{kind:'offspring',id:'offspring',target:'L0'}));
 assert.ok(lineageReward(c,{kind:'skip'}));assert.ok(!nextLineage(c,['L0'],'open'));
 assert.ok(nextLineage(c,['L1','L2'],'open'));assert.equal(c.battle.units.filter(x=>x.side===0).length,2);assert.ok(assertCards(c.battle));assert.ok(assertLineage(c));
});
test('offspring inherit abstract traits and ancestry, reserve pieces do not deploy automatically',()=>{
 const c=createLineage();win(c);const m=lineageOffers(c).find(x=>x.kind==='mutation');const target=m.targets[0];assert.ok(lineageReward(c,{kind:'mutation',id:m.id,target}));
 assert.ok(nextLineage(c,['L0','L1','L2'],'channels'));win(c);
 assert.ok(lineageReward(c,{kind:'offspring',id:'offspring',target}));
 const p=findPiece(c,'L3'),parent=findPiece(c,target);assert.equal(p.mutation,parent.mutation);assert.equal(p.founder,parent.founder);assert.equal(p.generation,1);
 assert.ok(!lineageReward(c,{kind:'skip'}));assert.ok(!validDeployment(c,['L0','L0']));
 assert.ok(nextLineage(c,['L3'],'islands'));assert.equal(c.battle.units[0].mutation,m.id);assert.ok(assertLineage(c));
});
test('population capacity, deck choices and deployment budget are enforced',()=>{
 const c=createLineage();win(c);assert.ok(lineageReward(c,{kind:'offspring',id:'offspring',target:'L0'}));assert.ok(nextLineage(c,['L1','L2','L3'],'open'));win(c);
 const card=lineageOffers(c).find(x=>x.kind==='card');assert.ok(lineageReward(c,card));assert.equal(c.deck.length,11);
 c.population[0].mutation='stride';c.population[1].mutation='relay';c.population[2].mutation='reach';
 assert.ok(!validDeployment(c,['L0','L1','L2']));assert.ok(!validDeployment(c,['L0','L1','L2','L3']));
 assert.ok(nextLineage(c,['L3','L2'],'open'));win(c);assert.equal(c.phase,'won');assert.equal(c.history.length,3);
});
test('variable size arenas require valid matching loadouts; real play terminates',()=>{
 assert.throws(()=>createArena({rosters:[[],['S']],mutations:[[],['none']]}));
 const c=createLineage();win(c);lineageReward(c,{kind:'skip'});nextLineage(c,['L0'],'open');
 const p=cardPolicy();let n=0;while(c.battle.winner===null){assert.ok(playCard(c.battle,p(c.battle)));assert.ok(assertCards(c.battle));assert.ok(++n<=120);}
 assert.ok(finishBattle(c));assert.ok(assertLineage(c));
});
