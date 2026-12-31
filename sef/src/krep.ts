import {servisZili} from './servis-zili';
import type { AtolyeAyar } from './yemekler';
import { atolyeKaydi } from './atolye-kaydi';
import { h } from '../../src/ui/dom';
import { arkaPlanDinle, geriDinle } from '../../src/kabuk/yon';
import { efekt } from '../../src/audio/efekt';
import { konus as konusKaydi, sus } from '../../src/audio/konusma';
import { kayitlariBekle, kayitVar } from '../../src/audio/kayit';
import { dugme, ikon, type Simge } from './gorsel';
import { hareket, icinde, jest, merkez, zaman, type Nokta } from './hareket';
import { yildizlar } from './salata-sosu';
import { misafirCumlesi, misafirResmi } from './misafir';
import { krepIstekleri as ISTEKLER, krepDilimEslesmeleri, servisKompozisyonu } from './krep-fisi';
import {cevir as dil,ingilizce} from '../../src/dil';
import {sesIzni} from './ses-izni';
import {sepet,siparis,ingilizceYardim} from './sofra/siparis';
import {hareketRehberi} from './rehber';
import {cirp} from './krep-cirp';
import {kaseyeEkle} from './krep-kase';
import {krebiKatla} from './krep-katla';
import './krep.css';

