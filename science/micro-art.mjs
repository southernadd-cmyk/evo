// SCI07 visual-only artwork. No gameplay or biological parameters.
export const ATLAS=Object.freeze({
 S:Object.freeze({name:'Rod-shaped cell',reference:'Bacillus subtilis',method:'Phase contrast and TEM',credit:'Kookaburra (2004); Allon Weiner, Weizmann Institute (2006)',licence:'Public domain (author release)',page:'https://commons.wikimedia.org/wiki/File:Bacillus_subtilis_(2).jpg',image:'https://upload.wikimedia.org/wikipedia/commons/6/6a/Bacillus_subtilis_%282%29.jpg',secondary:'https://commons.wikimedia.org/wiki/File:Bacillus_subtilis.jpg',sha1:'88cf7f25c5ebfc6a4ef97471403d8362fb4d75c7',description:'Elongated rod, rounded ends and a visible optical rim. The separate TEM cross-section informs texture, not rod length.',process:'Binary fission',processSource:'https://openstax.org/books/microbiology/pages/9-1-how-microbes-grow'}),
 H:Object.freeze({name:'Budding cell',reference:'Saccharomyces cerevisiae',method:'Bright-field microscopy',credit:'CDC / Dr. Hardin (1965), PHIL 22979',licence:'Public domain; credit CDC, Dr. Hardin and CDC website',page:'https://wwwn.cdc.gov/PHIL/Details.aspx?pid=22979',image:'https://wwwn.cdc.gov/phil/PHIL_Images/22979/22979_lores.jpg',description:'Rounded and oval cell bodies with a visible outline and smaller attached buds.',process:'Budding',processSource:'https://openstax.org/books/microbiology/pages/5-3-fungi'}),
 X:Object.freeze({name:'Flagellated cell',reference:'Chlamydomonas reinhardtii',method:'Scanning electron microscopy',credit:'Dartmouth Electron Microscope Facility, Dartmouth College',licence:'Public domain (author release)',page:'https://commons.wikimedia.org/wiki/File:Chlamydomonas_(10000x).jpg',image:'https://upload.wikimedia.org/wikipedia/commons/b/b9/Chlamydomonas_%2810000x%29.jpg',description:'Ovoid cell body with two long flagella. The sprite compresses the flagella to fit its tile.',process:'Multiple fission',processSource:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4409525/'})
});
// Hand-authored morphology-inspired silhouettes, not segmented or measured microscopy.
const silhouettes={
 S:'M22 26 Q12 25 9 34 Q5 41 10 48 Q14 55 23 54 L46 55 Q65 56 74 49 Q81 42 76 33 Q72 25 60 26 Z',
 H:'M30 12 Q17 14 12 24 Q5 33 10 49 Q13 62 27 67 Q42 71 53 60 Q64 49 63 35 Q61 22 51 16 Q41 10 30 12 Z',
 X:'M29 12 Q16 13 10 28 Q5 40 16 52 Q28 65 44 60 Q59 58 62 42 Q65 27 51 17 Q41 10 29 12 Z'
};
const palettes=[['#e8e6b7','#9eb7a0','#557b6a'],['#f0d8a9','#c38e76','#9a5e53']];
const ink='#403b31',safe=id=>String(id).replace(/[^a-zA-Z0-9_-]/g,'-');
let derivedReady=false;
export function hasDerivedArt(){return derivedReady;}
export async function prepareMicroArt(){
 if(typeof Image==='undefined')return false;
 const load=name=>new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img.naturalWidth>0);img.onerror=()=>resolve(false);img.src=new URL('./generated-art/'+name,import.meta.url).href;});
 derivedReady=(await Promise.all(['alga-ink-legion.png','alga-ink-guard.png'].map(load))).every(Boolean);
 return derivedReady;
}
export function sprite(cls,side=0,id='sample'){
 if(!Object.hasOwn(ATLAS,cls))throw RangeError('Unknown visual class');
 const p=palettes[side===1?1:0],uid='micro-'+safe(id),shape=silhouettes[cls];
 const open='<svg class="micro-sprite" viewBox="0 0 96 80" aria-hidden="true" data-art="'+cls+'"';
 const flagella='<g fill="none" stroke="'+ink+'" stroke-linecap="round"><path d="M57 29 Q67 19 77 18 T91 8 M60 34 Q73 38 79 50 T92 65" stroke-width="1.8"/><path d="M58 29 Q69 19 79 18 M61 35 Q75 39 80 51" stroke-width=".55"/></g>';
 if(cls==='X'&&derivedReady){
 const href=new URL('./generated-art/alga-ink-'+(side===1?'guard':'legion')+'.png',import.meta.url).href;
 return open+' data-art-mode="source-ink">'+flagella+'<image href="'+href+'" x="5" y="13" width="65" height="51" preserveAspectRatio="xMidYMid meet"/></svg>';
 }
 const bud=cls==='H'?'<path d="M57 21 Q64 12 73 17 Q82 23 78 35 Q76 45 64 44 Q56 42 55 33 Z" fill="'+p[1]+'" stroke="'+ink+'" stroke-width="1.7"/><path d="M64 20 Q74 21 76 28 M61 39 L67 35 M66 42 L72 37" stroke="'+ink+'" opacity=".55" fill="none" stroke-width=".8"/>':'';
 // Fixed dry-brush marks; not biological data. Clipping preserves silhouettes.
 let texture='';
 for(let i=0;i<60;i++){const x=6+i*37%75,y=10+i*23%61;texture+='<path d="M'+x+' '+y+' l'+(2+i%4)+' -'+(2+i%3)+'" stroke="'+ink+'" stroke-width="'+(.4+(i%3)*.17)+'" opacity="'+(.12+(i%4)*.08)+'"/>';}
 for(let i=0;i<45;i++){texture+='<circle cx="'+(8+i*31%72)+'" cy="'+(12+i*19%55)+'" r="'+(.45+i%3*.22)+'" fill="'+ink+'" opacity=".25"/>';}
 return open+' data-art-mode="illustrated-ink"><defs><clipPath id="'+uid+'-clip"><path d="'+shape+'"/></clipPath></defs>'+bud+(cls==='X'?flagella:'')+'<path d="'+shape+'" fill="'+p[1]+'"/><g clip-path="url(#'+uid+'-clip)"><path d="M-4 22 Q22 9 43 20 T98 25 L94 48 Q60 24 29 44 T-3 43Z" fill="'+p[0]+'" opacity=".66"/><path d="M-8 53 Q17 40 36 48 T96 42 V80 H-8Z" fill="'+p[2]+'" opacity=".47"/>'+texture+'</g><path d="'+shape+'" stroke="'+ink+'" stroke-width="1.8" stroke-linejoin="round" fill="none"/><path d="'+shape+'" transform="translate(1.4 -1) scale(.975)" stroke="'+ink+'" stroke-width=".65" opacity=".5" fill="none"/><path d="'+(cls==='S'?'M16 36 Q31 31 47 34 T66 33':'M16 34 Q18 19 32 18 Q39 17 45 20')+'" stroke="'+p[0]+'" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>';
}
export function reproduction(cls,id='demo'){
 if(!Object.hasOwn(ATLAS,cls))throw RangeError('Unknown visual class');
 const uid='repro-'+safe(id);
 // Educational visual sequences; no simulation time or biological population yield.
 if(cls==='S')return '<svg class="repro fission" viewBox="0 0 220 100" role="img" aria-label="Stylised binary fission: central constriction and separation"><g class="fission-left"><path d="M47 32 Q28 32 28 50 Q28 68 47 68 L94 67 Q112 66 111 50 Q112 33 94 32Z"/><path class="sketch-detail" d="M38 43l9 -7 M37 50l12 -9 M51 62l9 -7"/></g><g class="fission-right"><path d="M128 32 Q109 32 109 50 Q109 68 128 68 L175 67 Q193 66 192 50 Q193 33 175 32Z"/><path class="sketch-detail" d="M119 43l9 -7 M118 50l12 -9 M132 62l9 -7"/></g><path class="septum" d="M110 33V67"/></svg>';
 if(cls==='H')return '<svg class="repro budding" viewBox="0 0 220 100" role="img" aria-label="Stylised budding: smaller daughter grows beside parent"><path d="M81 13 Q51 13 47 45 Q40 74 65 89 Q90 101 108 80 Q124 63 118 37 Q111 12 81 13Z"/><path class="sketch-detail" d="M54 44l10 -14 M52 55l15 -18 M64 80l12 -10"/><g class="bud"><path d="M138 14 Q113 13 112 40 Q112 66 137 66 Q161 67 162 40 Q162 15 138 14Z"/><path class="sketch-detail" d="M118 34l8 -10 M119 45l12 -12"/></g></svg>';
 return '<svg class="repro multiple" viewBox="0 0 220 100" role="img" aria-label="Stylised multiple fission: several daughter cells within a parent outline"><ellipse class="parent-wall" cx="110" cy="50" rx="55" ry="43"/><g class="daughters"><circle cx="91" cy="32" r="16"/><circle cx="129" cy="32" r="16"/><circle cx="91" cy="68" r="16"/><circle cx="129" cy="68" r="16"/></g></svg>';
}
