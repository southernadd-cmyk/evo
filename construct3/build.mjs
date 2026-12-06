import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {markerCell,cardMark,applyMarkerSurfaces,applyMarkerInterface,installSourceOutline} from '../science/marker-art.mjs';
import {CARDS} from '../science/deck.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),out=path.resolve(root,'build/construct3');
await fs.rm(out,{recursive:true,force:true});await fs.mkdir(out,{recursive:true});
const write=async(name,content)=>{const dst=path.join(out,name);await fs.mkdir(path.dirname(dst),{recursive:true});await fs.writeFile(dst,content)};
const json=(name,object)=>write(name,JSON.stringify(object,null,'\t'));
let serial=310000000000000,uid=500000,imageId=7200000;const sid=()=>++serial;
const items=(...items)=>({items,subfolders:[]});
const files=['arena','matrix','traits','fuzzy','deck','lineage','champion','identities','playability'];
const scripts=['main.js',...files.map(s=>s+'.js')];
const types=['Art','Label'];
const manifest={
 projectFormatVersion:1,savedWithRelease:50603,name:'EVO',runtime:'c3',useWorker:'no',bundleAddons:false,
 usedAddons:[{type:'plugin',id:'Sprite',name:'Sprite',author:'Scirra',bundled:false},{type:'plugin',id:'Text',name:'Text',author:'Scirra',bundled:false}],
 uniqueId:'evo3c6d021b',objectTypes:items(...types),functionsName:'Functions',autosaveData:null,containers:[],families:items(),
 layouts:items('Encounter'),eventSheets:items('Encounter events'),rootFileFolders:{script:items(...scripts.map(name=>({name,type:'application/javascript',sid:sid(),'script-info':{purpose:name==='main.js'?'main':'none'}}))),sound:items(),music:items(),video:items(),font:items(),icon:items(),general:items()},timelines:items(),flowcharts:items(),models3d:items(),
 properties:{description:'A tactical marker-illustrated tabletop game',version:'0.1.0.0',autoIncrementVersion:false,author:'Adam Clement',authorEmail:'',authorWebsite:'',appId:'',saveLLMContextFile:false,pixelRounding:false,fov:Math.PI/4,useLoaderLayout:false,fullscreenMode:'letterbox-scale',fullscreenQuality:'high',viewportFit:'auto',backgroundColor:[.13,.17,.14,1],splashColor:[.13,.17,.14,1],useThemeColor:false,themeColor:[.13,.17,.14,1],orientations:'landscape',webgpu:'auto',multitexturing:'auto',gpuPreference:'high-performance',framerateMode:'vsync',fixedFramerate:60,sampling:'trilinear',downscaling:'medium',renderingMode:'auto',anisotropicFiltering:'auto',zNear:1,zFar:10000,maxSpriteSheetSize:2048,loaderStyle:'splash',preloadSounds:true,uidAllocationMode:'random',zAxisScale:'regular',cordovaiOSScheme:'app',cordovaAndroidScheme:'https',exportFileStructure:'folders',scriptsType:'module'},
 viewportWidth:1280,viewportHeight:720,firstLayout:'Encounter'
};
await json('project.c3proj',manifest);
await json('eventSheets/Encounter events.json',{name:'Encounter events',events:[],sid:sid()});
for(const name of files){
 const src=await fs.readFile(path.join(root,'science',name+'.mjs'),'utf8');
 await write('scripts/'+name+'.js',src.replace(/(from\s+['"]\.\/[^'"]+)\.mjs(['"])/g,'$1.js$2'));
}
await write('scripts/main.js',await fs.readFile(path.join(root,'construct3','main.js'),'utf8'));
const props=(name,plugin)=>({name,'plugin-id':plugin,sid:sid(),isGlobal:false,editorNewInstanceIsReplica:false,instanceVariables:[],behaviorTypes:[],effectTypes:[]});
await json('objectTypes/Label.json',props('Label','Text'));
const assets={};const add=(name,svg,width,height)=>{assets[name]={svg,width,height}};
const normalize=svg=>svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ');
try{installSourceOutline(JSON.parse(await fs.readFile(path.join(root,'science/generated-art/manifest.json'),'utf8')))}catch{}
for(const cls of ['S','H','X'])for(const side of [0,1])add('cell'+cls+side,normalize(markerCell(cls,side,'c3-'+cls+side)),192,160);
for(const id of Object.keys(CARDS))add('card'+id,normalize(cardMark(id)),128,80);
const styles={};const fake={style:{setProperty(k,v){styles[k]=v}},dataset:{}};
applyMarkerSurfaces(fake);applyMarkerInterface(fake);
function fromStyle(name,k,w,h){
 const raw=styles[k];
 const match=raw?.match(/^url\("data:image\/svg\+xml,(.*)"\)$/);
 if(!match)throw Error('Missing marker surface '+k);
 let svg=decodeURIComponent(match[1]);
 if(name==='paper')svg=svg.replace(/(<svg[^>]*>)/,'$1<rect width="100%" height="100%" fill="#f5f0e6"/>');
 add(name,svg,w,h);
}
for(const [name,k,w,h] of [['field','--marker-field',900,700],['debris','--marker-debris',128,128],['ring','--marker-ring',128,128],['paper','--ui-paper',280,200],['grid','--ui-grid',100,100],['frame','--ui-panel',200,120],['button','--ui-button',200,120],['active','--ui-active',200,120],['shade','--ui-shade',200,120],['rust','--ui-rust',200,120],['target','--ui-cross',100,100],['rule','--ui-rule',300,30]])fromStyle(name,k,w,h);
const animations=[];
for(const [name,a] of Object.entries(assets)){
 const file='art-'+name.toLowerCase()+'-000.png',svgPath=path.join(out,'_svg',name+'.svg'),pngPath=path.join(out,'images',file);
 await fs.mkdir(path.dirname(svgPath),{recursive:true});await fs.mkdir(path.dirname(pngPath),{recursive:true});await fs.writeFile(svgPath,a.svg);
 const p=spawnSync('python',['-c','import cairosvg,sys; cairosvg.svg2png(url=sys.argv[1],write_to=sys.argv[2],output_width=int(sys.argv[3]),output_height=int(sys.argv[4]))',svgPath,pngPath,String(a.width),String(a.height)],{encoding:'utf8'});
 if(p.status!==0)throw Error('Raster failed '+name+' '+p.stderr);
 animations.push({frames:[{width:a.width,height:a.height,originX:.5,originY:.5,originalSource:'',exportFormat:'lossless',exportQuality:.8,fileType:'image/png',imageSpriteId:++imageId,useCollisionPoly:false,duration:1,tag:''}],sid:sid(),name,isLooping:false,isPingPong:false,repeatCount:1,repeatTo:0,speed:0});
}
await fs.rm(path.join(out,'_svg'),{recursive:true,force:true});
await json('objectTypes/Art.json',{...props('Art','Sprite'),animations:items(...animations)});
const world=(x,y,w,h,origin)=>({x,y,width:w,height:h,originX:origin,originY:origin,color:[1,1,1,1],z:0,angle:0});
const instance=(type,properties,world)=>({type,properties,uid:++uid,sid:sid(),tags:'',instanceVariables:{},behaviors:{},showing:true,locked:false,world});
const artInstance=(name,x,y,w,h,visible=true)=>instance('Art',{'initially-visible':visible,'initial-animation':name,'initial-frame':0,'enable-collisions':false,'live-preview':false},world(x,y,w,h,.5));
const labelInstance=(text,x,y,w,h)=>instance('Label',{text,'enable-bbcode':false,font:'Arial',size:16,'line-height':0,bold:false,italic:false,color:[.16,.18,.13,1],'horizontal-alignment':'left','vertical-alignment':'top',wrapping:'word','text-direction':'ltr','icon-set':-1,'initially-visible':true,origin:'top-left','read-aloud':false},world(x,y,w,h,0));
const layer=(name,instances=[],transparent=true)=>({name,overriden:0,subLayers:[],instances,sid:sid(),effectTypes:[],isInitiallyVisible:true,isInitiallyInteractive:true,isHTMLElementsLayer:false,color:[1,1,1,1],backgroundColor:[.96,.94,.89,1],isTransparent:transparent,sampling:'auto',parallaxX:1,parallaxY:1,scaleRate:1,forceOwnTexture:false,renderingMode:'2d',drawOrder:'z-order',useRenderCells:false,blendMode:'normal',zElevation:0,global:false});
const initial=[artInstance('paper',640,360,1280,720),artInstance('field',350,326,630,490)];
// These two visible editor specimens are also object defaults for native runtime creation.
await json('layouts/Encounter.json',{name:'Encounter',layers:[layer('Field',initial,false),layer('Pieces',[artInstance('cellS0',-100,-100,84,70,false)]),layer('HUD',[labelInstance('EVO — Encounter',40,18,600,40)]),layer('Overlay')],sid:sid(),'nonworld-instances':[],effectTypes:[],width:1280,height:720,unboundedScrolling:false,sampling:'auto',vpX:.5,vpY:.5,projection:'orthographic',eventSheet:'Encounter events'});
// Check every manifest reference, image filename and module import before packaging.
for(const name of scripts)await fs.access(path.join(out,'scripts',name));
for(const a of animations)await fs.access(path.join(out,'images','art-'+a.name.toLowerCase()+'-000.png'));
for(const name of types)await fs.access(path.join(out,'objectTypes',name+'.json'));
console.log('Native project folder built:',out,'with',animations.length,'marker animations');
