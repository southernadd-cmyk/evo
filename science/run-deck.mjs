import {runCardBattle,cardPolicy,STARTER,availability} from './deck.mjs';
import {CHAMPION} from './champion.mjs';
// Registered new descriptive evaluation split. No training or parameter changes.
const seeds=[3001,3011,3019,3023],layouts=['open','channels'],none=['none','none','none'],mutated=['stride','none','none'];
const variants=[
 {name:'control',mutations:none,deck:STARTER},
 {name:'mutation',mutations:mutated,deck:STARTER},
 {name:'card',mutations:none,deck:[...STARTER,'formation']},
 {name:'combined',mutations:mutated,deck:[...STARTER,'formation']}
];
const p=cardPolicy(CHAMPION),results=[];
for(const v of variants){
 let wins=0,draws=0,losses=0,deadTurns=0,turnStarts=0,rounds=0;const blocks=[];
 for(const seed of seeds)for(const layout of layouts){let score=0;for(const side of [0,1])for(const first of [0,1]){
 const decks=side?[STARTER,v.deck]:[v.deck,STARTER],mutations=side?[none,v.mutations]:[v.mutations,none];
 const s=runCardBattle({seed,layout,first,decks,mutations,policies:[p,p]});
 const result=s.winner==='draw'?.5:s.winner===side?1:0;score+=result;
 if(result===1)wins++;else if(result===.5)draws++;else losses++;
 deadTurns+=s.cards[side].deadTurns;turnStarts+=s.cards[side].turnStarts;rounds+=s.round;
 }blocks.push({seed,layout,score:score/4});}
 const games=wins+draws+losses;
 results.push({name:v.name,games,wins,draws,losses,score:(wins+.5*draws)/games,deadTurns,turnStarts,meanRounds:rounds/games,blocks,moveAvailability:availability(v.deck,'move','S')});
}
const [a,b,c,d]=results;
console.log(JSON.stringify({seeds,layouts,games:results.reduce((n,x)=>n+x.games,0),results,interaction:d.score-b.score-c.score+a.score}));
