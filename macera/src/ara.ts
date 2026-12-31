import { h, svg } from '../../src/ui/dom';
import { menuYasiOku } from '../../src/engine/menu-yas';
import { cevir } from '../../src/dil';
import { CIZIM, ISARET } from '../../src/ui/ortak-dugme';
import { postaPlani } from './posta-plan';
import { resim as meyve } from './posta-sahne';

type Macera = 'posta';
type Gorev = 'ev'|'tikla';
type Konum = { gorev:Gorev; sayac:number };
type Durak = { tohum:number; adet:number; konuk:number; konum?:Konum };

// Sayacın anlamı göreve bağlıdır. Kayıt yalnız aynı aşamada geçerlidir.
function gecerli(d:Durak, adet:number) {
  if (!d.konum) return false;
  const {gorev,sayac}=d.konum;
  if (!Number.isInteger(sayac) || sayac<0) return false;
  return d.adet<adet && (gorev==='ev' || gorev==='tikla') && sayac<=2;
}
const anahtar=(b:Macera) => 'minkino-macera-ara-v1-'+b+'-'+(menuYasiOku() ?? 4);
const bellek=new Map<string,Durak>();

// Aynı sırayı ve meyve eşlemelerini kısa bir sayıyla yeniden kur. Ses ve zaman verisi yok.
export function siraUret(tohum:number) {
  return () => {
    tohum = (Math.imul(1664525,tohum)+1013904223) >>> 0;
    return tohum/4294967296;
  };
}
function oku(b: Macera):Durak|undefined {
  const k=anahtar(b);
  if (bellek.has(k)) return bellek.get(k);
  try {
    const v = JSON.parse(sessionStorage.getItem(k) ?? 'null');
    const adet = (menuYasiOku() ?? 4)<=3 ? 2 : 3;
    if (v && Number.isInteger(v.tohum) && v.tohum>=0 && v.tohum<4294967296 &&
      Number.isInteger(v.adet) && v.adet>=0 && v.adet<=2*adet-1 &&
      Number.isInteger(v.konuk) && v.konuk>=0 && v.konuk<=3) {
      const kismi=gecerli(v,adet);
      if (v.adet===0 && !kismi) return;
      return {tohum:v.tohum,adet:v.adet,konuk:v.konuk,konum:kismi?v.konum:undefined};
    }
  } catch { /* Kapalı depolamada yalnız bu ekran oturumunu kullan. */ }
}
export function sil(b: Macera) {
  const k=anahtar(b);
  bellek.delete(k);
  try {sessionStorage.removeItem(k);} catch { /* erişim kapalı */ }
}
export function mola(b:Macera) {
  const k=anahtar(b);
  const eski=oku(b);
  const tohum=eski?.tohum ?? Math.floor(Math.random()*4294967296);
  return {
    adet:eski?.adet ?? 0, konuk:eski?.konuk ?? 0, rastgele:siraUret(tohum),
    konum:eski?.konum,
    sakla(adet:number, konuk=0, konum?:Konum) {
      const v={tohum,adet,konuk,konum};
      bellek.set(k,v);
      try {sessionStorage.setItem(k,JSON.stringify(v));} catch { /* yalnız bellekte */ }
    },
  };
}
export function sessizDevam(b:string) {
  if (b==='posta') return (oku('posta')?.adet??0)>=((menuYasiOku()??4)<=3?2:3);
  return false;
}

/** Yalnız elde bir şey biriktiğinde sor. İzin veya içerik kilidi yerine geçmez. */
export function kaldiginYer(kok:HTMLElement,b:Macera,basla:()=>void) {
  const d=oku(b);
  if (!d) {basla();return;}
  if (kok.querySelector('.mc-mola')) return;
  const plan=postaPlani(menuYasiOku()??4,siraUret(d.tohum));
  const bulunan=plan.mektuplar.slice(0,d.adet).map(m=>meyve(m.meyve));
  if (d.konum) bulunan.push(meyve(plan.mektuplar[d.adet].dost+'-0'));
  const devam=h('button.od-genis',{type:'button'},svg(ISARET.oynat),cevir('Devam et','Continue'));
  const yeni=h('button.od-genis.od-pembe',{type:'button'},svg(ISARET.yeniden),cevir('Baştan oyna','Start over'));
  const geri=h('button.mc-mola-geri',{type:'button','aria-label':cevir('Geri','Back')},svg(CIZIM.geri));
  const kart=h('dialog.mc-mola',{'aria-labelledby':'mc-mola-adi'},geri,
    h('h2',{id:'mc-mola-adi'},cevir('Kaldığın yer','Where you left off')),
    h('div.mc-kazanilan',{},...bulunan),h('div.mc-mola-sec',{},devam,yeni));
  kok.append(kart);
  kart.onclose=()=>kart.remove();
  geri.onclick=()=>kart.close();
  const git=(sifirla:boolean)=>{
    if(!kart.open) return;
    kart.close();
    if(sifirla) sil(b);
    basla();
  };
  devam.onclick=()=>git(false);
  yeni.onclick=()=>git(true);
  kart.showModal();
}
