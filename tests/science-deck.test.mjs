import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCardBattle,cardActions,playCard,assertCards,runCardBattle,cardPolicy,createCampaign,settle,rewardOffers,chooseReward,advance,availability,STARTER,CARDS,HAND} from '../science/deck.mjs';
import {unit,profile} from '../science/arena.mjs';
import {CHAMPION} from '../science/champion.mjs';
test('opening draw deterministic, cards conserved through repeated passes and reshuffle',()=>{
 const s=createCardBattle();assert.deepEqual(s,createCardBattle());assert.equal(s.cards[0].hand.length,HAND);assert.equal(s.cards[1].hand.length,0);
 for(let i=0;i<10;i++){assert.ok(playCard(s,{kind:'pass'}));assert.ok(assertCards(s));}
 assert.ok(s.cards.every(d=>d.cycles>0));
});
test('only card-backed orders may be played, reserve consumes two CP',()=>{
 const s=createCardBattle({decks:[['reserve'],STARTER]});const a=cardActions(s).find(a=>a.kind==='move');
 assert.ok(a);const before=structuredClone(s);assert.equal(playCard(s,{...a,card:1}),false);assert.deepEqual(s,before);
 assert.ok(playCard(s,a));assert.equal(s.cp,2);assert.equal(s.stats[0].spent,2);assert.deepEqual(s.cards[0].discard,['reserve']);assert.deepEqual(cardActions(s),[{kind:'pass'}]);assert.ok(assertCards(s));
});
test('class card restrictions and real legal targeting enforced',()=>{
 const s=createCardBattle({decks:[['heavy'],STARTER]});const a=cardActions(s);
 assert.ok(a.some(x=>x.kind==='guard'));assert.ok(a.filter(x=>x.kind!=='pass').every(x=>x.unit==='0-1'));assert.equal(playCard(s,{kind:'guard',unit:'0-0',card:0}),false);
});
test('opening probability exact, counts only eligible cards',()=>{
 assert.equal(availability(['march','guard'],'move','S',1),.5);
 assert.equal(availability(['heavy','guard'],'strike','S',2),0);
 assert.equal(availability(['heavy','guard'],'strike','H',2),1);
 assert.ok(Math.abs(availability(STARTER,'move','S')-(1-1/252))<1e-12);
});
test('draft applies one inherited mutation permanently, no repeated claims or invalid slots',()=>{
 const c=createCampaign();assert.equal(chooseReward(c,{kind:'skip'}),false);c.battle.winner=0;assert.ok(settle(c));assert.ok(!settle(c));
 const o=rewardOffers(c).find(o=>o.kind==='mutation');assert.ok(o);assert.ok(!chooseReward(c,{kind:o.kind,id:o.id,slot:99}));
 const slot=o.targets[0];assert.ok(chooseReward(c,{kind:o.kind,id:o.id,slot}));assert.ok(!chooseReward(c,{kind:'skip'}));assert.ok(advance(c));assert.equal(unit(c.battle,'0-'+slot).mutation,o.id);
 assert.equal(unit(c.battle,'0-'+slot).hp,profile(unit(c.battle,'0-'+slot)).hp);
 c.battle.winner=0;settle(c);const card=rewardOffers(c).find(o=>o.kind==='card');assert.ok(chooseReward(c,card));assert.ok(advance(c));assert.equal(c.deck.length,STARTER.length+1);assert.equal(unit(c.battle,'0-'+slot).mutation,o.id);assert.ok(c.battle.cards[0].original.includes(card.id));
 c.battle.winner=0;settle(c);assert.equal(c.phase,'won');assert.equal(c.history.length,3);assert.ok(!advance(c));
});
test('draw or defeat ends the run and gives no reward',()=>{for(const winner of [1,'draw']){const c=createCampaign();c.battle.winner=winner;assert.ok(settle(c));assert.equal(c.phase,'lost');assert.deepEqual(rewardOffers(c),[]);}});
test('actual card matches terminate, replay exactly, obey mutation and card invariants',()=>{
 const opts={seed:3011,layout:'channels',mutations:[['stride','none','none'],['none','relay','none']],decks:[[...STARTER,'formation'],STARTER],policies:[cardPolicy(CHAMPION),cardPolicy()]};
 const s=runCardBattle(opts);assert.deepEqual(s,runCardBattle(opts));assert.ok(assertCards(s));assert.notEqual(s.winner,null);assert.ok(s.cards.every(d=>d.turnStarts>0));
});
