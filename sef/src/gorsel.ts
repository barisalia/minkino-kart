import { veliKilidi } from './ses-izni';
import { h } from '../../src/ui/dom';
import { metinCevir } from '../../src/dil';
import { ISARET_URL, type IsaretAdi } from '../../src/ui/ortak-dugme';

const kaynaklar = import.meta.glob<string>('../../assets/sef/{sahneler,nesneler}/*.webp', {
  eager: true, query: '?url', import: 'default',
});
export const kaynak = (grup: 'sahneler' | 'nesneler', id: string) =>
  kaynaklar[`../../assets/sef/${grup}/${id}.webp`];
export const resim = (id: string, sinif = '') => h('img', {
  class: sinif, src: kaynak('nesneler', id), alt: '', draggable: 'false',
});

const simgeResimleri=import.meta.glob<string>('../../assets/sef/ikon-atolyesi/simge/*.webp',{eager:true,query:'?url',import:'default'});
/** Mutfağın kendi çizimleri; düğme işaretleri (aşağıda) bütün uygulamayla ortaktır. */
type MutfakSimgesi='asagi'|'ebeveyn'|'el'|'karistir'|'sef'|'sepet'|'servis'|'tahta'|'yildiz';
const ORTAK={geri:['geri','geri'],ileri:['ileri','ileri'],onceki:['geri','onceki'],sonraki:['ileri','sonraki'],ev:['ev','ev'],onay:['onay','onay'],kapat:['kapat','kapat'],tekrar:['yeniden','yeniden-dene'],kilit:['kilit','kilit'],hoparlor:['dinle','yeniden-dinle'],sessiz:['sesKapali','ses-kapali'],album:['album','album'],geriAl:['geriAl','geri-al'],oyna:['oynat','oynat'],kalem:['kalem','kalem']} as const satisfies Record<string,readonly [IsaretAdi,string]>;
export type Simge=MutfakSimgesi|keyof typeof ORTAK;
// Uygulamanın ortak canlı düğme takımı (src/ui/ortak-dugme.ts): çember, zemin ve işaret tek çizimdir.
const ortakDugmeler=import.meta.glob<string>('../../assets/ortak/dugme/*.webp',{eager:true,query:'?url',import:'default'});
/** Çıplak işaret: rozet, süs ya da resimli düğmenin köşesi. Düğmede tek başınaysa ortakDugmeYap onu yuvarlak düğmeye çevirir. */
export function ikon(ad: Simge) {
  // Yeşil tik "hazır" rozetidir, açık renkli kartta krem işaretten iyi okunur; öbür ortak adlar takımın işaretidir.
  const src=ad in ORTAK&&ad!=='onay'?ISARET_URL[ORTAK[ad as keyof typeof ORTAK][0]]:simgeResimleri['../../assets/sef/ikon-atolyesi/simge/'+ad+'.webp'];
  return h('span.ikon',{'aria-hidden':true,class:'ikon sef-simge sef-simge-'+ad},h('img',{src,alt:'',draggable:false,decoding:'sync'}));
}
/** Tek işaretli düğme, kodla çizilmiş daire yerine gerçek çizimi kullanır. */
export function ortakDugmeYap(b:HTMLElement){
  const tek=b.childElementCount===1?b.firstElementChild:null;
  if(!tek?.classList.contains('sef-simge')||tek.classList.contains('tam-dugme'))return;
  const simge=[...tek.classList].find(s=>s.startsWith('sef-simge-'))?.slice('sef-simge-'.length)??'';
  const ad=b.getAttribute('aria-label')??'';
  // h() düğme adını çevirir: İngilizcede de aynı pembe ses düğmesi çıksın
  const sesAcik=[metinCevir('Sesi kapat'),'Sesi kapat','Sound off'].includes(ad);
  const cizim=simge in ORTAK?ORTAK[simge as keyof typeof ORTAK][1]:'',img=tek.querySelector('img');
  if(!img||simge==='asagi')return;
  if(!cizim){b.classList.add('od-yuvarlak-yazi');return;}
  img.src=ortakDugmeler['../../assets/ortak/dugme/'+(sesAcik?'ses-acik':cizim)+'.webp'];tek.classList.add('tam-dugme');
}
export const elResmi=ortakDugmeler['../../assets/ortak/dugme/el.webp'];
export function dugme(ad: string, sinif: string, ...cocuklar: Node[]) {
  const b=h('button', { type: 'button', class: sinif, 'aria-label': ad }, ...cocuklar);
  ortakDugmeYap(b);
  if(ad==='Sesi aç'||ad==='Sound on')veliKilidi(b);
  return b;
}
