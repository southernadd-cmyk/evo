import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createArena,apply,unit,legalActions,assertArena,strikeOutcome} from '../science/arena.mjs';
import {createCardBattle,cardActions,playCard,cardPolicy,assertCards} from '../science/deck.mjs';
import {createLineage} from '../science/lineage.mjs';
import {unitSummary} from '../science/identities.mjs';
import {strikePreview} from '../science/playability.mjs';
const make=(extra={})=>createArena({rules:'identity-v1',layout:'open',...extra});
test('Swarm double march spends cards and CP, then stops; Heavy has one move',()=>{
 const s=createCardBattle({rules:'identity-v1',layout:'open',decks:[['march','march','march'],['march']]});
 for(const x of [2,3]){const a=cardActions(s).find(a=>a.kind==='move'&&a.unit==='0-0'&&a.x===x&&a.y===1);assert.ok(a);assert.ok(playCard(s,a));}
 assert.equal(s.cp,2);assert.equal(s.cards[0].discard.length,2);
 assert.equal(unitSummary(s,unit(s,'0-0')).movesLeft,0);
 assert.ok(!cardActions(s).some(a=>a.kind==='move'&&a.unit==='0-0'));
 assert.ok(playCard(s,cardActions(s).find(a=>a.kind==='move'&&a.unit==='0-1')));
 assert.ok(!legalActions(s).some(a=>a.kind==='move'&&a.unit==='0-1'));
 assert.ok(assertCards(s));
 playCard(s,{kind:'pass'});playCard(s,{kind:'pass'});assert.equal(unitSummary(s,unit(s,'0-0')).movesLeft,2);
});
test('Heavy shelters only adjacent allies, both sides, without using their action',()=>{
 for(const side of [0,1]){
 const s=make({first:side}),h=unit(s,side+'-1'),sw=unit(s,side+'-0'),x=unit(s,side+'-2');
 sw.y=h.y-1;assert.ok(apply(s,{kind:'guard',unit:h.id}));
 assert.equal(sw.guard,2);assert.equal(sw.acted,false);assert.equal(x.guard,0);
 assert.deepEqual(s.log.at(-1).shielded,[sw.id]);assert.ok(assertArena(s));
 }
});
test('Specialist bypasses one guard; preview and execution agree',()=>{
 const s=createCardBattle({rules:'identity-v1',layout:'open',decks:[['strike'],['guard']]});
 const x=unit(s,'0-2'),v=unit(s,'1-0');v.x=x.x+2;v.y=x.y;v.guard=2;
 const a=cardActions(s).find(a=>a.kind==='strike'&&a.unit===x.id&&a.target===v.id);
 assert.ok(a);const p=strikePreview(s,a);assert.equal(p.pierced,1);assert.equal(p.blocked,1);
 assert.ok(playCard(s,a));assert.equal(s.log.at(-1).dealt,p.dealt);assert.equal(v.guard,1);assert.ok(assertCards(s));
});
test('archived experiments preserve classic mechanics; new lineage uses R01',()=>{
 const s=createArena({layout:'open'});apply(s,{kind:'move',unit:'0-0',x:2,y:1});assert.ok(!legalActions(s).some(a=>a.unit==='0-0'&&a.kind==='move'));
 assert.equal(strikeOutcome(s,unit(s,'0-2'),{...unit(s,'1-0'),guard:2}).pierced,0);
 assert.equal(createLineage().battle.rules,'identity-v1');
});
test('fuzzy card opponent completes identity matches legally',()=>{
 for(const seed of [101,103,107]){const s=createCardBattle({seed,rules:'identity-v1'}),p=cardPolicy();let n=0;while(s.winner===null){assert.ok(playCard(s,p(s)));assert.ok(assertCards(s));assert.ok(++n<=120);}}
});
