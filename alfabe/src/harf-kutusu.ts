import type { Bulduklarim } from './bulduklarim';
import { dersKaydiniOku, dersKaydiniYaz } from './ders-kaydi';
import { cerenSustur } from './konusma-dersi';
import { oyunSesi } from './oyun-sesi';
import { bosBekleyici } from './bos-bekle';
import { gunlukYanlis } from './gunluk';
import { IKON } from './ikon';
import { resimTabaklari, type Ders, type Lokma } from './obur-tabaklari';
import './harf-kutusu.css';

const pozlar=import.meta.glob<string>('../../assets/alfabe/obur/*.webp',{eager:true,query:'?url',import:'default'});
type Ses=(id:string,bitince?:()=>void)=>void;
type Nokta={x:number;y:number};
type Asama='oyun'|'son';
/** `sonDugme`: devam yazısı (dersin akışındaki sonraki adım, main.ts → dersGoster); `_son`: son adım mı (30 Aralık'a dek albüm resmi konurdu). */
export function harfKutusuKur(alan:HTMLElement,ders:Ders,oku:Ses,sonraki:(bulunan:Bulduklarim)=>void,sonDugme='Haritaya dön',_son=true) {
  const kayitAnahtari='minkino-obur-resim-v3-'+ders.id;
  let onceki;
  try{onceki=JSON.parse(dersKaydiniOku(kayitAnahtari)||'null');}catch{/* Eski kayıt okunamazsa yeni tabak açılır. */}
  const tohum=Number.isInteger(onceki?.tohum)?onceki.tohum:Math.floor(Math.random()*4294967296);
  let durumSayisi=tohum;
  function rastgele(){
    durumSayisi=(Math.imul(1664525,durumSayisi)+1013904223)>>>0;
    return durumSayisi/4294967296;
  }
  const tabaklar=resimTabaklari(ders,rastgele);
  const calisma={sira:0,yenen:new Set<string>()};
  const sakin=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let asama:Asama='oyun', kapali=false, kilit=false, yanlis=0, nesil=0;
  let zaman=0, bekleyen=0, sesSirasi=0, beklemeDenetimi:(()=>void)|undefined;
  let surukleme:{b:HTMLButtonElement;id:number;bas:Nokta;hareket:boolean}|undefined;
  if(Number.isInteger(onceki?.sira)&&onceki.sira>=0&&onceki.sira<=tabaklar.length){
    calisma.sira=Math.min(onceki.sira,tabaklar.length-1);
    if(onceki.sira===tabaklar.length)asama='son';
  }
  function sakla(){
    const ilerleme=asama==='son'?tabaklar.length:calisma.sira+(calisma.yenen.size?1:0);
    dersKaydiniYaz(kayitAnahtari,JSON.stringify({tohum,sira:ilerleme}));
  }
  let hayalet:HTMLElement|undefined, ucus:Animation|undefined;
  alan.innerHTML='<section class="hk"><header class="hk-ust"><h1>Obur Harf Canavarı</h1><button type="button" class="at-ses hk-dinle" aria-label="Ne yapacağını dinle">'+IKON.hoparlor+'</button></header>'+
    '<div class="hk-masa"><div class="hk-sol"><div class="hk-ders" hidden></div><div class="hk-kartlar" role="group" aria-label="Obur’un tabağı"></div></div>'+
    '<div class="hk-istasyon"><button class="hk-kutu" type="button" aria-label="Obur’un istediğini dinle" data-poz="bekle">'+
    Object.entries(pozlar).map(([yol,src])=>'<img class="hk-poz" data-ad="'+yol.split('/').pop()!.split('.')[0]+'" alt="" draggable="false" src="'+src+'">').join('')+
    '<span class="hk-gozler" aria-hidden="true"><i></i><i></i></span><span class="hk-etiket"></span></button><div class="hk-lokmalar" aria-label="Bu oyundaki ilerleme"></div></div></div>'+
    '<div class="hk-alt"><p class="hk-durum" role="status"></p><button type="button" class="hk-devam" hidden></button></div></section>';
  const kok=alan.querySelector<HTMLElement>('.hk')!, kartlar=kok.querySelector<HTMLElement>('.hk-kartlar')!, anlatim=kok.querySelector<HTMLElement>('.hk-ders')!;
  const obur=kok.querySelector<HTMLButtonElement>('.hk-kutu')!, etiket=kok.querySelector<HTMLElement>('.hk-etiket')!, sayac=kok.querySelector<HTMLElement>('.hk-lokmalar')!;
  const durum=kok.querySelector<HTMLElement>('.hk-durum')!, devam=kok.querySelector<HTMLButtonElement>('.hk-devam')!, dinle=kok.querySelector<HTMLButtonElement>('.hk-dinle')!;
  const mevcut=()=>tabaklar[calisma.sira];
  const simdi=(n:number)=>!kapali && n===nesil;
  function konus(ids:string[],bitince?:()=>void,duyuldu?:(id:string)=>void) {
    const token=++sesSirasi;cerenSustur();
    function cal(i:number){if(kapali||token!==sesSirasi)return;if(i===ids.length){bitince?.();return;}
      oku(ids[i],()=>{if(kapali||token!==sesSirasi)return;duyuldu?.(ids[i]);cal(i+1);});}
    cal(0);
  }
  function yuz(ad:string){obur.dataset.poz=ad;}
  function goz(x?:number,y?:number) {
    const r=obur.getBoundingClientRect();
    const dx=x===undefined?0:x-r.left-r.width*.5,dy=y===undefined?0:y-r.top-r.height*.30;
    const uzunluk=Math.max(r.width*.63,Math.hypot(dx,dy),1);
    obur.style.setProperty('--x',String(dx/uzunluk*31)+'%');
    obur.style.setProperty('--y',String(dy/uzunluk*20)+'%');
  }
  function ilerleme() {
    sayac.replaceChildren(...tabaklar.map((_,i)=>{
      const a=document.createElement('span');
      a.className=asama==='son'||i<calisma.sira?'tam':i===calisma.sira?'simdi':'';
      a.setAttribute('aria-label',(i+1)+'. tabak');return a;
    }));
  }
  function gosterKart(k:Lokma) {
    if(k.resim){const img=new Image();img.src=k.resim;img.draggable=false;img.alt='';return img;}
    const s=document.createElement('span');s.className='hk-harf';s.textContent=k.harf!;return s;
  }
  function etiketle() {
    const t=mevcut();
    if(asama==='son'){etiket.textContent='♥';return;}
    if(t.etiket){etiket.textContent=t.etiket;return;}
    etiket.replaceChildren(gosterKart(t.kartlar.find(k=>k.id===t.hedefler[0])!));
  }
  // Genel yönerge ("Dinle. Hangi resmi istiyorum?" / "Göbeğimdeki harfe bak…") bir oyunda bir kez söylenir;
  // sonraki tabaklarda ve yanlış kartta yalnız istenen sözcük (18 Kasım 2026, Barış: "aynı yönerge bir kez").
  // Boşta hatırlatma ve dinle düğmesi isteğin tamamını söyler. Yönerge sonuna dek çalınca duyulmuş sayılır:
  // çocuk ilk tabakta hemen dokunup yönergeyi keserse sonraki tabakta yeniden söylenir.
  const GENEL_YONERGE=new Set(['obur-kucuk']);
  let yonergeDuyuldu=false;
  const yonergeyiSay=(id:string)=>{if(GENEL_YONERGE.has(id))yonergeDuyuldu=true;};
  const istek=(sesler:string[])=>yonergeDuyuldu?sesler.filter(id=>!GENEL_YONERGE.has(id)):sesler;
  function tarif(kisa=false){
    if(kilit)return;
    bos.dur();
    if(asama==='son'){konus(['obur-tur-tamam'],bosKur);return;}
    const sesler=mevcut().sesler;
    konus(kisa?istek(sesler):sesler,bosKur,yonergeyiSay);
  }
  // Çocuk bir süre hiçbir kartı vermezse Ceren isteği yineler; ikincisinde doğru kart çerçevelenip
  // Obur'a doğru uçarak gösterilir. Tur bittiyse "devam" düğmesi hafifçe sallanır.
  const bos=bosBekleyici(()=>{
    if(kapali||kilit||surukleme)return;
    if(asama==='son'){
      if(!sakin){devam.classList.remove('hk-durt');void devam.offsetWidth;devam.classList.add('hk-durt');}
      bosKur();return;
    }
    tarif();
  },undefined,()=>{
    // 5 sn sessizlik: istenen kart çerçevelenir, küçük kopyası Obur'un ağzına uçar.
    if(kapali||kilit||surukleme)return;
    if(asama==='son')return devam;
      const beklenen=mevcut().hedefler.find(h=>!calisma.yenen.has(h));
      const kart=[...kartlar.children].find(el=>(el as HTMLElement).dataset.kart===beklenen) as HTMLButtonElement|undefined;
      if(kart&&!kart.disabled){kart.classList.add('hk-ipucu');return {nereden:kart,nereye:obur};}
  });
  function bosKur(){if(!kapali&&!kilit&&!surukleme)bos.kur();}
  function birak(){
    const eski=surukleme;surukleme=undefined;
    if(eski?.b.hasPointerCapture(eski.id))eski.b.releasePointerCapture(eski.id);
    eski?.b.classList.remove('hk-tutuldu');
    hayalet?.remove();hayalet=undefined;
    if(!kilit)yuz('bekle');
  }
  function temizle(){beklemeDenetimi=undefined;ornekHareket?.cancel();nesil++;sesSirasi++;clearTimeout(zaman);clearTimeout(bekleyen);cerenSustur();birak();ucus?.cancel();ucus=undefined;kok.querySelectorAll('.hk-ucan,.hk-konfeti').forEach(el=>el.remove());kilit=false;goz();}
  function ileriDugmesi(ad:string) {
    devam.setAttribute('aria-label',ad);devam.innerHTML=IKON.oyna;
  }
  function ciz(){
    temizle();const t=mevcut();yanlis=0;sakla();
    kok.dataset.lokma=String(calisma.sira+1);kok.dataset.asama=asama;kok.dataset.mod='resim';
    kartlar.replaceChildren();kartlar.hidden=asama!=='oyun';anlatim.hidden=true;devam.hidden=asama==='oyun';
    yuz(asama==='son'?'tok':'bekle');etiketle();ilerleme();
    if(asama==='son'){
      anlatim.hidden=false;
      const tepsi=document.createElement('div');tepsi.className='hk-bitmis-tabak';tepsi.setAttribute('aria-label','Obur’a verdiğin lokmalar');
      const gorulen=new Set<string>();
      for(const tur of tabaklar)for(const id of tur.hedefler){
        if(gorulen.has(id))continue;
        gorulen.add(id);
        const k=tur.kartlar.find(k=>k.id===id)!;
        const lokma=document.createElement('button');lokma.type='button';lokma.setAttribute('aria-label',k.ad+' dinle');
        lokma.append(gosterKart(k));lokma.onclick=()=>konus([k.ses]);tepsi.append(lokma);
      }
      anlatim.replaceChildren(tepsi);
      durum.textContent='Resim tabağını bitirdin!';
      ileriDugmesi(sonDugme);
      tarif();return;
    }
    kartlar.dataset.adet=String(t.kartlar.length);
    for(const k of t.kartlar){
      const b=document.createElement('button');b.type='button';b.className='hk-kart';b.dataset.kart=k.id;b.setAttribute('aria-label',k.ad);
      b.append(gosterKart(k));if(calisma.yenen.has(k.id)){b.classList.add('hk-alindi');b.disabled=true;}
      kartlar.append(b);kartKur(b,k);
    }
    durum.textContent=t.soru;tarif(true);
  }
  let ornekHareket:Animation|undefined;
  function yoluGoster(kart:HTMLButtonElement){
    ornekHareket?.cancel();
    if(sakin)return;
    const ilk=kart.getBoundingClientRect(), son=obur.getBoundingClientRect();
    const src=kart.firstElementChild!.cloneNode(true) as HTMLElement;
    src.classList.add('hk-yol-ornek');src.setAttribute('aria-hidden','true');
    const x=ilk.left+ilk.width/2,y=ilk.top+ilk.height/2;
    src.style.left=x+'px';src.style.top=y+'px';kok.append(src);
    const hareket=src.animate([
      {transform:'translate(-50%,-50%) scale(.8)',opacity:0},
      {transform:'translate(-50%,-50%) scale(.8)',opacity:.9,offset:.2},
      {transform:'translate(-50%,-50%) translate('+(son.left+son.width*.5-x)+'px,'+(son.top+son.height*.46-y)+'px) scale(.35)',opacity:0}
    ],{duration:1150,easing:'ease-in-out'});
    ornekHareket=hareket;void hareket.finished.catch(()=>{}).finally(()=>src.remove());
  }
  function kutla(){
    if(sakin)return;
    const sus=document.createElement('div');sus.className='hk-konfeti';sus.setAttribute('aria-hidden','true');
    for(let i=0;i<9;i++){const p=document.createElement('i');p.style.setProperty('--aci',(-85+i*21)+'deg');p.style.background=['#f0b42f','#399c8d','#ed7365'][i%3];sus.append(p);}
    obur.after(sus); 
  }
  function ver(b:HTMLButtonElement,k:Lokma,bas?:Nokta){
    if(kilit||asama!=='oyun'||b.disabled||kapali)return;
    const t=mevcut(),yenmis=calisma.yenen;
    const beklenen=t.hedefler.find(h=>!yenmis.has(h))!;
    const dogru=t.siraIle?k.id===beklenen:t.hedefler.includes(k.id);
    kilit=true;bos.dur();if(dogru)bos.sifirla();sesSirasi++;cerenSustur();birak();const tok=++nesil;
    const r=b.getBoundingClientRect(), yuzAlan=obur.getBoundingClientRect(), orta={x:r.left+r.width*.5,y:r.top+r.height*.5};
    const agiz={x:yuzAlan.left+yuzAlan.width*.5,y:yuzAlan.top+yuzAlan.height*.46};
    const ilk=bas??orta, imge=gosterKart(k);imge.classList.add('hk-ucan');
    imge.style.left=ilk.x+'px';imge.style.top=ilk.y+'px';imge.style.width=imge.style.height=Math.min(r.width*.7,94)+'px';kok.append(imge);
    const kare=(p:Nokta,s:number)=>({transform:'translate(-50%,-50%) translate('+(p.x-ilk.x)+'px,'+(p.y-ilk.y)+'px) scale('+s+')'});
    b.classList.add('hk-tutuldu');yuz('ac');goz(ilk.x,ilk.y);
    if(!sakin)ucus=imge.animate(dogru?[kare(ilk,1),kare(agiz,.14)]:[kare(ilk,1),{...kare(agiz,.26),offset:.44},{...kare({x:(agiz.x+orta.x)/2,y:Math.min(agiz.y,orta.y)-32},.72),offset:.73},kare(orta,1)],{duration:dogru?350:830,fill:'both',easing:'ease-in-out'});
    else imge.hidden=true;
    zaman=window.setTimeout(()=>{
      if(!simdi(tok))return;
      yuz(dogru?'tok':'eksi');oyunSesi(dogru?'kutu':'geri');
      let geriBildirimBitti=false, hareketBitti=false, kartBitti=false;
      function sesBitti(){geriBildirimBitti=true;if(kartBitti)bosKur();else if(hareketBitti)kartiBitir();}
      if(dogru){
        yenmis.add(k.id);sakla();b.classList.add('hk-alindi');b.disabled=true;etiketle();kutla();
        durum.textContent=k.ad+'!';
        konus([k.ses],sesBitti);
      }else{
        // Yanlış kart: ceza yok, komik "boyoyoy", kart sallanır, Ceren düşünür (cila.ts → cilaVurus('geri')).
        oyunSesi('geri');
        yanlis++;gunlukYanlis(ders.id);durum.textContent=k.ad+'. '+t.soru;
        const ipucu = istek(t.sesler);
        konus([k.ses,...(yanlis===1?['obur-bir-daha']:[]),...ipucu],sesBitti,yonergeyiSay);
        if(yanlis>=1) [...kartlar.children].find(el=>(el as HTMLElement).dataset.kart===beklenen)?.classList.add('hk-ipucu');
      }
      function kartiBitir(){
        if(!simdi(tok)||kartBitti)return;
        kartBitti=true;beklemeDenetimi=undefined;
        clearTimeout(bekleyen);ucus?.cancel();imge.remove();kok.querySelector('.hk-konfeti')?.remove();b.classList.remove('hk-tutuldu');kilit=false;goz();
        if(dogru&&yenmis.size===t.hedefler.length){
          if(calisma.sira+1===tabaklar.length){asama='son';ciz();}
          else{calisma.sira++;yenmis.clear();ciz();}
        }else{
          yuz('bekle');
          const ipucu=kartlar.querySelector<HTMLButtonElement>('.hk-ipucu');
          if(!dogru&&ipucu)yoluGoster(ipucu);
          if(dogru){durum.textContent=t.soru; kartlar.querySelector<HTMLButtonElement>('.hk-kart:not(:disabled)')?.focus({preventScroll:true});}
          if(geriBildirimBitti)bosKur();
        }
      }
      bekleyen=window.setTimeout(()=>{
        hareketBitti=true;
        // Yanlıştan sonra kartlar Ceren'in sözünü beklemez: çocuk doğru karta hemen basabilir, söz o an kesilir (14 Aralık).
        if(geriBildirimBitti||!dogru)kartiBitir();
        else {
          beklemeDenetimi=()=>{
            clearTimeout(bekleyen);
            if(!document.hidden)bekleyen=window.setTimeout(kartiBitir,18000);
          };
          beklemeDenetimi();
        }
      },sakin?550:dogru?950:610);
    },sakin?30:350);
  }
  function kartKur(b:HTMLButtonElement,k:Lokma){
    let tikIptal=false;
    b.onclick=e=>{if(e.detail&&tikIptal)return;ver(b,k);};
    b.onpointerdown=e=>{
      if(kilit||surukleme||e.button!==0||!e.isPrimary)return;
      ornekHareket?.cancel();bos.dur();tikIptal=false;surukleme={b,id:e.pointerId,bas:{x:e.clientX,y:e.clientY},hareket:false};b.setPointerCapture(e.pointerId);yuz('ac');goz(e.clientX,e.clientY);
    };
    b.onpointermove=e=>{
      if(surukleme?.b!==b||surukleme.id!==e.pointerId)return;
      const {bas}=surukleme;
      if(!surukleme.hareket&&Math.hypot(e.clientX-bas.x,e.clientY-bas.y)<7)return;
      if(!surukleme.hareket){surukleme.hareket=true;tikIptal=true;hayalet=gosterKart(k);hayalet.classList.add('hk-tasinan');kok.append(hayalet);b.classList.add('hk-tutuldu');oyunSesi('kagit');}
      hayalet!.style.left=e.clientX+'px';hayalet!.style.top=e.clientY+'px';
    };
    b.onpointerup=e=>{
      if(surukleme?.id!==e.pointerId)return;
      const tasindi=surukleme.hareket;
      const r=obur.getBoundingClientRect(), pay=22;
      const hedef=e.clientX>=r.left-pay&&e.clientX<=r.right+pay&&e.clientY>=r.top-pay&&e.clientY<=r.bottom+pay;
      birak();if(tasindi&&hedef)ver(b,k,{x:e.clientX,y:e.clientY});
      else if(tasindi){durum.textContent='Kartı Obur’un ağzına bırak.';konus(['obur-birak'],bosKur);}
    };
    b.onlostpointercapture=b.onpointercancel=e=>{if(surukleme?.id===e.pointerId){tikIptal=true;birak();}};
  }
  kok.onpointermove=e=>{if(!kilit)goz(e.clientX,e.clientY);};
  kok.onpointerleave=()=>{if(!surukleme)goz();};
  function yonDegisti(){if(surukleme){const eski=surukleme;eski.b.dispatchEvent(new PointerEvent('pointercancel',{pointerId:eski.id}));}}
  function gorunurlukDegisti(){
    if(document.hidden){birak();ornekHareket?.cancel();}
    beklemeDenetimi?.();
  }
  document.addEventListener('visibilitychange',gorunurlukDegisti);
  window.addEventListener('resize',yonDegisti);
  obur.onclick=dinle.onclick=()=>tarif();
  devam.onclick=()=>{
    if(asama==='son'){temizle();dersKaydiniYaz(kayitAnahtari,null);sonraki({tur:'obur',kartlar:tabaklar.slice(-2).map(t=>t.hedefler[0])});}
  };
  ciz();
  return ()=>{kapali=true;bos.kapat();temizle();document.removeEventListener('visibilitychange',gorunurlukDegisti);window.removeEventListener('resize',yonDegisti);kok.remove();};
}
