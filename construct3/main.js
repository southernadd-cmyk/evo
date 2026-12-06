import {createLineage,endLineageTurn,evolutionOffers,chooseEvolution,finishBattle,lineageOffers,lineageReward,nextLineage,validDeployment} from './lineage.js';
import {cardActions,playCard,cardPolicy,CARDS} from './deck.js';
import {living,unit,at,profile,CLASSES,key,zoneControl,MUTATIONS} from './arena.js';
import {CHAMPION} from './champion.js';
import {IDENTITIES,unitSummary} from './identities.js';
import {traitLabel} from './traits.js';
import {battleRandom,describeOrder,strikePreview,decodeSave,encodeSave} from './playability.js';
const W=1280,H=720,T=70,BX=36,BY=100,INK=[.16,.18,.13],GREEN=[.18,.35,.24],RUST=[.65,.29,.21];
const cell=(x,y)=>[BX+(x+.5)*T,BY+(y+.5)*T];
const enemy=cardPolicy(CHAMPION);
export function mount(runtime,storage=globalThis.localStorage){
 let c,s,r,selected=null,card=null,message='',hits=[],nodes=[],pieces=new Map(),anim=[],busy=false,deploy=[],overlay='';let restored;
 try{restored=decodeSave(storage?.getItem('evo-construct-v1'));}catch{}
 c=restored?.c||createLineage();deploy=restored?.deploy||[];s=c.battle;r=battleRandom(s);
 const save=()=>{try{storage?.setItem('evo-construct-v1',encodeSave(c,deploy,c.layout,3));}catch{}};
 const nativeLayer=l=>l==='Pieces'?'Field':l==='Overlay'?'HUD':l;
 const art=(name,layer,x,y,w,h,opacity=1)=>{
  const o=runtime.objects.Art.createInstance(nativeLayer(layer),x,y);o.setAnimation(name);o.width=w;o.height=h;o.opacity=opacity;o.isVisible=true;nodes.push(o);return o;
 };
 const label=(txt,layer,x,y,w,h,size=18,col=INK,align='left')=>{
  const o=runtime.objects.Label.createInstance(nativeLayer(layer),x,y);o.width=w;o.height=h;o.text=String(txt);o.sizePt=size*.75;o.fontColor=col;o.horizontalAlign=align;o.isVisible=true;nodes.push(o);return o;
 };
 const hit=(x,y,w,h,fn)=>hits.push({x,y,w,h,fn});
 const button=(txt,x,y,w,h,fn,enabled=true,layer='HUD',active=false)=>{
  art(active?'active':'button',layer,x+w/2,y+h/2,w,h,enabled?1:.35);
  label(txt,layer,x+6,y+7,w-12,h-8,17,enabled?INK:[.5,.49,.44],'center');
  if(enabled)hit(x,y,w,h,fn);
 };
 const clear=()=>{for(const o of nodes)o.destroy();nodes=[];hits=[];pieces.clear();};
 const start=()=>{s=c.battle;r=battleRandom(s);selected=living(s).find(u=>u.side===0)?.id||null;card=null;overlay='';message='Select a cell, then a card and a highlighted target.';draw();};
 function newRun(){c=createLineage();deploy=[];start();}
 function chooseCard(i){const choices=cardActions(s).filter(a=>a.card===i);if(!choices.length)return;card=i;if(!choices.some(a=>a.unit===selected))selected=choices[0].unit;draw();}
 function resolve(a){
  if(c.phase!=='battle'||busy||!playCard(s,a))return;
  const old=pieces.get(a.unit)?.art;const last=old?[old.x,old.y]:null;
  card=null;const e=s.log.at(-1);message=describeOrder(s,e);finishBattle(c);draw();
  if(e.kind==='move'){const p=pieces.get(e.unit);if(p&&last){p.art.x=last[0];p.art.y=last[1];anim.push({o:p.art,x:cell(e.x,e.y)[0],y:cell(e.x,e.y)[1]-5});}}
 }
 function end(){
  if(c.phase!=='battle'||busy)return;
  const before=new Map(living(s).map(u=>[u.id,cell(u.x,u.y)]));
  endLineageTurn(c,enemy,r);card=null;
  const score=s.log.findLast(e=>e.kind==='score');message=score?describeOrder(s,score):'Round completed.';
  draw();for(const u of living(s).filter(x=>x.side===1)){const p=pieces.get(u.id),old=before.get(u.id),dest=cell(u.x,u.y);if(p&&old&&(old[0]!==dest[0]||old[1]!==dest[1])){p.art.x=old[0];p.art.y=old[1]-5;anim.push({o:p.art,x:dest[0],y:dest[1]-5});}}
 }
 function drawBoard(){
  art('field','Field',BX+315,BY+245,630,490);
  for(let y=0;y<7;y++)for(let x=0;x<9;x++){
   const [cx,cy]=cell(x,y),v=at(s,x,y),zone=s.zones.find(z=>z.x===x&&z.y===y);
   art('grid','Field',cx,cy,T,T,.7);
   if(s.rocks.includes(key(x,y)))art('debris','Field',cx,cy,65,65);
   if(zone){const owner=zoneControl(s,zone);if(owner!==null)art(owner===0?'shade':'rust','Field',cx,cy,T,T);art('ring','Field',cx,cy,65,65);}
   const a=chosen().find(a=>a.kind==='move'&&a.x===x&&a.y===y||a.kind==='strike'&&v&&a.target===v.id);
   if(a)art(a.kind==='strike'?'target':'active','Field',cx,cy,T,T);
   if(v){
    if(v.id===selected)art('active','Field',cx,cy,T,T);
    const o=art('cell'+v.cls+v.side,'Pieces',cx,cy-5,64,54);
    pieces.set(v.id,{art:o});
    label((v.trait?traitLabel(v):CLASSES[v.cls].name)+' '+v.hp+'HP','Pieces',cx-34,cy+19,68,20,11,v.side?RUST:GREEN,'center');
    if(a?.kind==='strike'){const p=strikePreview(s,a);label('-'+p.dealt,'HUD',cx+10,cy-30,35,22,15,RUST);}
   }
   if(c.phase==='battle')hit(cx-T/2,cy-T/2,T,T,()=>{if(a&&a.kind==='strike')resolve(a);else if(v?.side===0){selected=v.id;draw();}else if(a)resolve(a);});
  }
 }
 const chosen=()=>c.phase==='battle'?cardActions(s).filter(a=>a.unit===selected&&a.card===card):[];
 function drawHUD(){
  label('EVO', 'HUD',36,15,200,48,36);
  label('ENCOUNTER '+(c.stage+1)+' / 3', 'HUD',240,20,260,32,21);
  label('ROUND '+s.round+'   •   '+s.cp+' CP', 'HUD',730,20,300,35,22);
  art('rule','HUD',640,67,1210,12);
  label('LEGION '+s.score[0]+'   /   '+s.score[1]+' GUARD', 'HUD',36,71,630,27,18,GREEN);
  label('Control zones • first to 7 points', 'HUD',706,71,530,28,17);
  const u=unit(s,selected);
  if(u){const p=unitSummary(s,u);
   art('cell'+u.cls+u.side,'HUD',810,176,180,145);
   label(CLASSES[u.cls].name.toUpperCase(),'HUD',918,110,320,36,26,GREEN);
   label(p.role+'  /  '+traitLabel(u),'HUD',918,147,320,40,18);
   label(p.hp+'/'+p.maxHp+' HP   •   '+p.guard+' guard\nMove '+p.move+'   •   Range '+p.range+'\n'+p.movesLeft+' moves left  /  '+(p.actionLeft?'action ready':'action used'),'HUD',918,193,322,90,17);
   label(p.ability+'\n'+p.rule,'HUD',706,275,530,82,18);
   label(p.use,'HUD',706,363,530,58,17);
  }else label('Choose a friendly organism.','HUD',706,130,520,45,22);
  art('rule','HUD',975,435,530,8);
  label(message,'HUD',706,449,530,70,18);
  const g=chosen().find(a=>a.kind==='guard');
  button('Guard',706,526,240,57,()=>resolve(g),!!g);
  button('End round',956,526,280,57,end,c.phase==='battle','HUD',true);
  const hand=s.cards[0].hand,actions=c.phase==='battle'?cardActions(s):[];
  const cw=126;
  for(let i=0;i<hand.length;i++){const id=hand[i],a=CARDS[id],x=36+i*cw,enabled=actions.some(v=>v.card===i);
   art(card===i?'active':'button','HUD',x+60,655,120,112,enabled?1:.36);
   art('card'+id,'HUD',x+60,625,56,35,enabled?1:.36);
   label(a.name,'HUD',x+5,648,110,38,15,INK,'center');
   label(a.cost+' CP • '+a.kinds.join('/'),'HUD',x+5,686,110,23,12,INK,'center');
   if(enabled)hit(x,598,120,112,()=>chooseCard(i));
  }
  label('Field notes','HUD',706,598,220,28,18);
  label(s.log.slice(-3).map(e=>describeOrder(s,e)).join('\n'),'HUD',706,629,530,80,14);
  button('New run',1100,12,140,42,()=>{overlay='restart';draw();},true);
 }
 function modal(title,description,opts){
  hits=[];art('paper','Overlay',640,360,1280,720,1);art('frame','Overlay',640,360,1170,660);
  label(title,'Overlay',86,49,1108,54,34,GREEN);label(description,'Overlay',86,106,1108,60,18);
  const cols=3,ww=355,hh=Math.min(140,Math.floor(475/Math.max(1,Math.ceil(opts.length/cols))));
  opts.forEach((o,i)=>{const x=86+i%cols*368,y=175+Math.floor(i/cols)*hh;
   art('button','Overlay',x+ww/2,y+(hh-7)/2,ww,hh-7);
   if(o.cls)art('cell'+o.cls+'0','Overlay',x+39,y+hh/2,68,57);
   const off=o.cls?79:12;
   label(o.title,'Overlay',x+off,y+8,ww-off-10,35,19,GREEN);
   label(o.detail||'','Overlay',x+off,y+43,ww-off-10,hh-48,15);
   hit(x,y,ww,hh-7,o.fn);
  });
 }
 function drawChoice(){
  if(overlay==='restart'){modal('Start a new lineage?','The current run will be replaced.',[{title:'Start again',fn:newRun},{title:'Continue',fn:()=>{overlay='';draw();}}]);return;}
  if(c.phase==='evolve'){modal('EVOLVE','Choose one path upgrade or recover. The opposing army evolves too.',evolutionOffers(c).map(o=>({title:o.name,detail:o.description,cls:unit(s,o.unit)?.cls,fn:()=>{if(chooseEvolution(c,o)){message=c.evolutionHistory.slice(-2).map(e=>e.text).join(' / ');draw();}}})));return;}
  if(c.phase==='reward'){
   const opts=lineageOffers(c).flatMap(o=>(o.targets||[null]).map(target=>{
    const p=c.population.find(p=>p.id===target);
    return {title:o.kind==='card'?CARDS[o.id].name:o.kind==='mutation'?MUTATIONS[o.id].name:'New offspring',detail:o.kind==='mutation'?MUTATIONS[o.id].description:o.kind==='card'?'Add to your deck':'Inherit '+traitLabel(p),cls:p?.cls,fn:()=>{if(lineageReward(c,{kind:o.kind,id:o.id,target})){deploy=c.population.filter(p=>p.alive).map(p=>p.id).filter((_,i,a)=>validDeployment(c,a.slice(0,i+1)));draw();}}};
   }));opts.push({title:'Skip reward',fn:()=>{lineageReward(c,{kind:'skip'});deploy=c.population.filter(p=>p.alive).slice(0,3).map(p=>p.id);while(!validDeployment(c,deploy)&&deploy.length)deploy.pop();draw();}});
   modal('VICTORY','Choose a reward for your lineage.',opts);return;
  }
  if(c.phase==='ready'){
   const opts=c.population.filter(p=>p.alive).map(p=>({title:(deploy.includes(p.id)?'SELECTED • ':'')+CLASSES[p.cls].name,cls:p.cls,detail:p.id+' · '+traitLabel(p)+' · '+MUTATIONS[p.mutation].name,fn:()=>{const ids=deploy.includes(p.id)?deploy.filter(id=>id!==p.id):[...deploy,p.id];if(!ids.length||validDeployment(c,ids)){deploy=ids;draw();}}}));
   if(validDeployment(c,deploy))opts.push({title:'Next encounter',detail:'Deploy '+deploy.length+' organisms',fn:()=>{if(nextLineage(c,deploy,['original','channels','islands'][c.stage+1]||'open'))start();}});
   modal('SELECT YOUR LINEAGE','Deploy one to three organisms; at most two may carry legacy mutations.',opts);return;
  }
  if(c.phase==='won'||c.phase==='lost')modal(c.phase==='won'?'LINEAGE VICTORIOUS':'LINEAGE LOST','Your run has ended.',[{title:'New lineage',fn:newRun}]);
 }
 function draw(){
  anim=[];clear();art('paper','Field',640,360,W,H);drawBoard();drawHUD();drawChoice();save();
 }
 function pointer(e){
  const layer=runtime.layout.getLayer('HUD'),[x,y]=layer.cssPxToLayer(e.clientX,e.clientY);
  const target=hits.findLast(h=>x>=h.x&&y>=h.y&&x<h.x+h.w&&y<h.y+h.h);if(target)target.fn();
 }
 runtime.addEventListener('pointerdown',pointer);
 runtime.addEventListener('tick',()=>{const t=Math.min(1,runtime.dt*12);for(const a of anim){a.o.x+=(a.x-a.o.x)*t;a.o.y+=(a.y-a.o.y)*t;}anim=anim.filter(a=>Math.abs(a.o.x-a.x)+Math.abs(a.o.y-a.y)>.5);});
 // Remove the design-time default instances before creating the native scene.
 for(const type of [runtime.objects.Art,runtime.objects.Label])for(const o of type.getAllInstances())o.destroy();
 start();return {draw,getState:()=>c};
}
if(typeof runOnStartup==='function')runOnStartup(async runtime=>{runtime.addEventListener('afterprojectstart',()=>mount(runtime));});
