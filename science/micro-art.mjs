// SCI07 visual-only artwork. No gameplay or biological parameters.
export const ATLAS=Object.freeze({
 S:Object.freeze({name:'Rod-shaped cell',reference:'Bacillus subtilis',method:'Phase contrast and TEM',credit:'Kookaburra (2004); Allon Weiner, Weizmann Institute (2006)',licence:'Public domain (author release)',page:'https://commons.wikimedia.org/wiki/File:Bacillus_subtilis_(2).jpg',image:'https://upload.wikimedia.org/wikipedia/commons/6/6a/Bacillus_subtilis_%282%29.jpg',secondary:'https://commons.wikimedia.org/wiki/File:Bacillus_subtilis.jpg',sha1:'88cf7f25c5ebfc6a4ef97471403d8362fb4d75c7',description:'Elongated rod, rounded ends and a visible optical rim. The separate TEM cross-section informs texture, not rod length.',process:'Binary fission',processSource:'https://openstax.org/books/microbiology/pages/9-1-how-microbes-grow'}),
 H:Object.freeze({name:'Budding cell',reference:'Saccharomyces cerevisiae',method:'Bright-field microscopy',credit:'CDC / Dr. Hardin (1965), PHIL 22979',licence:'Public domain; credit CDC, Dr. Hardin and CDC website',page:'https://wwwn.cdc.gov/PHIL/Details.aspx?pid=22979',image:'https://wwwn.cdc.gov/phil/PHIL_Images/22979/22979_lores.jpg',description:'Rounded and oval cell bodies with a visible outline and smaller attached buds.',process:'Budding',processSource:'https://openstax.org/books/microbiology/pages/5-3-fungi'}),
 X:Object.freeze({name:'Flagellated cell',reference:'Chlamydomonas reinhardtii',method:'Scanning electron microscopy',credit:'Dartmouth Electron Microscope Facility, Dartmouth College',licence:'Public domain (author release)',page:'https://commons.wikimedia.org/wiki/File:Chlamydomonas_(10000x).jpg',image:'https://upload.wikimedia.org/wikipedia/commons/b/b9/Chlamydomonas_%2810000x%29.jpg',description:'Ovoid cell body with two long flagella. The sprite compresses the flagella to fit its tile.',process:'Multiple fission',processSource:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4409525/'})
});
// The original source image and mask remain in the atlas. The rendered
// specialist uses the manual source outline, not a tinted photograph.
import {markerCell,markerReproduction,installSourceOutline,hasSourceOutline} from './marker-art.mjs';
export const hasDerivedArt=hasSourceOutline;
export async function prepareMicroArt(){
 if(typeof document==='undefined')return false;
 try{
  const response=await fetch(new URL('./generated-art/manifest.json',import.meta.url));
  if(!response.ok)return false;
  return installSourceOutline(await response.json());
 }catch{return false;}
}
export function sprite(cls,side=0,id='sample'){return markerCell(cls,side,id);}
export function reproduction(cls,id='demo'){
 if(!Object.hasOwn(ATLAS,cls))throw RangeError('Unknown visual class');
 return markerReproduction(cls,id);
}