const servisTepsisi = new URL('../../assets/sef/bahce-ekmegi/tepsi.webp', import.meta.url).href;
const kaynaklar = import.meta.glob<string>('../../assets/sef/krep/*.webp', { eager: true, query: '?url', import: 'default' });
export function krepResmi(ad: string) {
  return kaynaklar['../../assets/sef/krep/' + ad.replace(/^krep\//, '') + '.webp'];
}

const MEYVELER = [
  ['cilek', 'Çilek', 'cilekli'], ['muz', 'Muz', 'muzlu'], ['yabanmersini', 'Yaban mersini', 'mersinli'],
  ['kivi', 'Kivi', 'kivili'], ['seftali', 'Şeftali', 'seftalili'], ['frambuaz', 'Ahududu', 'frambuazli'],
  ['armut', 'Armut', 'armutlu'], ['kiraz', 'Kiraz', 'kirazli'], ['mandalina', 'Mandalina', 'mandalinali'],
] as const;
type Meyve = typeof MEYVELER[number][0];
const HAM_MALZEMELER = [['un','Un ölçeği','un-olcek'],['sut','Süt','sut-sise'],['yumurta','Yumurta','yumurta']] as const;
type HamMalzeme = typeof HAM_MALZEMELER[number][0];
const ADIMLAR = ['karisim','dok', 'yay', 'cevir', 'meyve', 'katla', 'servis', 'son'] as const;
type Adim = typeof ADIMLAR[number];
const CUMLE: Record<Adim, string> = {
  karisim: 'Unu, sütü ve yumurtayı kâseye koy. Çırpıcıyı çevir.',
  dok: 'Sürahiyi tavaya götür ve krep hamurunu dök.',
  yay: 'Tavayı tut. Hamuru üç yana yay.',
  cevir: 'Spatulayı krebin altına kaydır, yukarı kaldır ve çevir.',
  meyve: 'Hangi meyveyi seversin? Üç parça alıp krebin üzerine yerleştir.',
  // Katlama adımı: çocuk henüz katlamadı, "Yemeğin hazır!" erkendi. Kaydı var (atolye-replikler: krep-asci-5).
  katla: 'Krebin kenarından tut. Önce ikiye, sonra bir daha katla.',
  servis: 'Krep hazır! Tabağı servis ziline götür.',
  son: 'Afiyet olsun!',
};
const ANAHTAR = 'minkino-sef-krep-v1';
interface MeyveParcasi extends Nokta { meyve: Meyve }
const DERECELER=['erken','iyi','fazla','yanik'] as const;
type Derece=typeof DERECELER[number];
const derece=(ms:number):Derece=>ms<4200?'erken':ms<14500?'iyi':ms<22000?'fazla':'yanik';
const poz=(resim:string,d:Derece)=>d==='iyi'?resim:resim+'-'+d;
const puan=(d:Derece)=>d==='yanik'?1:d==='iyi'?3:2;
const sonDerece=(d:Durum):Derece=>puan(d.ilkYuz)<puan(d.sonYuz)?d.ilkYuz:d.sonYuz;
interface Durum {
  istek?:number;
  sepet?:AtolyeAyar['sofraMeyveleri'];
  sunum?: 'acik'|'yarim';
  isiMs:number; ikinci:boolean; ilkYuz:Derece; sonYuz:Derece; spatulada?:boolean;
  adim: Adim; aktif: boolean; servis: number; yon: number; kat: number;
  meyve?: Meyve; parcalar: MeyveParcasi[]; icerik: HamMalzeme[]; cirpma: number;
}
const yeni = (servis = 0,masa=''): Durum => ({ adim: 'karisim', istek:masa?0:servis%ISTEKLER.length, isiMs:0, ikinci:false, ilkYuz:'iyi', sonYuz:'iyi', icerik: [], cirpma: 0, aktif: true, servis, yon: 0, kat: 0, parcalar: [] });
const kayit = atolyeKaydi<Durum>(ANAHTAR);
const tam = (n: unknown, son: number) => typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.min(son, Math.floor(n))) : 0;
function oku(masa = ''): Durum | undefined {
  try {
    const raw = kayit.oku(masa) as Partial<Durum> | null;
    if (!raw || !ADIMLAR.includes(raw.adim as Adim)) return undefined;
    const d = yeni(tam(raw.servis, Number.MAX_SAFE_INTEGER));
    // Önceki sürümün serbest meyveli siparişi, aynı kuralla bitirilebilir.
    d.istek=typeof raw.istek==='number'&&Number.isInteger(raw.istek)&&ISTEKLER[raw.istek]?raw.istek:undefined;
    if(!masa||masa==='raf-krep')d.sepet=sepet(raw.sepet);
    d.adim = raw.adim!; d.aktif = raw.aktif === true; d.yon = tam(raw.yon, 3); d.kat = tam(raw.kat, 2);
    d.isiMs=tam(raw.isiMs,45000);d.ikinci=raw.ikinci===true;
    if(d.adim==='cevir'&&!d.ikinci&&raw.spatulada)d.spatulada=true;
    d.ilkYuz=DERECELER.includes(raw.ilkYuz as Derece)?raw.ilkYuz!:'iyi';d.sonYuz=DERECELER.includes(raw.sonYuz as Derece)?raw.sonYuz!:'iyi';
    d.icerik = Array.isArray(raw.icerik) ? [...new Set(raw.icerik.filter(id=>HAM_MALZEMELER.some(m=>m[0]===id)))] : [];
    d.cirpma = tam(raw.cirpma,2);
    if(d.adim==='karisim' && d.cirpma===2 && d.icerik.length===3) d.adim='dok';
    d.meyve = MEYVELER.find(m => m[0] === raw.meyve)?.[0];
    if(raw.sunum==='acik'||raw.sunum==='yarim')d.sunum=raw.sunum;
    if (d.meyve && Array.isArray(raw.parcalar)) d.parcalar = raw.parcalar.filter(p => p && Number.isFinite(p.x) && Number.isFinite(p.y)).slice(0, 3).map(p => ({ ...kenaraAl(p), meyve: MEYVELER.find(m => m[0] === p.meyve)?.[0] || d.meyve! }));
    if (ADIMLAR.indexOf(d.adim) >= ADIMLAR.indexOf('katla') && d.parcalar.length < 3) d.adim = 'meyve';
    return d;
  } catch { return undefined; }
}

export const krepDevamEdiyor = (masa = '') => oku(masa)?.aktif === true;
export function krepDurumu(masa = '') { const d = oku(masa); return { suruyor: !!d && d.adim !== 'son', servis: d?.servis || 0 }; }
function kenaraAl(p: Nokta): Nokta {
  const x = p.x - 50, y = p.y - 50, katsayi = Math.min(1, 31 / Math.max(1, Math.hypot(x, y)));
  return { x: 50 + x * katsayi, y: 50 + y * katsayi };
}
const bosYerde = (p: Nokta, merkezler: readonly Nokta[], enAz: number) => merkezler.every(m => Math.hypot(p.x-m.x,p.y-m.y)>=enAz);
const img = (ad: string, sinif = '') => h('img', { class: sinif, src: krepResmi(ad), alt: '', draggable: 'false' });
const renkli = (etiket: string, sinif: string, simge: Simge) => dugme(etiket, sinif, ikon(simge));
const DOLGU: Nokta[] = [{x: 35, y: 45}, {x: 61, y: 40}, {x: 52, y: 62}];
const YONLER = [{x: -1,y: 0}, {x: 0,y: -1}, {x: 1,y: 0}];
function karisikTabak(parcalar: readonly MeyveParcasi[],kizarma:Derece,sunum?:Durum['sunum']) {
  const resim = h('span.kr-karisik-tabak');
  for(const k of servisKompozisyonu(parcalar,kizarma,sunum)) {
    const parca = img(k.id);
    Object.assign(parca.style,{left:k.x*100+'%',top:k.y*100+'%',width:k.boy*100+'%',height:k.boy*100+'%',rotate:k.don+'deg'});
    resim.append(parca);
  }
  return resim;
}
async function tabakFotografi(parcalar: readonly MeyveParcasi[],kizarma:Derece,sunum?:Durum['sunum']) {
  const tuval = document.createElement('canvas');
  const cap=390;
  tuval.width=tuval.height=cap;
  const c=tuval.getContext('2d');
  if(!c) throw new Error('Krep fotoğrafı oluşturulamadı');
  const katmanlar=servisKompozisyonu(parcalar,kizarma,sunum);
  const resimler=await Promise.all(katmanlar.map(async k=>{
    const image=new Image();image.src=krepResmi(k.id);await image.decode();return image;
  }));
  katmanlar.forEach((k,i)=>{
    const image=resimler[i], oran=k.boy*cap/Math.max(image.naturalWidth,image.naturalHeight);
    const en=image.naturalWidth*oran, boy=image.naturalHeight*oran;
    c.save(); c.translate(k.x*cap,k.y*cap); c.rotate(k.don*Math.PI/180);c.drawImage(image,-en/2,-boy/2,en,boy);c.restore();
  });
  return tuval.toDataURL('image/webp',.93);
}


export function krepAc(kok: HTMLElement, ayar: AtolyeAyar) {
  if (kok.querySelector('.krep-oyunu')) return;
  const masaId = ayar.masa ?? '';
  const yaz = (durum: Durum) => kayit.yaz(masaId, durum);
  const eski = oku(masaId);
  const devam = eski && (eski.adim !== 'son' || eski.aktif);
  const d = devam ? eski : yeni(eski?.servis ?? ayar.oncekiServis,masaId);
  const tekrar=ayar.tekrarTercihi;
  if(!devam&&tekrar?.tarifId==='krep'&&Number.isInteger(tekrar.tur)&&ISTEKLER[tekrar.tur])d.istek=tekrar.tur;
  if(!devam&&!masaId)d.sepet=sepet(ayar.sofraMeyveleri)??eski?.sepet;
  if(!devam&&masaId==='raf-krep'&&tekrar?.tarifId==='krep')d.sepet=sepet(tekrar.sepet);
  const istek=d.sepet?siparis(d.sepet):d.istek===undefined?undefined:ISTEKLER[d.istek];
  const sakli = Array.from(kok.children).filter((el): el is HTMLElement => el instanceof HTMLElement).map(el => ({ el, hidden: el.hidden, inert: el.inert }));
  sakli.forEach(({el}) => { el.hidden = true; el.inert = true; });
  d.aktif = true; yaz(d);
  const alan = h('section.krep-oyunu', {'aria-label':'Meyveli Krep'});
  if(d.sepet)alan.dataset.sepet=String(d.sepet.length);
  alan.addEventListener('pointerdown',e=>{if(!e.isPrimary){e.preventDefault();e.stopImmediatePropagation();}},true);
  // Açılıştan sonra aynı küçük resimler defalarca kullanılıyor.
  if(d.adim==='karisim'){
    for(const id of ['un-olcusu','sut-dok','kabuk','un-kasede','sut-kasede','yumurta-kasede','cirpici','cirpici-hamurlu','karisim-once','karisim-son']){
      void img(id).decode().catch(()=>{});
    }
    for(const ad of ['karistir','onay'] as const)void ikon(ad).querySelector('img')?.decode().catch(()=>{});
  }
  const fon = img('tezgah', 'kr-fon');
  const govde = h('div.kr-govde');
  const ust = h('header.ust.kr-ust');
  const duyu = h('span.yalniz-okuyucu', { 'aria-live':'polite' });
  alan.append(fon, govde, ust, duyu); kok.append(alan);
  let kapali = false, mesgul = false;
  function parmakYolu():Nokta[]{
    const bul=(s:string)=>govde.querySelector<HTMLElement>(s);
    const yol=(...s:string[])=>s.map(bul).filter((e):e is HTMLElement=>!!e).map(e=>merkez(e));
    switch(d.adim){
      case 'karisim':{
        const cember=bul('.kr-cirp');
        if(!cember)return yol('.kr-ham-malzeme:enabled','.kr-hedef');
        const m=merkez(cember),r=cember.clientWidth*.28;
        return Array.from({length:17},(_,i)=>({x:m.x+r*Math.cos(i*Math.PI/8),y:m.y+r*Math.sin(i*Math.PI/8)}));
      }
      case 'dok':return yol('.kr-arac','.kr-hedef');
      case 'yay':return yol('.kr-yon');
      case 'cevir':{
        const at=bul('.kr-kaldir');
        if(at){const m=merkez(at);return [m,{x:m.x,y:m.y-alan.clientHeight*.22}];}
        return derece(d.isiMs)==='erken'?[]:yol('.kr-arac','.kr-hedef');
      }
      case 'meyve':{
        const siradaki=istek?eksikMeyve():undefined;
        return yol(siradaki?'[data-krep-meyve="'+siradaki+'"]':'.kr-meyve','.kr-nokta');
      }
      case 'katla':{const k=bul('.kr-kat');return k?[merkez(k),merkez(k.parentElement!)]:[];}
      case 'servis':return yol('.kr-zil');
      default:return yol('.kr-tamam');
    }
  }
  const rehber=hareketRehberi(alan,parmakYolu,()=>!kapali&&(!mesgul||!!govde.querySelector('.kr-kaldir')));
  /** Siparişte olup krepte henüz olmayan ilk meyve. */
  function eksikMeyve():Meyve|undefined{
    const i=istek?krepDilimEslesmeleri(istek.meyveler,d.parcalar.map(p=>p.meyve)).findIndex(a=>!a):-1;
    return i<0?undefined:istek!.meyveler[i] as Meyve;
  }
  const salla=(el:Element)=>{ses(efekt.secim);void hareket(el,[{rotate:'0deg'},{rotate:'-5deg'},{rotate:'5deg'},{rotate:'0deg'}],340);};
  let isiSaati:ReturnType<typeof setInterval>|undefined;
  let sonAn:number|undefined, sonKayit=0, arkada=false;
  let isiGoster:(()=>void)|undefined;
  function zamanAl() {
    const simdi=performance.now();
    // Tek çiftli küçük şefler tezgâhında tava altın renkte bekler.
    if(sonAn!==undefined) d.isiMs=Math.min(d.sepet?.length===1?4200:45000,d.isiMs+Math.max(0,simdi-sonAn));
    sonAn=simdi;
  }
  function ocagiDurdur() {
    if(sonAn!==undefined)zamanAl();
    clearInterval(isiSaati);isiSaati=undefined;sonAn=undefined;isiGoster=undefined;
  }
  function termometre(){
    if(arkada||document.hidden||!isiGoster)return;
    zamanAl();isiGoster();
    if(Math.abs(d.isiMs-sonKayit)>600){sonKayit=d.isiMs;yaz(d);}
  }
  function ocagiBaslat(goster:()=>void){
    ocagiDurdur();isiGoster=goster;
    sonAn=arkada||document.hidden?undefined:performance.now();sonKayit=d.isiMs;
    isiSaati=setInterval(termometre,110);
  }
  function duraklama(){
    if(!isiGoster)return;
    if(arkada||document.hidden){if(sonAn!==undefined)zamanAl();sonAn=undefined;yaz(d);}
    else if(sonAn===undefined)sonAn=performance.now();
  }
  const arkaBirak=arkaPlanDinle(v=>{arkada=v;duraklama();});
  const gorunurluk=()=>duraklama();
  const sayfaKapanis=()=>{if(isiGoster){if(sonAn!==undefined)zamanAl();sonAn=undefined;yaz(d);}};
  const sayfaDonus=()=>duraklama();
  document.addEventListener('visibilitychange',gorunurluk);
  window.addEventListener('pagehide',sayfaKapanis);window.addEventListener('pageshow',sayfaDonus);

  let zamanlayicilar: ReturnType<typeof setTimeout>[] = [];
  const sil = () => { zamanlayicilar.forEach(clearTimeout); zamanlayicilar = []; };
  const sonra = (ms: number, f: () => void) => { zamanlayicilar.push(setTimeout(() => { if (!kapali) f(); }, zaman(ms))); };
  const ses = (f: () => void) => { if (!document.hidden && ayar.sesli()) f(); };
  let konusmaSirasi=0;
  const konus = () => {
    const sira=++konusmaSirasi;
    const meyveFis=d.adim==='meyve'&&istek;
    const not=meyveFis?meyveFis.cumle:d.adim==='cevir'&&d.ikinci?'İkinci yüzü de pişir. Hazır olduğunda spatulayla tabağa al.':CUMLE[d.adim];
    if(d.sepet&&ingilizce()){
      const adim=d.adim==='cevir'&&d.ikinci?'ikinci':d.adim;
      const metin=ingilizceYardim[adim];
      duyu.textContent=metin;
      if(document.hidden||!ayar.sesli()||!sesIzni('konusma'))return;
      void kayitlariBekle(500).then(()=>{
        if(kapali||sira!==konusmaSirasi||document.hidden||!ayar.sesli()||!sesIzni('konusma'))return;
        if(kayitVar(metin))void konusKaydi(metin,{cihazSesi:false});
      });
      return;
    }
    duyu.textContent=not;
    if(document.hidden||!ayar.sesli())return;
    if(meyveFis&&d.sepet)return;
    if(meyveFis)void misafirCumlesi('salata',not);else ayar.soyle(not);
  };
  function kapat() {
    if (kapali) return;
    ocagiDurdur();arkaBirak();document.removeEventListener('visibilitychange',gorunurluk);window.removeEventListener('pagehide',sayfaKapanis);window.removeEventListener('pageshow',sayfaDonus);
    kapali = true; sil(); rehber.kapat(); sus(); d.aktif = false; yaz(d);
    geriBirak(); document.removeEventListener('keydown', tus); alan.remove();
    sakli.forEach(s => { s.el.hidden = s.hidden; s.el.inert = s.inert; }); ayar.cikis();
  }
  const geriBirak = geriDinle(() => { kapat(); return true; });
  const tus = (e: KeyboardEvent) => { if(e.key === 'Escape' && !e.repeat) { e.preventDefault(); kapat(); } };
  document.addEventListener('keydown', tus);
  function gec(adim: Adim) { sil(); mesgul = false; d.adim = adim; yaz(d); ciz(); konus(); }
  function bas(btn: HTMLButtonElement, is: () => void) { jest(btn, { birak: (yer,_ilk,tik) => {if (tik && icinde(btn, yer, 8)) is();}, klavye: is }); }
  function denetim() {
    const geri = renkli('Siparişlere dön', 'dugme kr-geri', 'geri');
    const sesDugmesi = renkli(ayar.sesli() ? 'Sesi kapat' : 'Sesi aç', 'dugme kr-ses', ayar.sesli() ? 'hoparlor' : 'sessiz');
    sesDugmesi.setAttribute('aria-pressed',String(ayar.sesli()));
    bas(geri, kapat); bas(sesDugmesi, () => { ayar.sesDegistir(); denetim(); });
    // Üst şerit: isteyen müşteri ve istediği meyveler. Dokununca isteğini yeniden söyler.
    const fis = dugme(istek?.cumle??dil('Sıradaki hareketi göster','Show the next move'), 'kr-fis kr-meyve-fisi', misafirResmi(ayar.misafir??'salata','istek'));
    if(istek){
      const eslesen=krepDilimEslesmeleri(istek.meyveler,d.parcalar.map(p=>p.meyve));
      for(const [i,id] of istek.meyveler.entries())fis.append(h('span.kr-istek-dilimi',{'data-tamam':String(eslesen[i])},img(id),...(eslesen[i]?[ikon('onay')]:[])));
    }else fis.append(img(d.meyve||'meyve-sepeti'));
    bas(fis,()=>{
      if(istek&&!d.sepet&&!ingilizce()){duyu.textContent=istek.cumle;ses(()=>void misafirCumlesi('salata',istek.cumle));}
      else konus();
      rehber.planla();
    });
    ust.replaceChildren(geri, fis, sesDugmesi);
  }
  function tezgah(kap: 'tava' | 'tabak') {
    const temel = h('div.kr-tezgah', {'data-kap': kap});
    if (kap === 'tava') temel.append(img('firin-gozu','kr-ocak'), img('tava','kr-tava'));
    else temel.append(img('pecete','kr-pecete'), img('tabak','kr-tabak'));
    const yuz = h('div.kr-yuz'); temel.append(yuz); govde.append(temel);
    return {temel,yuz};
  }
  function hamur(yuz: HTMLElement, id: string, sinif = '') {
    const nesne = img(id, 'kr-hamur ' + sinif); yuz.append(nesne); return nesne;
  }
  function hedef(yuz: HTMLElement, ad: string, is: () => void) {
    const hedef = dugme(ad, 'kr-hedef'); hedef.dataset.krepHedef = '';
    bas(hedef, () => { if (!mesgul) is(); }); yuz.append(hedef); return hedef;
  }
  function arac(ad: string, varlik: string) {
    const kulp = dugme(ad, 'kr-arac', img(varlik)); kulp.dataset.krepArac = varlik;
    const alt = h('div.kr-araclik',{},kulp); govde.append(alt); return kulp;
  }
  function surukle(b: HTMLButtonElement, hedef: HTMLElement, basar: (p?: Nokta, sonHareket?:string) => void, sec: () => void, ikinciHedef?:HTMLElement) {
    let ort: Nokta | undefined;
    const hedefler=ikinciHedef?[hedef,ikinciHedef]:[hedef];
    const temiz = () => {
      b.classList.remove('elde');
      b.style.transform = '';
      hedefler.forEach(el=>el.classList.remove('kr-yakin'));
      ort=undefined;
    };
    jest(b, {
      basla: () => { ort = merkez(b); },
      tasi: (p,ilk) => {
        if(mesgul || !ort || Math.hypot(p.x-ilk.x,p.y-ilk.y)<6) return;
        b.classList.add('elde');
        b.style.transform='translate('+(p.x-ilk.x)+'px,'+(p.y-ilk.y)+'px)';
        hedefler.forEach(el=>el.classList.toggle('kr-yakin',icinde(el,p,8)));
      },
      birak: (p,_ilk,tik) => {
        const sonHareket=b.style.transform;
        temiz();
        if(mesgul) return;
        if(tik) sec();
        else if(hedefler.some(el=>icinde(el,p,8))) basar(p,sonHareket);
      },
      iptal:temiz, klavye: () => {if(!mesgul)sec();},
    });
  }
  function karistir() {
    if(d.sepet){
      const a=h('div.kr-sepet',{'aria-label':dil('Meyve sepetim','My fruit basket')},
        h('span',{},...siparis(d.sepet).meyveler.map(t=>img(t))),h('strong',{},dil('Meyvelerim','My fruit')));
      govde.append(a);
    }
    const temel=h('div.kr-tezgah.kr-karisim', {}, img('karisim-kasesi','kr-tabak'));
    const yuz=h('div.kr-yuz'); temel.append(yuz); govde.append(temel);
    const hazir = d.icerik.length===3;
    if(d.cirpma>0) {
      hamur(yuz,'karisim-once');
    } else {
      d.icerik.forEach(id=>yuz.append(img(id+'-kasede','kr-ham-icerik kr-icerik-'+id)));
    }
    if(hazir) {
      const firca=img(d.cirpma?'cirpici-hamurlu':'cirpici','kr-cirpici-elde');
      yuz.append(firca);
      const cember=dugme('Hamuru çırp','kr-cirp'); cember.dataset.krepCirp=''; yuz.append(cember);
      cirp({
        cember,firca,ilk:d.cirpma,
        goster:(n,vurus)=>{
          yuz.querySelectorAll('.kr-ham-icerik,.kr-hamur').forEach(el=>el.remove());
          if(n){
            const yemek=hamur(yuz,n===1?'karisim-once':'karisim-son');
            if(n>d.cirpma){ses(efekt.ovala);yemek.classList.add('kr-girdap');}
          }else for(const id of d.icerik)yuz.append(img(id+'-kasede','kr-ham-icerik kr-icerik-'+id));
          firca.src=krepResmi(n?'cirpici-hamurlu':'cirpici');
          firca.classList.toggle('kr-vurus',vurus);
          if(vurus&&n===1)sonra(480,()=>{if(d.cirpma===1)firca.classList.remove('kr-vurus');});
        },
        kaydet:n=>{
          d.cirpma=n;yaz(d);
          if(n===2){mesgul=true;sonra(520,()=>gec('dok'));}
        }
      });
      return;
    }
    const yuva=hedef(yuz,'Malzemeyi kâseye koy',()=>{const b=raf.querySelector('.kr-ham-malzeme:enabled');if(b)salla(b);});
    const raf=h('div.kr-ham-raf');
    function ekle(id:HamMalzeme,p?:Nokta) {
      if(mesgul || d.icerik.includes(id)) return;
      mesgul=true; d.icerik.push(id); yaz(d);
      const b=raf.querySelector<HTMLButtonElement>('[data-krep-icerik="'+id+'"]')!;
      yuva.hidden=true;
      kaseyeEkle(yuz,id,b,p,img,sonra,
        ()=>ses(id==='yumurta'?efekt.pof:id==='sut'?efekt.vicik:efekt.yapis),
        ()=>{mesgul=false;ciz();});
    }
    for(const [id,ad,nesne] of HAM_MALZEMELER) {
      const b=dugme(ad,'kr-ham-malzeme',img(nesne)); b.dataset.krepIcerik=id;
      if(d.icerik.includes(id)) { b.disabled=true; b.classList.add('kr-eklendi'); }
      surukle(b,yuva,p=>ekle(id,p),()=>ekle(id));
      raf.append(b);
    }
    govde.append(raf);
  }

  function dok() {
    const {yuz} = tezgah('tava');
    const surahi = arac('Hamur sürahisini tut', 'surahi');
    const yuva = hedef(yuz, 'Hamuru tavaya dök', doldur);
    function doldur() {
      if(mesgul) return; mesgul = true; yuva.hidden=true; surahi.style.visibility='hidden';
      const el = img('surahi-egik','kr-doken'); yuz.append(el);
      const akinti = hamur(yuz,'hamur-az','kr-dokulen'); ses(efekt.vicik);
      sonra(430,()=>{ el.src=krepResmi('surahi-son'); akinti.classList.add('kr-buyudu'); });
      sonra(860,()=>gec('yay'));
    }
    surukle(surahi,yuva,doldur,doldur);
  }
  function yay() {
    const {temel,yuz} = tezgah('tava');
    const krep=hamur(yuz,d.yon ? 'hamur-yayilan' : 'hamur-az','kr-yay-'+d.yon);
    const kol = dugme('Tavayı eğ', 'kr-tava-tut'); kol.dataset.krepYay=''; temel.append(kol);
    const yon = YONLER[Math.min(d.yon,2)];
    const rozet = renkli(['Sola eğ','Yukarı eğ','Sağa eğ'][Math.min(d.yon,2)],'kr-yon','ileri');
    rozet.dataset.krepYon=String(d.yon); rozet.dataset.canli='yok'; rozet.style.setProperty('--aci',d.yon===0?'180deg':d.yon===1?'-90deg':'0deg');
    govde.append(rozet);
    function eg() {
      if(mesgul) return; mesgul=true; ses(efekt.dalga);
      temel.style.setProperty('--egim', (yon.x || -0.35)*8+'deg'); temel.classList.add('kr-egiliyor');
      krep.className='kr-hamur kr-yay-'+(d.yon+1); krep.src=krepResmi(d.yon===2?'hamur-tam':'hamur-yayilan');
      sonra(350,()=>{ d.yon++; yaz(d); if(d.yon<3) { mesgul=false; ciz(); } else {
        krep.src=krepResmi('hamur-kabarcik'); ses(efekt.ovala);
        sonra(370,()=>{krep.src=krepResmi('hamur-kenar');}); sonra(850,()=>gec('cevir'));
      }});
    }
    bas(rozet,eg);
    jest(kol,{tasi:(p,ilk)=>{if(!mesgul)temel.style.rotate=Math.max(-7,Math.min(7,(p.x-ilk.x)/12))+'deg';},birak:(p,ilk,tik)=>{temel.style.rotate=''; if(tik || (p.x-ilk.x)*yon.x+(p.y-ilk.y)*yon.y>16)eg();},iptal:()=>{temel.style.rotate='';},klavye:eg});
  }
  function cevir() {
    const {yuz}=tezgah('tava');
    const taban=hamur(yuz,'hamur-kenar');
    const spatula=arac(d.ikinci?'Krebi spatulayla tabağa al':'Spatulayı tut','spatula');
    if(d.ikinci)spatula.dataset.krepAl='';
    let gosterilen:Derece|undefined, kalkti=false;
    function goster(){
      const seviye=derece(d.isiMs);
      if(gosterilen===seviye)return;
      gosterilen=seviye;alan.dataset.krepIsisi=seviye;
      if(d.sepet){
        const mesaj=seviye==='erken'?dil('Altın rengi bekle','Wait for golden brown'):seviye==='iyi'?dil('Tam kıvamında','Golden brown'):dil('Tavadan al','Take it off the pan');
        duyu.textContent=mesaj;
      }
      taban.src=krepResmi(poz(kalkti?'krep-kalkis':'krep-pismis',seviye));
      if(seviye==='iyi'){
        ses(efekt.tink);rehber.planla();
        taban.classList.add('kr-oldu');
        if(d.sepet?.length===1&&isiGoster)ocagiDurdur();
      }
    }
    goster();if(!d.spatulada&&!(d.sepet?.length===1&&gosterilen==='iyi'))ocagiBaslat(goster);
    function al(){
      if(mesgul)return;
      ocagiDurdur();d.sonYuz=derece(d.isiMs); yaz(d);
      ses(efekt.pof);gec('meyve');
    }
    // Çiğken de alınabilir: soluk yüz tabakta ve puanda kalır, el yalnız altın olunca gösterir.
    const dene=()=>{
      if(mesgul)return;
      if(d.ikinci)al();else kaldir();
    };
    const yuva=hedef(yuz,d.ikinci?'Krebi tavadan tabağa al':'Spatulayı krebin altına sok',dene);
    function kaldir() {
      if(mesgul) return; mesgul=true; yuva.remove(); spatula.style.visibility='hidden';kalkti=true;
      ocagiDurdur();d.spatulada=true;yaz(d);alan.dataset.krepIsisi=derece(d.isiMs);
      const spat = img('spatula-yan','kr-spatula-altta'); yuz.append(spat);
      taban.src=krepResmi(poz('krep-kalkis',derece(d.isiMs))); taban.classList.add('kr-kalkis');
      const tut = dugme('Krebi yukarı çevir','kr-kaldir',ikon('ileri')); tut.dataset.krepAt='';tut.dataset.canli='yok'; yuz.append(tut);
      let atildi=false;
      function at(yukseklik=.47,yan=0) {
        if(atildi) return; atildi=true;
        const ilk=derece(d.isiMs);d.ilkYuz=ilk;d.ikinci=true;d.isiMs=0;delete d.spatulada;yaz(d);
        tut.remove();ses(efekt.ucus);
        taban.style.setProperty('--krep-ucus-y',-yukseklik*100+'%');
        taban.style.setProperty('--krep-ucus-x',yan*100+'%');
        spat.classList.add('kr-kaldirdi');taban.className='kr-hamur kr-ucus';taban.src=krepResmi(poz('krep-hava',ilk));
        sonra(150,()=>{taban.src=krepResmi(poz('krep-havayuksek',ilk));});
        sonra(340,()=>{taban.src=krepResmi(poz('krep-inis',ilk));});
        sonra(590,()=>{taban.className='kr-hamur';spat.remove();ses(efekt.pof);});
        sonra(800,()=>{mesgul=false;ciz();konus();});
      }
      jest(tut,{birak:(p,ilk,tik)=>{
        if(tik){at();return;}
        const boy=yuz.clientHeight;
        if(ilk.y-p.y<Math.max(13,boy*.09))return;
        at(Math.max(.30,Math.min(.72,(ilk.y-p.y)/boy)),Math.max(-.15,Math.min(.15,(p.x-ilk.x)/yuz.clientWidth)));
      },klavye:()=>at()});
    }
    surukle(spatula,yuva,dene,dene);
    if(d.spatulada)kaldir();else rehber.planla();
  }
  function tabakParcalari(yuz: HTMLElement) {
    if(!d.meyve) return;
    d.parcalar.forEach((p,i) => {
      const nesne=img(p.meyve,'kr-parca');
      nesne.style.left=p.x+'%'; nesne.style.top=p.y+'%'; nesne.style.setProperty('--don',(i-1)*12+'deg'); yuz.append(nesne);
    });
  }
  function meyve() {
    const {yuz}=tezgah('tabak'); hamur(yuz,poz('krep-pismis',sonDerece(d))); tabakParcalari(yuz);
    const liste = h('div.kr-meyvelik');
    const sabit=d.sepet?[{x:32,y:39},{x:68,y:39},{x:50,y:70}]:DOLGU;
    function dilimYeri(ilk:Nokta){
      const bos=(p:Nokta)=>bosYerde(p,d.parcalar,23);
      if(!d.sepet)return bos(ilk)?ilk:sabit.find(bos)??ilk;
      // Kare dokunma alanları en küçük yatay telefonda bile birbirini örtmesin.
      const pay=Math.max(23,Math.min(30,4450/yuz.getBoundingClientRect().width));
      const uygun=(p:Nokta)=>d.parcalar.every(n=>Math.max(Math.abs(p.x-n.x),Math.abs(p.y-n.y))>=pay);
      if(uygun(ilk))return ilk;
      let enIyi:Nokta|undefined,uzaklik=Infinity;
      for(let y=19;y<=81;y++)for(let x=19;x<=81;x++){
        const u=(x-ilk.x)**2+(y-ilk.y)**2;
        if(u>=uzaklik||(x-50)**2+(y-50)**2>31**2||!uygun({x,y}))continue;
        uzaklik=u;enIyi={x,y};
      }
      return enIyi??sabit.find(bos)??ilk;
    }
    function birak(secimId:Meyve,p?: Nokta) {
      if(mesgul || d.parcalar.length>=3) return;
      // İstenmeyen meyve de krebe konur; müşterinin fişi yalnız öne çıkar.
      const istenmedi=!!istek&&!istek.meyveler.some((m,i)=>m===secimId&&!krepDilimEslesmeleri(istek.meyveler,d.parcalar.map(q=>q.meyve))[i]);
      d.meyve=secimId;
      const i=d.parcalar.length;
      const r=yuz.getBoundingClientRect();
      const ilkYer = p ? kenaraAl({x:(p.x-r.left)*100/r.width,y:(p.y-r.top)*100/r.height}) : sabit[i];
      d.parcalar.push({ ...dilimYeri(ilkYer), meyve: secimId });
      yaz(d); ses(efekt.yapis);
      ciz();
      const son=govde.querySelectorAll('.kr-parca')[i];
      son?.animate([{translate:'-50% -75%'},{translate:'-50% -45%'},{translate:'-50% -50%'}],zaman(220));
      const fis=ust.querySelector('.kr-fis');
      if(istenmedi&&fis)void hareket(fis,[{scale:'1'},{scale:'1.18'},{scale:'1'}],420);
    }
    const yuva=hedef(yuz,'Meyveyi krep üzerine bırak',()=>{const b=liste.querySelector('[data-krep-meyve="'+(eksikMeyve()??MEYVELER[0][0])+'"]');if(b)salla(b);});
    const bos = sabit[d.parcalar.length];
    if(bos) { const nokta=h('i.sef-halka.sef-sirada.kr-nokta'); nokta.style.left=bos.x+'%'; nokta.style.top=bos.y+'%'; yuz.append(nokta); }
    // Altı iri seçenek: müşterinin istedikleri ve kalanlardan sırayla.
    const sunulan=new Set<string>([...(istek?.meyveler??[]),...(d.sepet??[]),...MEYVELER.map(a=>a[0])].filter((m,i,t)=>t.indexOf(m)===i).slice(0,d.sepet?.length===1?3:6));
    for(const [id,ad] of MEYVELER) {
      if(!sunulan.has(id))continue;
      const b=dugme(ad,'kr-meyve',img(id)); b.dataset.krepMeyve=id;
      b.disabled=d.parcalar.length===3;
      surukle(b,yuva,p=>birak(id,p),()=>birak(id));
      liste.append(b);
    }
    govde.append(h('div.kr-meyve-rafi',{},liste));
    if(d.parcalar.length===3){mesgul=true;sonra(650,()=>gec('katla'));}
  }
  function katla() {
    const {yuz}=tezgah('tabak');
    const taban=hamur(yuz,poz(d.kat===0?'krep-pismis':'krep-yari',sonDerece(d)),d.kat===0?'':'kr-yarim');
    tabakParcalari(yuz); if(d.kat) yuz.classList.add('kr-ic-dolgu');
    const kat=dugme(d.kat ? 'Krebi bir daha katla' : 'Krebi ikiye katla','kr-kat',ikon('ileri'));kat.dataset.canli='yok'; // canlı katman okun dönüşünü bilmez, basınca yön değişirdi
    kat.classList.toggle('ikinci',!!d.kat); kat.dataset.krepKat=String(d.kat); yuz.append(kat);
    const kizarma=sonDerece(d);
    krebiKatla({
      yuz,taban,kat,parcalar:d.parcalar,kizarma,ikinci:!!d.kat,
      yari:krepResmi(poz('krep-yari',kizarma)),son:krepResmi(poz('krep-katli',kizarma)),
      baslat(){
        if(mesgul||kapali)return false;
        mesgul=true;ses(efekt.sayfa);return true;
      },
      bitir(){
        if(kapali)return;
        d.kat++;
        if(d.kat===2)gec('servis');else{yaz(d);mesgul=false;ciz();}
      }
    });
  }
  function servis(bitti: boolean) {
    const sonuc=MEYVELER.find(m=>m[0]===d.meyve)?.[2] || 'cilekli';
    govde.append(img('sunum-bezi','kr-sunum-bezi'));
    const karisik = new Set(d.parcalar.map(p=>p.meyve)).size > 1;
    const kizarma=sonDerece(d), ozelCizim=!!istek||!!d.sunum||karisik||kizarma!=='iyi';
    const tabak=dugme('Meyveli krep tabağını tut','kr-sunum',ozelCizim ? karisikTabak(d.parcalar,kizarma,d.sunum) : img(sonuc));tabak.dataset.krepPisme=kizarma;
    tabak.dataset.sunum=d.sunum??'katli';
    tabak.dataset.krepTabak=karisik ? 'karisik' : sonuc; govde.append(tabak);
    if(bitti) {
      tabak.disabled=true;const oy=yildizlar(krepPuani());oy.classList.add('kr-musteri-yildizi');govde.append(oy);
      const tamam=renkli('Siparişlere dön','kr-zil kr-tamam','onay');
      tamam.dataset.krepBitti=''; bas(tamam,kapat); govde.append(tamam); return;
    }
    const zil=dugme('Servis zilini çal','kr-zil kr-servis-zili',servisZili()); zil.dataset.krepZil=''; govde.append(zil);
    const tepsi=h('img.kr-servis-hedef',{src:servisTepsisi,alt:'',draggable:false});
    govde.insertBefore(tepsi,tabak);
    async function sun(_p?:Nokta, sonHareket='') {
      if(mesgul || d.adim!=='servis') return;
      mesgul=true;
      zil.classList.remove('kr-yakin');
      const bas=merkez(tabak),son=merkez(tepsi);
      const tasima=tabak.animate([
        {transform:sonHareket||'none'},
        {transform:'translate('+(son.x-bas.x)+'px,'+(son.y-bas.y)+'px) scale(.41)'},
      ],{duration:zaman(365),easing:'cubic-bezier(.24,.8,.26,1)',fill:'forwards'});
      let fotograf='krep/'+sonuc;
      try {
        const baski=ozelCizim?tabakFotografi(d.parcalar,kizarma,d.sunum):Promise.resolve(fotograf);
        [fotograf]=await Promise.all([baski,tasima.finished]);
      } catch {
        tasima.cancel();
        mesgul=false;
        if(!kapali)ses(efekt.hayir);
        return;
      }
      if(kapali)return;
      const tercih=istek&&d.istek!==undefined?{tarifId:'krep' as const,tur:d.istek,sepet:d.sepet,meyveler:d.parcalar.map(p=>p.meyve),porsiyon:{kizarma,sunum:d.sunum,parcalar:d.parcalar.map(p=>({...p}))}}:undefined;
      d.servis++; d.adim='son'; yaz(d);
      ayar.teslim(fotograf,krepPuani(),meyvePuani(),puan(kizarma),undefined,tercih);
      ses(efekt.tink);
      await zil.firstElementChild?.animate([
        {transform:'rotate(-10deg)'},{transform:'rotate(8deg)'},{transform:'rotate(-4deg)'},{transform:'none'}
      ],{duration:zaman(240),easing:'ease-out'}).finished.catch(()=>{});
      if(!kapali)kapat();
    }
    bas(zil,sun);
    surukle(tabak,zil,sun,()=>void sun(),tepsi);
  }
  function meyvePuani():1|2|3|undefined{
    if(!istek)return;
    const eslesen=krepDilimEslesmeleri(istek.meyveler,d.parcalar.map(p=>p.meyve)).filter(Boolean).length;
    return eslesen===3?3:eslesen===2?2:1;
  }
  function krepPuani():1|2|3{
    const pisme=puan(sonDerece(d));
    return Math.min(pisme,meyvePuani()??3) as 1|2|3;
  }
  function ciz() {
    govde.replaceChildren(); alan.dataset.krepAdim=d.adim;
    fon.src=krepResmi(d.adim==='karisim' ? 'hazirlik' : d.adim==='servis' || d.adim==='son' ? 'servis-penceresi' : d.adim==='meyve' || d.adim==='katla' ? 'meyve-tezgahi' : 'tezgah'); denetim();
    switch(d.adim) {
      case 'karisim': karistir(); break; case 'dok': dok(); break; case 'yay': yay(); break; case 'cevir': cevir(); break;
      case 'meyve': meyve(); break; case 'katla': katla(); break;
      case 'servis': servis(false); break; case 'son': servis(true); break;
    }
    rehber.planla();
  }
  // Devam ettirilen hazırlıkta son meyve veya son katın animasyonu yarıda kapanmış olabilir.
  if(d.adim==='karisim' && d.cirpma===2) d.adim='dok';
  if(d.adim==='yay' && d.yon===3) d.adim='cevir';
  if(d.adim==='katla' && d.kat===2) d.adim='servis';
  yaz(d); ciz(); konus();
}
