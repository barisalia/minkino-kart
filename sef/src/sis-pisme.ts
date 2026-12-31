export type IzgaraYuzu='az'|'tam'|'kavruk'|'yanik';
export type IzgaraPismesi=[IzgaraYuzu,IzgaraYuzu];
export const izgaraKivami=(ms:number):IzgaraYuzu=>ms<1850?'az':ms<8500?'tam':ms<15500?'kavruk':'yanik';
export const izgaraPuani=(yuz:IzgaraPismesi):1|2|3=>yuz.includes('yanik')?1:yuz.every(k=>k==='tam')?3:2;
/** Az pişen yüz soluk, kavrulan koyu görünür. */
export const kavurmaRengi=(yuz:IzgaraYuzu)=>yuz==='yanik'?'brightness(.48) saturate(.58)':yuz==='kavruk'?'sepia(.48) saturate(1.55) brightness(.79)':yuz==='az'?'saturate(.62) brightness(1.14)':'none';
export const servisYuzu=(yuz:IzgaraPismesi)=>yuz.includes('yanik')?'yanik':yuz.includes('kavruk')?'kavruk':yuz.includes('az')?'az':'tam';
export const izgaraYuzleri=(v:unknown):IzgaraPismesi|undefined=>Array.isArray(v)&&v.length===2&&v.every(k=>['az','tam','kavruk','yanik'].includes(k))?[v[0],v[1]]:undefined;
/** Sofradaki sebzenin çizimi: az pişen şişte çiğ sebze (soslu ya da sossuz), öbürlerinde pişmiş sebze ve kavrulma tonu. */
export function servisLokmasi(malzeme:string,sos:string|undefined,yuzler:IzgaraPismesi|undefined){
  const yuz=yuzler?servisYuzu(yuzler):'tam',cig=yuz==='az';
  return {ad:malzeme+(cig?'-taze':'-pismis')+(sos?'-'+sos:''),renk:cig?'none':kavurmaRengi(yuz)};
}
