import {unit,at,zoneControl,CLASSES,WIDTH,HEIGHT,ROUND_LIMIT,key,profile,MUTATIONS,LAYOUTS} from './arena.mjs';
import {cardActions,playCard,cardPolicy,CARDS} from './deck.mjs';
import {createLineage,finishBattle,lineageOffers,lineageReward,nextLineage,validDeployment,CAPACITY} from './lineage.mjs';
import {CHAMPION} from './champion.mjs';
import {rng} from './matrix.mjs';
import {ATLAS,sprite,reproduction,prepareMicroArt} from './micro-art.mjs';
const $=id=>document.getElementById(id),enemy=cardPolicy(CHAMPION);
let c,s,selected,card,random,message,deploy=[],layout='original';
function fresh(){c=createLineage();deploy=[];layout='original';start();}
function start(){s=c.battle;selected='0-0';card=null;random=rng(s.seed+17);message='Select a troop and an order card, then a highlighted tile or target.';render();}
function art(u){return sprite(u.cls,u.side,u.id);}
function order(a){if(c.phase!=='battle'||!playCard(s,a))return;card=null;message='Order resolved.';finishBattle(c);render();}
function end(){if(c.phase!=='battle'||s.active!==0)return;playCard(s,{kind:'pass'});while(s.winner===null&&s.active===1){if(!playCard(s,enemy(s,random)))throw Error('Illegal AI order');}card=null;finishBattle(c);message='Your orders.';render();}
function rewardUI(){
 const el=$('reward');el.hidden=c.phase==='battle';el.replaceChildren();if(el.hidden)return;
 const h=document.createElement('h2');h.textContent=c.phase==='reward'?'Victory — choose one population reward':c.phase==='ready'?'Select your next deployment':c.phase==='won'?'Lineage victorious':'Lineage defeated';el.append(h);
 const p=document.createElement('p');p.textContent='Lost this battle: '+(c.history.at(-1)?.losses.join(', ')||'none');el.append(p);
 const button=(label,action)=>{const b=document.createElement('button');b.textContent=label;b.onclick=action;el.append(b);return b;};
 if(c.phase==='reward'){
 for(const o of lineageOffers(c)){
 for(const target of o.targets||[null]){
 const piece=c.population.find(x=>x.id===target);
 const label=o.kind==='mutation'?MUTATIONS[o.id].name+' → '+target+' · '+MUTATIONS[o.id].description:o.kind==='offspring'?'Offspring of '+target+' · '+ATLAS[piece.cls].process+' illustration · inherits '+MUTATIONS[piece.mutation].name:CARDS[o.id].name+' · add to deck';
 button(label,()=>{if(lineageReward(c,{kind:o.kind,id:o.id,target})){deploy=c.population.filter(x=>x.alive).slice(0,3).map(x=>x.id);render();}});
 }}
 button('Skip reward',()=>{if(lineageReward(c,{kind:'skip'})){deploy=c.population.filter(x=>x.alive).slice(0,3).map(x=>x.id);render();}});
 }else if(c.phase==='ready'){
 if(c.reward?.kind==='offspring'){const parent=c.population.find(p=>p.id===c.reward.target);const preview=document.createElement('div');preview.id='reproduction-preview';preview.innerHTML=reproduction(parent.cls,'reward');const caption=document.createElement('p');caption.textContent=ATLAS[parent.cls].process+' — educational illustration. One abstract reserve piece was added; this is not a biological yield or timing.';preview.append(caption);el.append(preview);}
 const info=document.createElement('p');info.textContent='Choose one to three pieces; no more than two modified pieces. Unselected pieces remain in reserve.';el.append(info);
 for(const piece of c.population.filter(x=>x.alive)){
 const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=deploy.includes(piece.id);input.onchange=()=>{deploy=input.checked?[...deploy,piece.id]:deploy.filter(x=>x!==piece.id);render();};label.append(input,document.createTextNode(piece.id+' '+CLASSES[piece.cls].name+' · '+MUTATIONS[piece.mutation].name));el.append(label);
 }
 const label=document.createElement('label'),sel=document.createElement('select');label.textContent='Choose abstract board: ';for(const name of LAYOUTS){const o=document.createElement('option');o.value=name;o.textContent=name;sel.append(o);}sel.value=layout;sel.onchange=()=>{layout=sel.value;};label.append(sel);el.append(label);
 button('Next battle',()=>{if(nextLineage(c,deploy,layout))start();}).disabled=!validDeployment(c,deploy);
 }
}
function render(){
 $('score').textContent='BATTLE '+(c.stage+1)+'/3 · LEGION '+s.score[0]+' : '+s.score[1]+' GUARD · ROUND '+s.round+'/'+ROUND_LIMIT+' · '+s.cp+' CP';
 let u=unit(s,selected);if(!u||u.side!==0){selected=null;u=null;}
 $('detail').textContent=u?(c.deployed[Number(u.id.split('-')[1])]||'')+' · '+CLASSES[u.cls].name+' / '+ATLAS[u.cls].name+' · '+u.hp+'/'+profile(u).hp+' HP · move '+profile(u).move+' · range '+profile(u).range+' · '+MUTATIONS[u.mutation].name:'Select a friendly troop.';
 const actions=c.phase==='battle'?cardActions(s):[],chosen=actions.filter(a=>a.card===card&&a.unit===selected);
 $('guard').disabled=!chosen.some(a=>a.kind==='guard');$('end').disabled=c.phase!=='battle';
 $('board').dataset.layout=s.layout;
 const focus=document.activeElement?.dataset?.xy;
 $('board').replaceChildren(...Array.from({length:WIDTH*HEIGHT},(_,i)=>{const x=i%WIDTH,y=Math.floor(i/WIDTH),v=at(s,x,y),z=s.zones.find(z=>z.x===x&&z.y===y),owner=z?zoneControl(s,z):null,b=document.createElement('button'),a=chosen.find(a=>a.kind==='move'&&a.x===x&&a.y===y||a.kind==='strike'&&a.target===v?.id);b.dataset.xy=key(x,y);b.className=(s.rocks.includes(key(x,y))?'rock ':'')+(z?'zone '+(owner===0?'friendly ':owner===1?'enemy ':''):'')+(a?a.kind==='strike'?'target ':'legal ':'')+(v&&v.id===selected?'selected':'');b.innerHTML=(z?'<span class="zone-label">ZONE</span>':'')+(v?art(v)+'<span class="tag">'+v.cls+(v.mutation!=='none'?'*':'')+' '+v.hp+' HP'+(v.guard?' / G'+v.guard:'')+'</span>':'');b.setAttribute('aria-label',key(x,y)+(z?' control zone':'')+(v?' '+(v.side?'enemy ':'friendly ')+CLASSES[v.cls].name+' '+v.hp+' health':'')+(a?' '+a.kind:''));b.onclick=()=>{if(c.phase!=='battle')return;if(v?.side===0){selected=v.id;render();}else if(a)order(a);};b.onkeydown=e=>{const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(d){e.preventDefault();$('board').querySelector('[data-xy="'+key(x+d[0],y+d[1])+'"]')?.focus();}};return b;}));if(focus)$('board').querySelector('[data-xy="'+focus+'"]')?.focus();
 $('hand').replaceChildren(...s.cards[0].hand.map((id,i)=>{const a=CARDS[id],b=document.createElement('button');b.className=card===i?'chosen':'';b.disabled=!actions.some(x=>x.card===i);b.innerHTML='<span>'+a.cost+' CP</span><strong>'+a.name+'</strong><span>'+a.kinds.join(' / ')+(a.cls?' · '+a.cls:'')+'</span>';b.onclick=()=>{card=card===i?null:i;render();};return b;}));
 $('lineage').replaceChildren(...['Population: '+c.population.filter(p=>p.alive).length+'/'+CAPACITY,...c.population.map(p=>p.id+' · '+CLASSES[p.cls].name+' · '+MUTATIONS[p.mutation].name+' · '+(!p.alive?'lost':c.deployed.includes(p.id)?'deployed':'reserve')+' · generation '+p.generation),'Deck: '+c.deck.length+' cards · draw '+s.cards[0].draw.length+' · discard '+s.cards[0].discard.length].map(t=>{const p=document.createElement('p');p.textContent=t;return p;}));
 $('log').replaceChildren(...s.log.slice(-12).reverse().map(e=>{const li=document.createElement('li');li.textContent=e.kind==='score'?'Zones: +'+e.awarded.join(' / +'):(e.side===0?'Legion: ':'Guard: ')+(e.card?CARDS[e.card].name:e.kind)+(e.kind==='strike'?' '+e.dealt+' damage':'');return li;}));
 $('message').textContent=c.phase==='battle'?message:'';rewardUI();
}
$('guard').onclick=()=>{const a=cardActions(s).find(a=>a.card===card&&a.unit===selected&&a.kind==='guard');if(a)order(a);};$('end').onclick=end;$('restart').onclick=fresh;fresh();prepareMicroArt().then(ready=>{if(ready)render();});
