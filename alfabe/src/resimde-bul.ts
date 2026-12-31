import { ikinciBulunan, type Bulduklarim } from './bulduklarim';
import { resimHareketiniKur } from './resimde-bul-hareket';
import scenes from './resimde-bul-sahneleri.json';
import { cerenKonus } from './konusma-dersi';
import { oyunSesi } from './oyun-sesi';
import { bosBekleyici } from './bos-bekle';
import { nokta } from './ipucu-eli';
import { IKON, ileriSimgesi } from './ikon';
import { inmisSahne, sahneyiYukle } from './resimde-bul-sahne';
import { ikinciSahne, sahneSvg } from './resimde-bul-ikinci';
import { turBitti, yeniIcerikSirasi } from './ikinci-tur';
import { bitisKutla, cerenGostersin } from './cila';
import { canliBulKur, canliVar } from './resimde-bul-canli';
import './resimde-bul.css';

import tamamResmi from '../../assets/ortak/rozet/tamamlandi.webp';

/** Dersin sahnesini önceden indirir (main.ts → dersAc). */
export function resimdeBulOnYukle(id: string) {
  void sahneyiYukle(id).catch(() => {});
}

type Bulma = Extract<Bulduklarim, { tur: number }>;
export type BulmaIzi = Bulma & { tamam: boolean };

/** Nesnenin içinde, üstteki başka bir nesnenin örtmediği, ortasına en yakın ekran noktası: oyuk ya da önde nesne (ör. Irmak/Kano) varken el doğru yere iner. */
function icNokta(hit: SVGPolygonElement, uc?: string): { x: number; y: number; width: number; height: number } {
  const r = hit.getBoundingClientRect(), m = hit.getScreenCTM()?.inverse();
  const orta = { x: r.left + r.width / 2, y: r.top + r.height / 2, width: r.width, height: r.height };
  const icinde = (x: number, y: number) => !!m && hit.isPointInFill(new DOMPoint(x, y).matrixTransform(m));
  const acik = (x: number, y: number) => {
    const ust = document.elementFromPoint(x, y);
    return !ust || ust === hit || !ust.classList.contains('rb-hit');
  };
  const uygun = (x: number, y: number) => icinde(x, y) && acik(x, y);
  // Veride `uc` ("x,y" yüzde) varsa el oraya iner: ırmağın ortasına yakın nokta kanonun ucuna denk geliyordu.
  if (uc && hit.getScreenCTM()) {
    const [ux, uy] = uc.split(',').map(Number), p = new DOMPoint(ux, uy).matrixTransform(hit.getScreenCTM()!);
    if (uygun(p.x, p.y)) return { ...orta, x: p.x, y: p.y };
  }
  if (!m || uygun(orta.x, orta.y)) return orta;
  let en = orta, enUzak = Infinity;
  for (let i = 1; i < 16; i++) for (let j = 1; j < 16; j++) {
    const x = r.left + r.width * i / 16, y = r.top + r.height * j / 16, uzak = Math.hypot(x - orta.x, y - orta.y);
    if (uzak < enUzak && uygun(x, y) && uygun(x - 8, y) && uygun(x + 8, y)) { en = { ...orta, x, y }; enUzak = uzak; }
  }
  return en;
}

