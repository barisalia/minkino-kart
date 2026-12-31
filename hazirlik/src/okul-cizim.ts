// Okul köşelerinin çizimleri: defter, sıra, kalem, sabun, havlu, kâğıt, kavanoz, kutu, vazo… hepsi assets/hazirlik/okul içinde.
const kaynak=import.meta.glob<string>('../../assets/hazirlik/okul/*.webp',{eager:true,query:'?url',import:'default'});
export function okulUrl(ad:string){const u=kaynak['../../assets/hazirlik/okul/'+ad+'.webp'];if(!u)throw new Error('Okul çizimi yok: '+ad);return u}
export const okul=(ad:string,sinif='')=>'<img alt="" draggable="false"'+(sinif?' class="'+sinif+'"':'')+' src="'+okulUrl(ad)+'">';
/** Aynı tuvalin katmanı (svg içinde) */
export const okulKat=(ad:string,x:number,y:number,w:number,h:number,ek='')=>'<image href="'+okulUrl(ad)+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'+ek+'/>';
/** İçine bir şey konan kabın arka ve ön yüzü; içindeki ikisinin arasında durur */
export const kap=(arka:string,on:string,ic:string)=>okul(arka,'okul-kat')+ic+okul(on,'okul-kat');
/** Konuşma balonu ve boş kart: çizim arkada, resim önde */
export const balon=(ic:string)=>'<span class="okul-balon">'+okul('soz','okul-balon-zemin')+'<span>'+ic+'</span></span>';
export const kart=(ic:string)=>'<span class="okul-kart">'+okul('kart','okul-balon-zemin')+'<span>'+ic+'</span></span>';
