// Integration smoke test with a deliberately limited runtime double.
// This does NOT execute the proprietary Construct runtime.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const out=fileURLToPath(new URL('../build/construct3/',import.meta.url));
const project=JSON.parse(await fs.readFile(path.join(out,'project.c3proj'),'utf8'));
const type=JSON.parse(await fs.readFile(path.join(out,'objectTypes/Art.json'),'utf8'));
const names=new Set(type.animations.items.map(a=>a.name));
for(const a of names)await fs.access(path.join(out,'images','art-'+a.toLowerCase()+'-000.png'));
const events=new Map(),sprites=[],texts=[];
const objectType=(list,isArt)=>({
 getAllInstances:()=>list.filter(x=>!x.dead),
 createInstance(layer,x,y){assert.ok(['Field','Pieces','HUD','Overlay'].includes(layer));const o={layer,x,y,dead:false,destroy(){this.dead=true}};
 if(isArt)o.setAnimation=name=>{assert.ok(names.has(name),name);o.animation=name};list.push(o);return o;}
});
const runtime={objects:{Art:objectType(sprites,true),Label:objectType(texts,false)},layout:{getLayer:()=>({cssPxToLayer:(x,y)=>[x,y]})},dt:1/60,addEventListener(name,fn){events.set(name,fn)}};
const {mount}=await import(pathToFileURL(path.join(out,'scripts/main.js')));
const {cardActions}=await import(pathToFileURL(path.join(out,'scripts/deck.js')));
const ui=mount(runtime,null),click=(x,y)=>events.get('pointerdown')({clientX:x,clientY:y});
assert.equal(ui.getState().phase,'battle');
const s=ui.getState().battle,a=cardActions(s).find(a=>a.kind==='move');
assert.ok(a);
click(36+a.card*126+60,650);
const u=s.units.find(u=>u.id===a.unit);
click(36+(u.x+.5)*70,100+(u.y+.5)*70);
click(36+(a.x+.5)*70,100+(a.y+.5)*70);
assert.equal(u.x,a.x);assert.equal(u.y,a.y);
events.get('tick')();click(1100,550);
assert.equal(ui.getState().phase,'evolve');
click(200,235);assert.equal(ui.getState().phase,'battle');
for(const o of [...sprites,...texts].filter(o=>!o.dead))assert.ok(Number.isFinite(o.x)&&Number.isFinite(o.y));
assert.equal(project.runtime,'c3');
console.log('Construct project references and scene controller smoke passed (runtime double only).');
