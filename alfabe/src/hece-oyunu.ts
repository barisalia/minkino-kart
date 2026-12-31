import { kucukGrup, tamDers } from './yas-grubu';
import { dersKaydiniOku, dersKaydiniYaz } from './ders-kaydi';
import { cerenSustur, cerenYuzu } from './konusma-dersi';
import { IKON } from './ikon';
import { adSesi as sozcukSesi, heceler, panoAdi, panoResmi, parcaSesi } from './pano-sozcukleri';
import { trambolinKur } from './trambolin';
import { bosBekleyici } from './bos-bekle';
import { oyunSesi } from './oyun-sesi';

import { bitisKutla, cerenSevinsin, parilti } from './cila';
import './hece-oyunu.css';

// Sözcükler Pano'nun listesinden (ders örnekleri, sözcük havuzu, Obur ve Harf Kutusu kartları; 21 Kasım). Her turda en az
// görülenler gelir, önceki turun sözcükleri gelmez (yeniRota).
const buyukBas = (s: string) => s[0].toLocaleUpperCase('tr') + s.slice(1);
const sozcukler = Object.keys(heceler).filter(id => heceler[id].length >= 2 && heceler[id].length <= 3 && panoResmi(id)).map(id => ({ id, example: buyukBas(panoAdi(id)) }));
const sec = <T>(dizi: T[]) => dizi[Math.floor(Math.random()*dizi.length)];
// 14 Aralık 2026 (düzeltme turu): bu oyunda tek iş zıplamaktır. Araya giren "taşları diz" sözcüğü kalktı; aynı iş Manyetik
// Hece Bulmacası'nda duruyor. Eski kayıttaki 'sirala' aşaması aynı heceden zıplayarak sürer.
type Asama = 'alkis' | 'sonuc';
type Oku = (id: string, sonra?: () => void, oynarken?:(saniye:number)=>void) => void;
const ilerlemeAnahtari='minkino-bagimsiz-hece-v1';
const gorulenAnahtari='minkino-hece-gorulen-sozcukler-v1';

type SozcukTekrarlari={kez:Record<string,number>;son:string[]};
function sozcukTekrarlariniOku():SozcukTekrarlari{
  const kayit:SozcukTekrarlari={kez:{},son:[]};
  try{
    const ham=dersKaydiniOku(gorulenAnahtari);
    if(!ham || ham.length>12000)return kayit;
    const veri=JSON.parse(ham);
    for(const {id} of sozcukler){
      const sayi=veri?.kez?.[id];
      if(Number.isSafeInteger(sayi)&&sayi>0)kayit.kez[id]=sayi;
    }
    if(Array.isArray(veri?.son))kayit.son=veri.son.filter((id:unknown)=>sozcukler.some(d=>d.id===id));
  }catch{/* Okunamayan eski kayıtta bütün sözcükler ilk kez görülür. */}
  return kayit;
}

function yeniRota(){
  const gecmis=sozcukTekrarlariniOku();
  function siradaki(adaylar:typeof sozcukler){
    const enAz=Math.min(...adaylar.map(d=>gecmis.kez[d.id]??0));
    const azGorulen=adaylar.filter(d=>(gecmis.kez[d.id]??0)===enAz);
    const farkli=azGorulen.filter(d=>!gecmis.son.includes(d.id));
    return sec(farkli.length?farkli:azGorulen);
  }
  const iki=sozcukler.filter(d=>heceler[d.id].length===2);
  const ilk=gecmis.son.length?siradaki(iki):iki.find(d=>d.id==='19')!;
  const rota=[ilk,siradaki(iki.filter(d=>d!==ilk))];
  if(!kucukGrup)rota.push(gecmis.son.length?siradaki(sozcukler.filter(d=>heceler[d.id].length===3)):sozcukler.find(d=>d.id==='23')!);
  return rota;
}
type TurKaydi={rota:string[];tur:number;asama:Asama;sira:number};
function turuOku():TurKaydi|undefined{
  try{
    const ham=dersKaydiniOku(ilerlemeAnahtari);
    if(!ham||ham.length>1200)return;
    const k=JSON.parse(ham);
    if(!Array.isArray(k.rota)||!(k.rota.length===(kucukGrup?2:3)||(!tamDers&&k.rota.length===2))||new Set(k.rota).size!==k.rota.length||
      !k.rota.every((id:unknown,i:number)=>typeof id==='string'&&sozcukler.some(d=>d.id===id)&&heceler[id].length===(i===2?3:2))||
      !Number.isInteger(k.tur)||k.tur<0||k.tur>=k.rota.length||!['alkis','sirala','birles','sonuc'].includes(k.asama)||
      !Number.isInteger(k.sira)||k.sira<0||k.sira>heceler[k.rota[k.tur]].length)return;
    const bitti=k.sira===heceler[k.rota[k.tur]].length;
    if((k.asama==='birles'||k.asama==='sonuc')&&!bitti)return;
    return {rota:k.rota,tur:k.tur,sira:k.sira,asama:bitti?'sonuc':'alkis'};
  }catch{return;}
}

