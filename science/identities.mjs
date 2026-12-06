// R01: player-facing identity for the fictional tactical pieces.
import {CLASSES,profile,moveLimit,movesUsed,guardRecipients} from './arena.mjs';
export const IDENTITIES=Object.freeze({
 S:Object.freeze({role:'Mobile flanker',ability:'Double march',rule:'May play two movement orders per turn. Each needs its own card and CP.',strength:'Fast territory capture; strong against Heavy.',weakness:'Short attack reach; Specialist counters it.',use:'Move towards a zone, then use a second March card to reach it or flank.',paths:'Stride improves movement; Relay improves territory control.'}),
 H:Object.freeze({role:'Front-line protector',ability:'Shelter',rule:'Guard also raises each orthogonally adjacent friendly unit to at least 2 guard. Does not spend their actions.',strength:'Highest starting HP; protects nearby allies; strong against Specialist.',weakness:'Slow movement; Swarm counters it.',use:'Stay beside allies and play Guard before the enemy turn.',paths:'Bastion improves HP; Relay improves territory control.'}),
 X:Object.freeze({role:'Ranged attacker',ability:'Piercing strike',rule:'Strikes bypass one point of target guard. Remaining guard blocks normally.',strength:'Attacks from two tiles away; strong against Swarm.',weakness:'Lowest starting HP; Heavy counters it.',use:'Attack from behind your frontline, especially guarded targets.',paths:'Reach improves range; Anchor improves guard.'})
});
export function unitSummary(s,u){
 const p=profile(u),i=IDENTITIES[u.cls];
 return {...i,name:CLASSES[u.cls].name,hp:u.hp,maxHp:p.hp,move:p.move,range:p.range,attack:p.attack,guard:u.guard,guardPower:p.guard,movesLeft:Math.max(0,moveLimit(s,u)-movesUsed(u)),actionLeft:!u.acted,shieldTargets:guardRecipients(s,u).length};
}
