// R02: invented tactical traits, not biological growth or mechanisms.
export const PATHS=Object.freeze({
 S:Object.freeze({
  runner:Object.freeze({name:'Runner',levels:['March reaches one extra tile','March reaches two extra tiles'],role:'Mobile flanker'}),
  banner:Object.freeze({name:'Banner',levels:['Counts as two units for territory control','Counts as three units for territory control'],role:'Territory specialist'})
 }),
 H:Object.freeze({
  bastion:Object.freeze({name:'Bastion',levels:['Guard protects allies within two tiles','Guard protects allies within three tiles'],role:'Formation protector'}),
  citadel:Object.freeze({name:'Citadel',levels:['Guard absorbs one extra damage','Guard absorbs two extra damage'],role:'Defender'})
 }),
 X:Object.freeze({
  lance:Object.freeze({name:'Lance',levels:['Bypass two guard instead of one','Bypass three guard instead of one'],role:'Anti-guard attacker'}),
  lookout:Object.freeze({name:'Lookout',levels:['Strike reaches one extra tile','Strike reaches two extra tiles'],role:'Long-range attacker'})
 })
});
export function validTrait(cls,t){
 return t==null||!!(t&&Object.hasOwn(PATHS[cls]||{},t.path)&&Number.isInteger(t.rank)&&t.rank>=1&&t.rank<=2);
}
export function traitRank(u,path){return u.trait?.path===path?u.trait.rank:0;}
export function traitLabel(u){return u.trait?PATHS[u.cls][u.trait.path].name+' '+u.trait.rank:'Unevolved';}
export function traitOptions(u){
 if(u.trait?.rank===2)return [];
 const paths=u.trait?[u.trait.path]:Object.keys(PATHS[u.cls]),rank=(u.trait?.rank||0)+1;
 return paths.map(path=>({path,rank,name:PATHS[u.cls][path].name+' '+rank,description:PATHS[u.cls][path].levels[rank-1]}));
}
