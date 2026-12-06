import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createLineage,endLineageTurn,chooseEvolution,evolutionOffers} from '../science/lineage.mjs';
import {cardActions,playCard,cardPolicy,createCardBattle} from '../science/deck.mjs';
import {objective,orderHint,strikePreview,describeOrder,battleRandom,encodeSave,decodeSave,guideAfter} from '../science/playability.mjs';
import {CHAMPION} from '../science/champion.mjs';
test('objective and hints reflect actual starting state and available cards',()=>{
 const c=createLineage(),s=c.battle;
 assert.deepEqual(objective(s).remaining,[7,7]);
 assert.deepEqual(objective(s).held,[0,0]);
 assert.match(orderHint(s,'0-0',null),/Choose an order card/);
 const a=cardActions(s).find(a=>a.kind==='move');
 assert.ok(a);assert.match(orderHint(s,a.unit,a.card),/destinations/);
 assert.equal(guideAfter(0,'move'),1);assert.equal(guideAfter(1,'guard'),2);assert.equal(guideAfter(2,'pass'),3);
});
test('save round trip and subsequent enemy decisions match uninterrupted run',()=>{
 const c=createLineage(),s=c.battle,p=cardPolicy(CHAMPION),r=battleRandom(s);
 function turn(c,r){assert.ok(endLineageTurn(c,p,r));if(c.phase==='evolve')assert.ok(chooseEvolution(c,evolutionOffers(c)[0]));}
 turn(c,r);
 const loaded=decodeSave(encodeSave(c,[],'original',3));
 assert.ok(loaded);assert.deepEqual(loaded.c,c);
 const resumed=battleRandom(loaded.c.battle);
 turn(c,r);turn(loaded.c,resumed);
 assert.deepEqual(loaded.c.battle,s);
 assert.equal(decodeSave('broken'),null);assert.equal(decodeSave('{"version":2}'),null);
});
test('damage preview agrees with executed legal attack',()=>{
 const s=createCardBattle({decks:[['strike'],['guard']]});
 s.units.find(x=>x.id==='1-0').x=2;
 const a=cardActions(s).find(a=>a.kind==='strike'&&a.target==='1-0');
 assert.ok(a);const before=strikePreview(s,a);assert.ok(playCard(s,a));assert.equal(s.log.at(-1).dealt,before.dealt);assert.match(describeOrder(s,s.log.at(-1)),/struck/);
});
