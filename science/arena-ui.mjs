import {createArena,legalActions,apply,unit,at,zoneControl,CLASSES,WIDTH,HEIGHT,GOAL,ROUND_LIMIT,baseline,key} from './arena.mjs';
import {rng} from './matrix.mjs';
const $=id=>document.getElementById(id);
let s,selected,random,message;
function fresh(){s=createArena();selected='0-0';random=rng(s.seed);message='Select a troop, then a highlighted destination or target.';render();}
function art(u){const col=u.side?'#c78b7c':'#a8c58e',dark=u.side?'#764b48':'#59764f';const shape=u.cls==='S'?'<rect x="8" y="19" width="64" height="32" rx="16"/><path d="M20 31q15-12 30 4" fill="none" stroke-width="2"/>':u.cls==='H'?'<path d="M10 35Q0 15 24 16Q36-2 48 13Q77 5 72 30Q89 52 63 53Q51 72 31 57Q6 66 10 35Z"/>':'<path d="M28 5H52L64 20L52 34H28L16 20Z"/><path d="M40 34V51M22 65L40 51L58 65" fill="none" stroke-width="4"/>';return '<svg viewBox="0 0 80 70" aria-hidden="true"><g fill="'+col+'" stroke="'+dark+'" stroke-width="2">'+shape+'</g><ellipse cx="39" cy="'+(u.cls==='X'?19:35)+'" rx="9" ry="6" fill="'+dark+'"/></svg>';}
function order(a){if(!apply(s,a))return;message=a.kind==='strike'?'Strike resolved.':a.kind==='guard'?'Guard prepared.':'Troop moved.';render();}
function end(){if(s.winner!==null||s.active!==0)return;apply(s,{kind:'pass'});while(s.winner===null&&s.active===1){apply(s,baseline(s,random));}message=s.winner===null?'Your orders. Zones score after both sides act.':s.winner==='draw'?'Draw.':s.winner===0?'Victory.':'Defeat.';render();}
function render(){
 $('score').textContent='LEGION '+s.score[0]+' : '+s.score[1]+' GUARD · ROUND '+s.round+'/'+ROUND_LIMIT+' · '+s.cp+' CP';
 const actions=legalActions(s),u=unit(s,selected);if(!u||u.side!==0)selected=null;
 $('detail').textContent=u?CLASSES[u.cls].name+' · '+u.hp+'/'+CLASSES[u.cls].hp+' HP · move '+CLASSES[u.cls].move+' · range '+CLASSES[u.cls].range+' · guard '+u.guard:'Select a friendly troop.';
 $('guard').disabled=!actions.some(a=>a.kind==='guard'&&a.unit===selected);$('end').disabled=s.winner!==null;
 const focus=document.activeElement?.dataset?.xy;
 $('board').replaceChildren(...Array.from({length:WIDTH*HEIGHT},(_,i)=>{const x=i%WIDTH,y=Math.floor(i/WIDTH),v=at(s,x,y),z=s.zones.find(z=>z.x===x&&z.y===y),owner=z?zoneControl(s,z):null,b=document.createElement('button'),a=actions.find(a=>a.unit===selected&&(a.kind==='move'&&a.x===x&&a.y===y||a.kind==='strike'&&a.target===v?.id));b.dataset.xy=key(x,y);b.className=(s.rocks.includes(key(x,y))?'rock ':'')+(z?'zone '+(owner===0?'friendly ':owner===1?'enemy ':''):'')+(a?a.kind==='strike'?'target ':'legal ':'')+(v&&v.id===selected?'selected':'');b.innerHTML=(z?'<span class="zone-label">ZONE</span>':'')+(v?art(v)+'<span class="tag">'+v.cls+' '+v.hp+' HP'+(v.guard?' / G'+v.guard:'')+'</span>':'');b.setAttribute('aria-label',key(x,y)+(z?' control zone':'')+(v?' '+(v.side?'enemy ':'friendly ')+CLASSES[v.cls].name+' '+v.hp+' health':'')+(a?' '+a.kind:''));b.onclick=()=>{if(s.winner!==null)return;if(v?.side===0){selected=v.id;render();}else if(a)order(a);};b.onkeydown=e=>{const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(d){e.preventDefault();$('board').querySelector('[data-xy="'+key(x+d[0],y+d[1])+'"]')?.focus();}};return b;}));if(focus)$('board').querySelector('[data-xy="'+focus+'"]')?.focus();
 $('log').replaceChildren(...s.log.slice(-12).reverse().map(e=>{const li=document.createElement('li');li.textContent=e.kind==='score'?'Zones: +'+e.awarded.join(' / +'):(e.side===0?'Legion: ':'Guard: ')+e.kind+(e.kind==='strike'?' '+e.dealt+' damage':'');return li;}));
 $('message').textContent=s.winner!==null?(s.winner==='draw'?'Draw':s.winner===0?'Victory':'Defeat')+' · '+s.reason:message;
}
$('guard').onclick=()=>order({kind:'guard',unit:selected});$('end').onclick=end;$('restart').onclick=fresh;fresh();
