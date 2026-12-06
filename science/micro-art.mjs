// SCI07 visual-only artwork. No gameplay or biological parameters.
export const ATLAS=Object.freeze({
 S:Object.freeze({name:'Rod-shaped cell',reference:'Bacillus subtilis',method:'Phase contrast and TEM',credit:'Kookaburra (2004); Allon Weiner, Weizmann Institute (2006)',licence:'Public domain (author release)',page:'https://commons.wikimedia.org/wiki/File:Bacillus_subtilis_(2).jpg',image:'https://upload.wikimedia.org/wikipedia/commons/6/6a/Bacillus_subtilis_%282%29.jpg',secondary:'https://commons.wikimedia.org/wiki/File:Bacillus_subtilis.jpg',sha1:'88cf7f25c5ebfc6a4ef97471403d8362fb4d75c7',description:'Elongated rod, rounded ends and a visible optical rim. The separate TEM cross-section informs texture, not rod length.',process:'Binary fission',processSource:'https://openstax.org/books/microbiology/pages/9-1-how-microbes-grow'}),
 H:Object.freeze({name:'Budding cell',reference:'Saccharomyces cerevisiae',method:'Bright-field microscopy',credit:'CDC / Dr. Hardin (1965), PHIL 22979',licence:'Public domain; credit CDC, Dr. Hardin and CDC website',page:'https://wwwn.cdc.gov/PHIL/Details.aspx?pid=22979',image:'https://wwwn.cdc.gov/phil/PHIL_Images/22979/22979_lores.jpg',description:'Rounded and oval cell bodies with a visible outline and smaller attached buds.',process:'Budding',processSource:'https://openstax.org/books/microbiology/pages/5-3-fungi'}),
 X:Object.freeze({name:'Flagellated cell',reference:'Chlamydomonas reinhardtii',method:'Scanning electron microscopy',credit:'Dartmouth Electron Microscope Facility, Dartmouth College',licence:'Public domain (author release)',page:'https://commons.wikimedia.org/wiki/File:Chlamydomonas_(10000x).jpg',image:'https://upload.wikimedia.org/wikipedia/commons/b/b9/Chlamydomonas_%2810000x%29.jpg',description:'Ovoid cell body with two long flagella. The sprite compresses the flagella to fit its tile.',process:'Multiple fission',processSource:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4409525/'})
});
// Hand-authored morphology-inspired silhouettes, not segmented or measured microscopy.
const silhouettes={S:'M22 26 C13 26 8 33 8 40 S13 54 22 54 L61 54 C72 54 79 48 79 40 S72 26 61 26 Z',H:'M31 12 C13 14 6 31 10 49 C14 65 34 73 50 63 C65 55 69 34 59 21 C53 13 42 10 31 12 Z',X:'M29 12 C13 14 7 29 12 44 C17 61 34 65 48 58 C63 52 66 36 58 23 C52 14 42 10 29 12 Z'};
const palettes=[['#eff6cf','#92b9a0','#426f68','#b3e0c3'],['#ffe4b5','#b98371','#75434d','#f5bea0']];
const safe=id=>String(id).replace(/[^a-zA-Z0-9_-]/g,'-');
let derivedReady=false;
export function hasDerivedArt(){return derivedReady;}
export async function prepareMicroArt(){
 if(typeof Image==='undefined')return false;
 const load=name=>new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img.naturalWidth>0);img.onerror=()=>resolve(false);img.src=new URL('./generated-art/'+name,import.meta.url).href;});
 derivedReady=(await Promise.all(['alga-legion.png','alga-guard.png'].map(load))).every(Boolean);
 return derivedReady;
}
export function sprite(cls,side=0,id='sample'){
 if(!Object.hasOwn(ATLAS,cls))throw RangeError('Unknown visual class');
 const p=palettes[side===1?1:0],uid='micro-'+safe(id),shape=silhouettes[cls];
 const extras=cls==='H'?'<ellipse cx="66" cy="30" rx="12" ry="15" fill="url(#'+uid+'-fill)" stroke="'+p[0]+'" stroke-width="1.7"/><path d="M55 24 Q61 29 57 37" stroke="'+p[0]+'" fill="none" opacity=".65"/>':cls==='X'?'<g fill="none" stroke-linecap="round"><path d="M56 29 Q76 16 91 9 M59 34 Q74 38 92 62" stroke="'+p[3]+'" stroke-width="2.2"/><path d="M56 29 Q76 16 91 9 M59 34 Q74 38 92 62" stroke="'+p[0]+'" stroke-width=".7"/></g>':'';
 if(cls==='X'&&derivedReady){
 const href=new URL('./generated-art/alga-'+(side===1?'guard':'legion')+'.png',import.meta.url).href;
 return '<svg class="micro-sprite" viewBox="0 0 96 80" aria-hidden="true" data-art="X" data-art-mode="source-pixels">'+extras+'<image href="'+href+'" x="5" y="13" width="65" height="51" preserveAspectRatio="xMidYMid meet"/></svg>';
 }
 // Fixed decorative grain, not a scientific measurement.
 let dots='';for(let i=0;i<54;i++){const x=8+(i*37%67),y=11+(i*23%58),r=.55+(i*7%9)/9;dots+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" opacity="'+(.10+(i%4)*.08)+'"/>';}
 return '<svg class="micro-sprite" viewBox="0 0 96 80" aria-hidden="true" data-art="'+cls+'"><defs><radialGradient id="'+uid+'-fill" cx="32%" cy="24%" r="80%"><stop stop-color="'+p[0]+'"/><stop offset=".38" stop-color="'+p[1]+'"/><stop offset="1" stop-color="'+p[2]+'"/></radialGradient><clipPath id="'+uid+'-clip"><path d="'+shape+'"/></clipPath></defs>'+extras+'<path d="'+shape+'" fill="url(#'+uid+'-fill)" stroke="'+p[0]+'" stroke-width="3.5" stroke-opacity=".23"/><path d="'+shape+'" fill="none" stroke="'+p[0]+'" stroke-width="1.2"/><g clip-path="url(#'+uid+'-clip)" fill="'+p[2]+'">'+dots+'</g><path d="'+shape+'" fill="none" stroke="'+p[3]+'" stroke-width=".8" opacity=".45" transform="translate(4 4) scale(.9)"/><path d="'+(cls==='S'?'M22 34 Q36 30 54 34':'M19 28 Q29 15 44 20')+'" fill="none" stroke="'+p[0]+'" stroke-width="2" stroke-linecap="round" opacity=".65"/></svg>';
}
export function reproduction(cls,id='demo'){
 if(!Object.hasOwn(ATLAS,cls))throw RangeError('Unknown visual class');
 const uid='repro-'+safe(id);
 // Educational visual sequences; no simulation time or biological population yield.
 if(cls==='S')return '<svg class="repro fission" viewBox="0 0 220 100" role="img" aria-label="Stylised binary fission: central constriction and separation"><g class="fission-left"><rect x="28" y="32" width="83" height="36" rx="18"/></g><g class="fission-right"><rect x="109" y="32" width="83" height="36" rx="18"/></g><path class="septum" d="M110 33V67"/></svg>';
 if(cls==='H')return '<svg class="repro budding" viewBox="0 0 220 100" role="img" aria-label="Stylised budding: smaller daughter grows beside parent"><ellipse cx="83" cy="53" rx="37" ry="40"/><g class="bud"><ellipse cx="137" cy="40" rx="25" ry="26"/></g></svg>';
 return '<svg class="repro multiple" viewBox="0 0 220 100" role="img" aria-label="Stylised multiple fission: several daughter cells within a parent outline"><ellipse class="parent-wall" cx="110" cy="50" rx="55" ry="43"/><g class="daughters"><circle cx="91" cy="32" r="16"/><circle cx="129" cy="32" r="16"/><circle cx="91" cy="68" r="16"/><circle cx="129" cy="68" r="16"/></g></svg>';
}