export function heceOyunuKur(alan: HTMLElement, oku: Oku, bitir: () => void): () => void {
  const onceki=turuOku();
  const rota=onceki ? onceki.rota.map(id=>sozcukler.find(d=>d.id===id)!) : yeniRota();
  const ana = document.createElement('section');
  ana.className = 'ho';
  ana.setAttribute('aria-label','Hece Oyunu');
  ana.innerHTML = '<div class="tr-kok"></div>' + cerenYuzu('ho-ogretmen') +
    '<button type="button" class="ho-dinle" aria-label="Ceren Öğretmen’i yeniden dinle">' + IKON.hoparlor + '</button>' +
    '<div class="ho-ilerleme" role="img">' + rota.map(d=>'<img src="'+panoResmi(d.id)+'" alt="" draggable="false">').join('') + '</div>' +
    '<div class="ho-yuvalar" role="group" aria-label="Sözcüğün heceleri"></div>' +
    '<div class="ho-son" aria-hidden="true" hidden></div>' +
    '<button type="button" class="ho-ileri" aria-label="Oyunlara dön" hidden>'+IKON.oyna+'</button>' +
    '<span role="status" class="ho-durum"></span>';
  alan.replaceChildren(ana);
  const bul = <T extends HTMLElement>(s:string) => ana.querySelector<T>(s)!;
  const yuvalar = bul<HTMLElement>('.ho-yuvalar'), park = bul<HTMLElement>('.tr-kok'), dinle = bul<HTMLButtonElement>('.ho-dinle');
  const ileri = bul<HTMLButtonElement>('.ho-ileri'), ilerleme = bul<HTMLElement>('.ho-ilerleme');
  const son = bul<HTMLElement>('.ho-son'), durum = bul<HTMLElement>('.ho-durum');
  let tur=onceki?.tur??0, sira=0, asama:Asama='alkis', parkur:ReturnType<typeof trambolinKur>|undefined;
  let ucuyor=false, bittiMi=false, kapali=false, sesNo=0, bekleme=0;
  const ders=()=>rota[tur];
  const heceListesi=()=>heceler[ders().id];

  function kaydet(){dersKaydiniYaz(ilerlemeAnahtari,JSON.stringify({rota:rota.map(d=>d.id),tur,asama,sira}));}
  const bos=bosBekleyici(()=>{if(!kapali&&!ucuyor)dinlet();},undefined,()=>{
    if(kapali||ucuyor)return;
    if(bittiMi){if(!matchMedia('(prefers-reduced-motion: reduce)').matches){ileri.classList.remove('ho-durt');void ileri.offsetWidth;ileri.classList.add('ho-durt');}return ileri;}
    return parkur?.goster();
  });
  /** Sözler sırayla çalar. Oyun beklemez: çocuk konuşma sürerken de dokunabilir, o zaman söz kesilir. */
  function okuSira(ids:string[],bitti:()=>void=()=>{if(!ucuyor)bos.kur();},basla?:()=>void){
    const no=++sesNo;bos.dur();clearTimeout(bekleme);
    function cal(i:number){
      if(kapali||no!==sesNo)return;
      if(i===ids.length){bitti();return;}
      let basladi=false;
      const bas=()=>{if(i===0&&!basladi&&!kapali&&no===sesNo){basladi=true;basla?.();}};
      oku(ids[i],()=>{bas();if(!kapali&&no===sesNo)bekleme=window.setTimeout(()=>cal(i+1),i+1<ids.length?160:0);},bas);
    }
    cal(0);
  }
  function dinlet(){
    if(ucuyor||kapali)return;
    okuSira(bittiMi?['zipla-bitti']:[sozcukSesi(ders().id),'zipla-karsi']);
  }
  function yuvalariCiz(){
    yuvalar.classList.remove('ho-tam');
    yuvalar.replaceChildren(...heceListesi().map((h,i)=>{
      const yer=document.createElement('span');
      yer.className='ho-yuva'+(i<sira?' ho-dolu':'');yer.setAttribute('aria-label',(i+1)+'. hece');
      if(i<sira)yer.textContent=h;
      return yer;
    }));
  }
  function atla(i:number){
    if(ucuyor||kapali||bittiMi)return;
    if(i!==sira){oyunSesi('geri');parkur!.yanlis(i);okuSira(['zipla-sira']);parkur!.goster();return;}
    const h=heceListesi()[i];
    ucuyor=true;
    // Hece sesi başlayınca arkadaş havalanır; yere değince sıra ilerler (çocuk sesin bitmesini beklemez).
    const ilerle=()=>{
      if(kapali)return;
      sira=i+1;bos.sifirla();
      if(sira===heceListesi().length){asama='sonuc';kaydet();karsiya();}
      else{kaydet();ucuyor=false;bos.kur();}
    };
    let kalkti=false;
    const kalk=()=>{
      if(kalkti||kapali)return;kalkti=true;
      const yer=yuvalar.children[i] as HTMLElement;yer.textContent=h;yer.classList.add('ho-dolu');durum.textContent=h;
      parkur!.zipla(i,ilerle);
    };
    // Ses bir türlü başlamazsa da arkadaş zıplar; dokunuş karşılıksız kalmaz.
    okuSira([parcaSesi(h)],()=>{},kalk);window.setTimeout(kalk,400);
  }
  // Son heceden sonra arkadaş karşı kütüğe kendi atlar; heceler birleşip sözcük olur, sıradaki arkadaş gelir.
  function karsiya(){
    ucuyor=true;oyunSesi('birles');
    parkur!.karsiyaGec(()=>{
      const tam=document.createElement('strong');tam.textContent=ders().example.toLocaleLowerCase('tr');
      yuvalar.classList.add('ho-tam');yuvalar.replaceChildren(tam);durum.textContent=ders().example;
      ilerleme.children[tur].classList.add('ho-dolu');
      parilti(tam,10);cerenSevinsin();
      okuSira([sozcukSesi(ders().id)],()=>{bekleme=window.setTimeout(()=>{if(!kapali)sonraki();},900);});
    });
  }
  function sonraki(){
    if(tur+1<rota.length){tur++;turuKur(0);return;}
    bitisGoster();
  }
  function bitisGoster(){
    parkur?.kapat();parkur=undefined;bittiMi=true;ucuyor=false;bos.sifirla();
    for(const el of park.querySelectorAll('.tr-yay,.tr-kutuk,.tr-yolcu,.tr-golge'))el.remove();
    ana.dataset.asama='son';yuvalar.hidden=true;ilerleme.hidden=true;
    son.innerHTML=rota.map(d=>'<img src="'+panoResmi(d.id)+'" alt="" draggable="false">').join('');son.hidden=ileri.hidden=false;
    bitisKutla(son);cerenSevinsin();okuSira(['zipla-bitti']);
  }
  function turuKur(bas:number,bitmis=false){
    parkur?.kapat();bos.sifirla();
    sira=bas;asama='alkis';ucuyor=false;
    ana.dataset.kelime=ders().id;ana.dataset.tur=String(tur+1);ana.dataset.asama='alkis';
    [...ilerleme.children].forEach((r,i)=>r.classList.toggle('ho-dolu',i<tur));
    ilerleme.setAttribute('aria-label',(tur+1)+' / '+rota.length);
    parkur=trambolinKur(park,ders().id,heceListesi(),sira,atla);
    yuvalariCiz();
    if(bitmis){asama='sonuc';karsiya();return;}
    kaydet();
    okuSira(tur===0&&!sira?[sozcukSesi(ders().id),'zipla-karsi']:[sozcukSesi(ders().id)]);
  }
  function kapat(){
    kapali=true;bos.kapat();sesNo++;clearTimeout(bekleme);cerenSustur();parkur?.kapat();ana.remove();
  }
  dinle.onclick=dinlet;
  ileri.onclick=()=>{
    if(kapali||!bittiMi)return;
    const gecmis=sozcukTekrarlariniOku();gecmis.son=rota.map(d=>d.id);
    for(const id of gecmis.son)gecmis.kez[id]=(gecmis.kez[id]??0)+1;
    dersKaydiniYaz(gorulenAnahtari,JSON.stringify(gecmis));dersKaydiniYaz(ilerlemeAnahtari,null);
    kapat();bitir();
  };
  turuKur(onceki?.sira??0,onceki?.asama==='sonuc');
  return kapat;
}
