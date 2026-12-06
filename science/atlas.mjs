import {ATLAS,sprite,reproduction,prepareMicroArt} from './micro-art.mjs';
import {applyMarkerSurfaces,applyMarkerInterface} from './marker-art.mjs';
applyMarkerSurfaces(document.documentElement);applyMarkerInterface(document.documentElement);
const root=document.getElementById('specimens');
const derived=await prepareMicroArt();
for(const [cls,a] of Object.entries(ATLAS)){
 const article=document.createElement('article');article.className='specimen';
 const visuals=document.createElement('div');visuals.innerHTML=sprite(cls,0,'atlas-'+cls)+reproduction(cls,'atlas-'+cls);
 const detail=document.createElement('div');
 const h=document.createElement('h2');h.textContent=a.name;detail.append(h);
 const p=document.createElement('p');p.textContent=a.reference+' · '+a.method;detail.append(p);
 for(const t of [a.description,a.credit,a.licence,'Illustration: '+a.process+' (stylised, not timed or to scale).']){const p=document.createElement('p');p.textContent=t;detail.append(p);}
 const link=(text,url)=>{const a=document.createElement('a');a.textContent=text;a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;};
 const links=document.createElement('p');links.append(link('Original record',a.page),' · ',link('Reproduction reference',a.processSource));if(a.secondary)links.append(' · ',link('TEM cross-section',a.secondary));detail.append(links);
 if(cls==='X'){
 const status=document.createElement('p');status.textContent=derived?'Source-derived marker body: original manual SEM outline, redrawn using the ALGO/ART marker engine. Flagella illustrated.':'Illustrated marker fallback: source outline unavailable.';detail.append(status);
 if(derived){const links=document.createElement('p');links.append(link('Local original JPEG','generated-art/alga-original.jpg'),' · ',link('Extracted mask','generated-art/alga-mask.png'),' · ',link('Original-pixel sprite','generated-art/alga-legion.png'),' · ',link('Ink-wash sprite','generated-art/alga-ink-legion.png'),' · ',link('Provenance JSON','generated-art/manifest.json'));detail.append(links);}
 }
 const b=document.createElement('button');b.textContent='Load original micrograph';b.onclick=()=>{const img=document.createElement('img');img.alt=a.reference+' original microscopy image';img.referrerPolicy='no-referrer';img.onerror=()=>{img.replaceWith(link('Image unavailable — open original record',a.page));};img.src=a.image;b.replaceWith(img);};detail.append(b);
 article.append(visuals,detail);root.append(article);
}
