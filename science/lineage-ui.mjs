import {unit,at,zoneControl,CLASSES,WIDTH,HEIGHT,ROUND_LIMIT,key,profile,MUTATIONS,LAYOUTS} from './arena.mjs';
import {cardActions,playCard,cardPolicy,CARDS} from './deck.mjs';
import {createLineage,finishBattle,lineageOffers,lineageReward,nextLineage,validDeployment,CAPACITY,endLineageTurn,evolutionOffers,chooseEvolution} from './lineage.mjs';
import {CHAMPION} from './champion.mjs';
import {SAVE_KEY,objective,orderHint,strikePreview,describeOrder,battleRandom,encodeSave,decodeSave,GUIDE,guideAfter} from './playability.mjs';
import {ATLAS,sprite,reproduction,prepareMicroArt} from './micro-art.mjs';
import {cardMark,applyMarkerSurfaces,applyMarkerInterface} from './marker-art.mjs';
import {IDENTITIES,unitSummary} from './identities.mjs';
import {PATHS,traitLabel} from './traits.mjs';
const $=id=>document.getElementById(id),enemy=cardPolicy(CHAMPION);
let c,s,selected,card,random,message,deploy=[],layout='original',guide=0,guideHidden=false,flash=null;
function fresh(){c=createLineage();deploy=[];layout='original';guide=0;guideHidden=false;start();}
function start(){s=c.battle;selected='0-0';card=null;random=battleRandom(s);flash=null;message='Select a troop and an order card, then a highlighted tile or target.';render();}
function art(u){return sprite(u.cls,u.side,u.id);}
function order(a){if(c.phase!=='battle'||!playCard(s,a))return;card=null;guide=guideAfter(guide,a.kind);flash=s.log.at(-1);message=describeOrder(s,flash);finishBattle(c);if(c.phase==='reward')guide=4;render();}
function end(){
 if(c.phase!=='battle'||s.active!==0)return;
 const from=s.log.length;
 if(!endLineageTurn(c,enemy,random))return;
 guide=guideAfter(guide,'pass');card=null;if(c.phase==='reward')guide=4;
 const events=s.log.slice(from),score=events.findLast(e=>e.kind==='score');
 flash=events.findLast(e=>e.kind==='strike'||e.kind==='move')||null;
 message=score?describeOrder(s,score):'Opponent finished its turn.';render();
}
function evolutionUI(){
 const el=$('evolution');el.hidden=c.phase!=='evolve';el.replaceChildren();if(el.hidden)return;
 const title=document.createElement('h2');title.id='choice-heading';title.textContent='Evolve before turn '+s.round;el.append(title);
 const info=document.createElement('p');info.textContent='Choose one permanent tactical evolution or recover health. The opponent also evolves. A chosen path cannot be changed; each has two ranks.';el.append(info);
 const options=document.createElement('div');options.className='evolution-options';el.append(options);
 for(const o of evolutionOffers(c)){
  const u=unit(s,o.unit),b=document.createElement('button'),span=document.createElement('span'),h=document.createElement('strong'),d=document.createElement('small');
  if(u)b.insertAdjacentHTML('afterbegin',sprite(u.cls,0,'evo-'+o.unit+'-'+(o.path||o.kind)));
  h.textContent=(u?CLASSES[u.cls].name+' · ':'')+o.name;d.textContent=o.description+(u?' · '+u.hp+'/'+profile(u).hp+' HP':'');
  span.append(h,d);b.append(span);
  b.onclick=()=>{if(chooseEvolution(c,o)){const chosen=c.evolutionHistory.slice(-2);message='Legion: '+chosen[0].text+' · Guard: '+chosen[1].text;render();}};options.append(b);
 }
}
function choiceUI(){
 evolutionUI();rewardUI();const dialog=$('choice-dialog');
 if(c.phase==='battle'){if(dialog.open)dialog.close();}
 else if(!dialog.open)dialog.showModal();
}
function rewardUI(){
 const el=$('reward');el.hidden=['battle','evolve'].includes(c.phase);el.replaceChildren();if(el.hidden)return;
 const h=document.createElement('h2');h.id='choice-heading';h.textContent=c.phase==='reward'?'Victory — choose one population reward':c.phase==='ready'?'Select your next deployment':c.phase==='won'?'Lineage victorious':'Lineage defeated';el.append(h);
 const p=document.createElement('p');p.textContent='Lost this battle: '+(c.history.at(-1)?.losses.join(', ')||'none');el.append(p);
 const button=(label,action)=>{const b=document.createElement('button');b.textContent=label;b.onclick=action;el.append(b);return b;};
 if(c.phase==='reward'){
 for(const o of lineageOffers(c)){
 for(const target of o.targets||[null]){
 const piece=c.population.find(x=>x.id===target);
 const label=o.kind==='mutation'?MUTATIONS[o.id].name+' → '+target+' · '+MUTATIONS[o.id].description:o.kind==='offspring'?'Offspring of '+target+' · '+ATLAS[piece.cls].process+' illustration · inherits '+MUTATIONS[piece.mutation].name:CARDS[o.id].name+' · add to deck · '+CARDS[o.id].kinds.join(' / ')+' · '+CARDS[o.id].cost+' CP';
 const rewardButton=button(label,()=>{if(lineageReward(c,{kind:o.kind,id:o.id,target})){deploy=defaultDeployment();render();}});rewardButton.insertAdjacentHTML('afterbegin',piece?sprite(piece.cls,0,'reward-'+o.kind+'-'+o.id+'-'+target):cardMark(o.id));rewardButton.classList.add('marker-reward');
 }}
 button('Skip reward',()=>{if(lineageReward(c,{kind:'skip'})){deploy=defaultDeployment();render();}});
 }else if(c.phase==='ready'){
 if(c.reward?.kind==='offspring'){const parent=c.population.find(p=>p.id===c.reward.target);const preview=document.createElement('div');preview.id='reproduction-preview';preview.innerHTML=reproduction(parent.cls,'reward');const caption=document.createElement('p');caption.textContent=ATLAS[parent.cls].process+' — educational illustration. One abstract reserve piece was added; this is not a biological yield or timing.';preview.append(caption);el.append(preview);}
 const info=document.createElement('p');info.textContent='Choose one to three pieces; no more than two modified pieces. Unselected pieces remain in reserve.';el.append(info);
 for(const piece of c.population.filter(x=>x.alive)){
 const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=deploy.includes(piece.id);input.onchange=()=>{deploy=input.checked?[...deploy,piece.id]:deploy.filter(x=>x!==piece.id);render();};label.append(input,document.createTextNode(piece.id+' '+CLASSES[piece.cls].name+' · '+MUTATIONS[piece.mutation].name+' · '+traitLabel(piece)));el.append(label);
 }
 const label=document.createElement('label'),sel=document.createElement('select');label.textContent='Choose abstract board: ';for(const name of LAYOUTS){const o=document.createElement('option');o.value=name;o.textContent=name;sel.append(o);}sel.value=layout;sel.onchange=()=>{layout=sel.value;save();};label.append(sel);el.append(label);
 button('Next battle',()=>{if(nextLineage(c,deploy,layout)){guide=3;start();}}).disabled=!validDeployment(c,deploy);
 }else {button('New run',fresh);}
}
function defaultDeployment(){
 const ids=[];for(const p of c.population.filter(p=>p.alive)){if(validDeployment(c,[...ids,p.id]))ids.push(p.id);}return ids;
}
function save(){
 try{localStorage.setItem(SAVE_KEY,encodeSave(c,deploy,layout,guide));$('save-status').textContent='Run saved locally';}catch{$('save-status').textContent='Local save unavailable';}
}
function mission(){
 const o=objective(s);$('campaign').replaceChildren(...Array.from({length:3},(_,i)=>{const el=document.createElement('span'),h=c.history.find(x=>x.stage===i);el.className=h?.winner===0?'complete':i===c.stage?'current':'';el.textContent='Battle '+(i+1)+(h?h.winner===0?' · won':' · lost':i===c.stage?' · current':' · ahead');return el;}));
 $('objective').textContent=c.phase==='battle'?'Goal: '+o.goal+' territory points · '+o.remaining[0]+' needed · zones held '+o.held[0]+' / '+o.held[1]+' · '+o.roundsLeft+' rounds left':c.phase==='evolve'?'Round complete — choose an evolution':c.phase==='won'?'Campaign complete — three victories':c.phase==='lost'?'Campaign ended — start a new run to try again':'Battle won — choose how your lineage progresses';
 $('guide').hidden=guideHidden||c.phase==='won'||c.phase==='lost';$('show-guide').hidden=!guideHidden||c.phase==='won'||c.phase==='lost';$('guide-text').textContent=GUIDE[guide];$('order-hint').textContent=c.phase==='battle'?orderHint(s,selected,card):'';
}
function renderRoster(){
 const roster=$('unit-roster');
 roster.replaceChildren(...Object.entries(IDENTITIES).map(([cls,i])=>{
 const item=document.createElement('details');item.className='unit-reference';
 const old=roster.querySelector('[data-class="'+cls+'"]');item.open=old?.open||false;item.dataset.class=cls;
 const head=document.createElement('summary');head.innerHTML=sprite(cls,0,'reference-'+cls)+'<span><strong>'+CLASSES[cls].name+'</strong><small>'+i.role+'</small><b>'+i.ability+'</b></span>';item.append(head);
 for(const [title,value] of [['Ability',i.rule],['Strength',i.strength],['Weakness',i.weakness],['How to use',i.use],['Evolution paths',Object.values(PATHS[cls]).map(p=>p.name+': '+p.levels.join(' → ')).join(' / ')]]){
 const p=document.createElement('p'),b=document.createElement('strong');b.textContent=title+': ';p.append(b,document.createTextNode(value));item.append(p);}
 const p=document.createElement('p'),q=CLASSES[cls];p.textContent='Base: '+q.hp+' HP · move '+q.move+' · range '+q.range+' · attack '+q.attack;item.append(p);
 return item;}));
}
function selectedDetails(u){
 const el=$('detail');el.replaceChildren();
 if(!u){el.textContent='Select a friendly organism.';return;}
 const v=unitSummary(s,u),h=document.createElement('h3');h.textContent=v.name+' — '+v.role;
 const art=document.createElement('div');art.className='selected-art';art.innerHTML=sprite(u.cls,u.side,'selected-portrait');
 const stats=document.createElement('p');stats.textContent=v.hp+'/'+v.maxHp+' HP · '+v.guard+' guard · move '+v.move+' · range '+v.range+' · attack '+v.attack;
 const status=document.createElement('p');status.textContent=v.movesLeft+' movement order'+(v.movesLeft===1?'':'s')+' left · '+(v.actionLeft?'Strike or Guard available':'Strike/Guard used')+' · '+traitLabel(u)+' · '+MUTATIONS[u.mutation].name;
 const ability=document.createElement('p');ability.textContent=v.ability+': '+v.rule+(u.cls==='H'?' ('+v.shieldTargets+' adjacent allies eligible)':'');
 const tip=document.createElement('p');tip.textContent=v.use;
 el.append(h,art,stats,status,ability,tip);
 if(u.trait){const e=document.createElement('p');e.textContent=traitLabel(u)+': '+PATHS[u.cls][u.trait.path].levels[u.trait.rank-1];el.append(e);}
}
function render(){
 $('score').textContent='BATTLE '+(c.stage+1)+'/3 · LEGION '+s.score[0]+' : '+s.score[1]+' GUARD · ROUND '+s.round+'/'+ROUND_LIMIT+' · '+s.cp+' CP';
 let u=unit(s,selected);if(!u||u.side!==0){selected=null;u=null;}
 selectedDetails(u);renderRoster();$('selection-summary').textContent=u?CLASSES[u.cls].name+' · '+u.hp+'/'+profile(u).hp+' HP · '+traitLabel(u):'Select a friendly unit';
 const actions=c.phase==='battle'?cardActions(s):[],chosen=actions.filter(a=>a.card===card&&a.unit===selected);if(card!==null&&!actions.some(a=>a.card===card))card=null;
 $('guard').disabled=!chosen.some(a=>a.kind==='guard');$('end').disabled=c.phase!=='battle';
 $('board').dataset.layout=s.layout;
 const focus=document.activeElement?.dataset?.xy;
 $('board').replaceChildren(...Array.from({length:WIDTH*HEIGHT},(_,i)=>{const x=i%WIDTH,y=Math.floor(i/WIDTH),v=at(s,x,y),z=s.zones.find(z=>z.x===x&&z.y===y),owner=z?zoneControl(s,z):null,b=document.createElement('button'),a=chosen.find(a=>a.kind==='move'&&a.x===x&&a.y===y||a.kind==='strike'&&a.target===v?.id);b.dataset.xy=key(x,y);b.className=(s.rocks.includes(key(x,y))?'rock ':'')+(z?'zone '+(owner===0?'friendly ':owner===1?'enemy ':''):'')+(a?a.kind==='strike'?'target ':'legal ':'')+(v&&v.id===selected?'selected ':'')+(v?.side===0&&card!==null&&actions.some(a=>a.card===card&&a.unit===v.id)?'compatible ':'')+(flash?.kind==='strike'&&v?.id===flash.target?'last-hit ':'')+(flash?.kind==='move'&&v?.id===flash.unit?'last-move ':'');b.innerHTML=(z?'<span class="zone-label">ZONE</span>':'')+(v?art(v)+'<span class="tag">'+CLASSES[v.cls].name+(v.trait?' '+v.trait.rank+'★':v.mutation!=='none'?'*':'')+' '+v.hp+' HP'+(v.guard?' / G'+v.guard:'')+'</span>':'');if(a?.kind==='strike'){const p=strikePreview(s,a);if(p){const tag=document.createElement('span');tag.className='preview';tag.textContent='−'+p.dealt+' HP';b.append(tag);b.title=p.dealt+' damage · '+p.blocked+' blocked'+(p.pierced?' · '+p.pierced+' guard bypassed':'')+' · '+p.remaining+' HP after hit';}}b.setAttribute('aria-label',key(x,y)+(z?' control zone':'')+(v?' '+(v.side?'enemy ':'friendly ')+CLASSES[v.cls].name+' '+v.hp+' health':'')+(a?' '+a.kind:''));b.onclick=()=>{if(c.phase!=='battle')return;if(v?.side===0){selected=v.id;render();}else if(a)order(a);};b.onkeydown=e=>{const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(d){e.preventDefault();$('board').querySelector('[data-xy="'+key(x+d[0],y+d[1])+'"]')?.focus();}};return b;}));if(focus)$('board').querySelector('[data-xy="'+focus+'"]')?.focus();
 $('hand').replaceChildren(...s.cards[0].hand.map((id,i)=>{const a=CARDS[id],b=document.createElement('button');b.className=card===i?'chosen':'';b.disabled=!actions.some(x=>x.card===i);b.setAttribute('aria-pressed',String(card===i));const eligible=[...new Set(actions.filter(x=>x.card===i).map(x=>CLASSES[unit(s,x.unit).cls].name))];b.title=b.disabled?(a.cost>s.cp?'Not enough command points':'No legal target or compatible troop'):eligible.join(', ');b.innerHTML=cardMark(id)+'<span>'+a.cost+' CP</span><strong>'+a.name+'</strong><span>'+a.kinds.join(' / ')+(a.cls?' · '+a.cls:'')+'</span><small>'+(eligible.length?eligible.join(' / '):a.cost>s.cp?'Not enough CP':'No legal order')+'</small>';b.onclick=()=>{card=card===i?null:i;if(card!==null&&!actions.some(x=>x.card===card&&x.unit===selected))selected=actions.find(x=>x.card===card)?.unit||null;render();};return b;}));
 $('lineage').replaceChildren(...['Population: '+c.population.filter(p=>p.alive).length+'/'+CAPACITY,...c.population.map(p=>p.id+' · '+CLASSES[p.cls].name+' · '+traitLabel(p)+' · '+MUTATIONS[p.mutation].name+' · '+(!p.alive?'lost':c.deployed.includes(p.id)?'deployed':'reserve')+' · generation '+p.generation),'Deck: '+c.deck.length+' cards · draw '+s.cards[0].draw.length+' · discard '+s.cards[0].discard.length].map(t=>{const p=document.createElement('p');p.textContent=t;return p;}));
 $('log').replaceChildren(...s.log.slice(-12).reverse().map(e=>{const li=document.createElement('li');li.textContent=(e.kind==='score'?'':e.side===0?'Legion: ':'Guard: ')+describeOrder(s,e);return li;}));
 $('message').textContent=message;choiceUI();mission();save();flash=null;
}
$('choice-dialog').addEventListener('cancel',e=>e.preventDefault());
$('guard').onclick=()=>{const a=cardActions(s).find(a=>a.card===card&&a.unit===selected&&a.kind==='guard');if(a)order(a);};$('end').onclick=end;$('restart').onclick=()=>{if(confirm('Start a new run? Your current lineage will be replaced.'))fresh();};
$('hide-guide').onclick=()=>{guideHidden=true;mission();};$('show-guide').onclick=()=>{guideHidden=false;mission();};
applyMarkerSurfaces(document.documentElement);applyMarkerInterface(document.documentElement);
let restored=null;try{restored=decodeSave(localStorage.getItem(SAVE_KEY));}catch{}
if(restored){({c,deploy,layout,guide}=restored);start();message='Previous run restored.';$('message').textContent=message;}else fresh();
prepareMicroArt().then(ready=>{if(ready)render();});