/** `ileriYazi`: ileri düğmesinin yazısı (dersin akışındaki sonraki adım, main.ts → dersGoster). */
export function resimdeBulKur(root: HTMLElement, lesson: {id:string; upper:string}, next:(bulunan: Bulma)=>void,
  ileriYazi='Haritaya dön', devam?: {iz?: BulmaIzi; kaydet: (iz: BulmaIzi) => void}) {
  // Harf ikinci kez oynanınca (ve Astra'nın ikinci sahnesi hazırsa) yeni sahne: ikinci-tur.ts, resimde-bul-ikinci.ts.
  const ikinciTur = devam?.iz ? devam.iz.tur === 2 : yeniIcerikSirasi('bul', lesson.id);
  // Hareketli sahnesi olan harfte ilk içerik odur; eski sahnede yarım kalmış arama yeni sahnede baştan başlar.
  if (!ikinciTur && canliVar(lesson.id)) return canliBulKur(root, lesson, next, ileriYazi, devam);
  const ikinci = ikinciTur ? ikinciSahne(lesson.id) : undefined;
  const items: {name:string;points:string;ustte?:boolean;aranan?:boolean;yan?:boolean;uc?:string;ses?:string}[] = ikinci?.items ?? scenes[Number(lesson.id)-1];
  const nesneSesi = (i:number) => items[i].ses ?? (ikinci ? 'bul2-' : 'bul-yeni-')+lesson.id+'-'+i;
  // Aranan ikisi 0 ve 1; sahnede aynı harfle başlayan başka nesne de varsa (`aranan`) o da doğrudur, çocuk hangi ikisini bulursa.
  const dogru = (i:number) => items[i].aranan ?? i < 2;
  // `yan` (26 Aralık 2026): aynı harfle de adlandırılabilen nesne (pencere: cam, tef: def, çiçek: nergis). Çocuk dokunursa doğru
  // sayılır ve bu adıyla söylenir; ipucu eli yalnız asıl iki nesneyi gösterir. Alanı en altta kalır, önündeki nesne kazanır.
  // Sahnede harfin çocuğun bildiği tek bir nesnesi varsa (23 Aralık 2026: def, ney, ıhlamur, ukulele gibi sözler çıkarıldı)
  // ikinci nesne veride `aranan: false`tır: tek şey aranır, tek yıldız vardır.
  const adet = Math.min(2, items.filter((_, i) => dogru(i)).length);
  let sayildi = false;
  const found = new Set<number>();
  const secim = (): Bulma => {
    const [ilk = 0, son] = found;
    return { tur: ikinci ? 2 : 1, ilk, ...(ilk > 1 || (son ?? 0) > 1 ? { son } : {}) };
  };
  let alive = true;
  const bittiYazisi = adet === 2 ? 'İkisini de buldun!' : 'Buldun!';
  const prompt = lesson.upper === 'Ğ' ? 'Adında Ğ olan iki şeyi bul.' : lesson.upper+(adet === 2 ? ' ile başlayan iki şeyi bul.' : ' ile başlayan şeyi bul.');
  // Dokunma alanlarının çizim sırası (sonra çizilen üstte kalır, 19 Kasım): aranan iki nesne (0, 1) yanlış nesnelerin üstünde.
  // Önceden yanlışlar sonra çizildiği için çiçeğin önündeki arıya, ağacın önündeki bisiklete ya da söğüdün önündeki ördeğe
  // dokunan çocuk yanlış adı duyabiliyordu. Resimde gerçekten aranan nesnenin önünde duran yanlış nesne veride `ustte`
  // ile işaretlidir (ırmaktaki kano, piyanonun önündeki tabure, çadırın önündeki fener) ve en üste çizilir.
  const katman = (i:number) => (items[i] as {ustte?:boolean}).ustte ? 2 : items[i].yan ? -1 : dogru(i) ? 1 : 0;
  const cizimSirasi = items.map((_,i) => i).sort((a,b) => katman(a) - katman(b) || a - b);
  const hotspots = cizimSirasi.map(i => '<polygon class="rb-hit" data-item="'+i+'" role="button" tabindex="0" aria-label="'+items[i].name+'" points="'+items[i].points+'"/>').join('');
  root.innerHTML = '<section class="rb"><div class="rb-bar"><button class="rb-listen" aria-label="Soruyu dinle">'+IKON.hoparlor+'</button><strong aria-live="polite">'+prompt+'</strong><span class="rb-stars" aria-label="'+(adet === 2 ? 'İki nesne' : 'Bir nesne')+' aranıyor">'+('<i>'+IKON.yildiz+'</i>').repeat(adet)+'</span><button class="rb-next" hidden aria-label="'+ileriYazi+'">'+ileriSimgesi(ileriYazi)+'</button></div><div class="rb-space"><div class="rb-art"><svg class="rb-picture" viewBox="0 0 960 540" aria-hidden="true" preserveAspectRatio="none"></svg><svg class="rb-map" viewBox="0 0 100 100" preserveAspectRatio="none" aria-label="Resimde nesneleri bul">'+hotspots+'</svg></div></div></section>';
  const art = root.querySelector<HTMLElement>('.rb-art')!;
  const stage=art.querySelector<SVGSVGElement>('.rb-picture')!;
  // Sahne önceden indiyse (main.ts → dersAc) aynı karede çizilir; inmediyse indirilip çizilir (bir kez yeniden denenir).
  // Dokunma alanları JSON'dan gelir ve hemen çalışır; resim gelmeden dokunulursa ışık sessizce atlanır.
  let play:ReturnType<typeof resimHareketiniKur>|undefined;
  const ciz=(svg:string)=>{if(alive&&!play)play=resimHareketiniKur(stage,svg,Number(lesson.id)-1);};
  const inmis=ikinci?sahneSvg(ikinci):inmisSahne(lesson.id);
  if(ikinci)root.querySelector('.rb')?.setAttribute('data-set','2');
  if(inmis!==undefined)ciz(inmis);
  else void sahneyiYukle(lesson.id).catch(()=>sahneyiYukle(lesson.id)).then(ciz,()=>{});
  const message = root.querySelector('strong')!;
  const stars = Array.from(root.querySelectorAll<HTMLElement>('.rb-stars i'));
  const button = root.querySelector<HTMLButtonElement>('.rb-next')!;
  const listen = root.querySelector<HTMLButtonElement>('.rb-listen')!;
  // nesne sırasıyla (0, 1 aranan): çizim sırası değişse de dizin nesnenin kendisini gösterir
  const hits = items.map((_,i) => art.querySelector<SVGPolygonElement>('polygon[data-item="'+i+'"]')!);
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Çocuk bir süre hiçbir şey bulmazsa Ceren soruyu yineler; aranan nesnelerden biri 5 sn'de parlar.
  // İkisi de bulunduysa "devam" düğmesi hafifçe sallanır.
  const idle = bosBekleyici(() => {
    if(!alive) return;
    if(found.size===adet){
      if(!quiet){button.classList.remove('rb-durt');void button.offsetWidth;button.classList.add('rb-durt');}
      idle.kur();return;
    }
    speakPrompt();
  },undefined,()=>{
    if(!alive)return;
    if(found.size===adet){
      // İkisi de bulundu: sıradaki iş olan kart düğmesi kıpırdar.
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)button.animate([{scale:'1'},{scale:'1.18',offset:.3},{scale:'1',offset:.55},{scale:'1.1',offset:.75},{scale:'1'}],{duration:1000,easing:'ease-in-out'});
      return button;
    }
      // 5 sn sessizlik: aranan nesnelerden birinin üstünde bir halka birkaç kez yanıp söner.
      const hedef=hits.find((_,i)=>dogru(i)&&!items[i].yan&&!found.has(i));
      if(hedef){
        art.querySelector('.rb-isik')?.remove();
        cerenGostersin(); // ipucu anı: Ceren gösterir (bütün adımlarla aynı)
        const a=art.getBoundingClientRect(),h=icNokta(hedef,items[hits.indexOf(hedef)].uc),isik=document.createElement('span');
        isik.className='rb-isik';isik.setAttribute('aria-hidden','true');
        const cap=Math.max(64,Math.min(h.width,h.height)*1.1);
        isik.style.cssText='left:'+(h.x-a.left)+'px;top:'+(h.y-a.top)+'px;width:'+cap+'px;height:'+cap+'px';
        art.append(isik);isik.addEventListener('animationend',()=>isik.remove(),{once:true});
        return {nereden:nokta(h.x,h.y)};
      }
  });
  function speakPrompt(){
    message.textContent = prompt;
    idle.dur();
    cerenKonus((adet === 2 ? 'bul-' : 'bul-tek-')+lesson.id,()=>{if(alive)idle.kur();});
  }
  // Çocuğun ilk bulduğunu ve ikinci yıldızdan sonra bekleyen ileri okunu koru.
  // Burada puan, uçuş veya tur sayacı ikinci kez çalışmaz.
  const iz = devam?.iz;
  // Kayıttaki nesne artık aranmıyorsa (sahnenin adları değişti) arama baştan başlar.
  if (iz && iz.tur === (ikinci ? 2 : 1) && dogru(iz.ilk) && (!iz.tamam || adet === 1 || dogru(ikinciBulunan(iz)))) {
    found.add(iz.ilk);
    if (iz.tamam && adet === 2) found.add(ikinciBulunan(iz));
    for (const [sira, i] of [...found].entries()) {
      stars[sira].classList.add('rb-filled');
      hits[i].setAttribute('aria-label', items[i].name + ', bulundu');
    }
    root.querySelector('.rb-stars')!.setAttribute('aria-label', found.size + ' / '+adet+' bulundu');
  }
  if (found.size === adet) {
    message.textContent=bittiYazisi; button.hidden=false; listen.hidden=true; idle.kur();
  } else speakPrompt();
  listen.onclick = speakPrompt;
  button.onclick = () => {
    if (alive && found.size === adet) next(secim());
  };
  function collect(index:number, hit:SVGPolygonElement){
    const slot = stars[index];
    slot.classList.add('rb-filled');
    if(quiet) return;
    const a = hit.getBoundingClientRect(), b = slot.getBoundingClientRect();
    const token = document.createElement('span');
    token.className = 'rb-token'; token.innerHTML = IKON.yildiz;
    root.append(token);
    const x=a.left+a.width/2-16, y=a.top+a.height/2-16;
    const dx=b.left+b.width/2-16-x, dy=b.top+b.height/2-16-y;
    token.style.left=x+'px';token.style.top=y+'px';
    const flight=token.animate([
      {transform:'scale(.5)',opacity:0},
      {transform:'translate(0,-9px) scale(1.2)',opacity:1,offset:.22},
      {transform:'translate('+dx+'px,'+dy+'px) scale(.68)',opacity:1}
    ],{duration:690,easing:'cubic-bezier(.22,.7,.25,1)'});
    flight.onfinish=()=>token.remove();
  }
  hits.forEach((hit,index)=>{
    function choose(){
      if(!alive || found.size===adet) return;
      idle.dur();
      const target=dogru(index);
      const word=items[index].name;
      play?.(target,hit.getBoundingClientRect(),stage.getBoundingClientRect());
      if(target && found.has(index)){
        message.innerHTML='<img class="rb-tamam" src="'+tamamResmi+'" alt="bulundu" draggable="false">';
        message.prepend(word+' ');
        cerenKonus(nesneSesi(index),()=>{if(alive)idle.kur();});
        return;
      }
      oyunSesi(target?'birles':'geri');
      message.textContent=word+' · '+(lesson.upper==='Ğ' && target?'Ğ':word[0]);
      if(target){
        idle.sifirla();art.querySelector('.rb-isik')?.remove();
        collect(found.size,hit);found.add(index);
        hit.setAttribute('aria-label',word+', bulundu');
        root.querySelector('.rb-stars')!.setAttribute('aria-label',found.size+' / '+adet+' bulundu');
      }
      const complete=found.size===adet;
      if(complete&&!sayildi){sayildi=true;turBitti('bul',lesson.id);requestAnimationFrame(()=>{if(alive)bitisKutla(art);});}
      if (target) devam?.kaydet({ ...secim(), tamam: complete });
      if(complete){button.hidden=false;listen.hidden=true;}
      cerenKonus(nesneSesi(index),()=>{
        if(alive && complete){message.textContent=bittiYazisi;cerenKonus(adet === 2 ? 'bul-yeni-ikisi' : 'bul-tek-bitti',()=>{if(alive)idle.kur();});}
        else if(alive)idle.kur();
      });
    }
    hit.onclick=choose;
    hit.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose();}};
  });
  const harita=art.querySelector<SVGSVGElement>('.rb-map')!;
  // Parmak nesnenin kıl payı dışına ya da iki parçasının arasına değdiyse nesne yine bulunur (14 Aralık: notanın iki çubuğunun
  // arasına basan çocuk karşılık alamıyordu). Önce en yakın halkaya bakılır.
  harita.addEventListener('click',e=>{
    if(!alive||(e.target as Element).closest('.rb-hit'))return;
    for(let uzak=10;uzak<=40;uzak+=10)for(let k=0;k<12;k++){
      const yan=document.elementFromPoint(e.clientX+Math.cos(k*Math.PI/6)*uzak,e.clientY+Math.sin(k*Math.PI/6)*uzak)?.closest<SVGPolygonElement>('.rb-hit');
      if(yan&&harita.contains(yan)){yan.dispatchEvent(new MouseEvent('click',{bubbles:true}));return;}
    }
  });
  // Resimde boş bir yere dokunuş da karşılıksız kalmaz: parmağın altında küçük bir halka açılır.
  harita.addEventListener('pointerdown',e=>{
    if(!alive||(e.target as Element).closest('.rb-hit'))return;
    if(found.size<adet)idle.kur();
    if(quiet)return;
    const r=art.getBoundingClientRect(),halka=document.createElement('span');
    halka.className='rb-halka';halka.setAttribute('aria-hidden','true');
    halka.style.left=(e.clientX-r.left)+'px';halka.style.top=(e.clientY-r.top)+'px';
    art.append(halka);halka.addEventListener('animationend',()=>halka.remove(),{once:true});
  });
  return ()=>{alive=false;idle.kapat();root.querySelectorAll('.rb-token').forEach(el=>el.remove());};
}
