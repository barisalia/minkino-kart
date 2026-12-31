import { durum } from '../../../src/engine/ilerleme';
import { cevir } from '../../../src/dil/tercih';
// Ceren'in Deney Masası · Bardaklarla müzik. El hareketi: SU DOLDUR VE VUR.
// Masada dört boş bardak; her bardağın üstünde Ceren'in çizgisi (dolum hedefi, her gelişte başka dizilim: muzikPlani).
// Çocuk sürahiyi bir bardağın üstünde TUTAR: sürahi eğilir, su yükselir; çizgiye gelince durur. Sonra çubukla bardaklara
// VURUR: su çoksa ses kalın, azsa ince (eski kural BARDAK_TONU; ses Web Audio ile üretilir, müzik kaydı yok).
// 4+ tahmin (en kalın hangisi) ve az sudan çok suya sıralı çalma; 5+ kulak oyunu (Ceren çalar, çocuk bardağı bulur).
// Komik yanlış: sürahi çizgiden fazla tutulursa su taşar, Kino'nun burnuna sıçrar; fazla su süzülür, çizgide kalır.
// Gizli sürpriz (4+): sıralı çalınca pencereye bir kuş konar, aynı dört notayı öter; dokununca bir kez daha öter.
import { muzikPlani, type Seviye, type YasKumesi } from '../deney-mantik';
import { orta, type Kutu } from './kurallar';
import { parca, yer, cizim, coz, resimGoster } from './cizimler';
import { AZ_HAREKET, bekle, bitis, bosta, isaretle, kaydir, konum, poz, salla, zipla, type Sahne } from './sahne';
import { efekt, onYukle, soyle } from './ses';
import { bardakCal } from './bardak-sesi';
import { CAM_RENGI, KUS_KARE_MS, ezgiyiOku, ezgiyiYaz, notaSayisi, vurusArasi } from './ezgi';
export { bardakCal };

import { dokerekDoldur } from './dok';
import damla from '../../../assets/deney/maceralar/damla.webp';
import nota from '../../../assets/alfabe/kelime/nota.webp';
import './muzik.css';

const ucus = import.meta.glob<string>('../../../assets/macera-ates/kus-*.webp',{eager:true,query:'?url',import:'default'});
const K = (x: number, y: number, w: number, h: number): Kutu => ({ x, y, w, h });
export const MZ_BARDAK = (i: number): Kutu => K(540 + i * 165, 690, 120, 200);
// Bardaklar, sürahi ve çubuk masanın zemin çizgisinde (y ≈ 895); sürahi Kino'nun patilerinin önünden çekildi.
export const MZ_SURAHI = K(1290, 684, 216, 210), MZ_CUBUK = K(209, 816, 250, 45), MZ_KUS = K(715, 177, 242, 242);
/** Bir seviyenin dolması (ms); hedefin bir seviye üstünü geçince taşar. */
export const SEVIYE_MS = 450;
export const suYuksekligi = (seviye: number) => 30 + seviye * 34;

export async function muzik(s: Sahne, kume: YasKumesi, gelis: number, masaya: () => void) {
  const plan = muzikPlani(kume, gelis);
  const { kok } = s;
  for (const u of [damla, nota, ...Object.values(ucus)]) void coz(u);
  onYukle(['mz-giris', 'mz-tahmin', 'mz-kalin', 'mz-sirala', 'mz-ipucu', 'mz-indi', 'mz-kulak', 'mz-dinle', 'cm-mz-doldur', 'cm-mz-tasti', 'cm-mz-kus', 'cm-mz-vur']);
  kok.dataset.deney = 'muzik';
  const seviye: number[] = [0, 0, 0, 0];
  const bardaklar = plan.dizilis.map((hedef, i) => {
    const e = yer(parca('mz-bardak', 'cm-mz-bardak', 'Bardak ' + (i + 1), true), MZ_BARDAK(i));
    e.dataset.i = String(i); e.dataset.hedef = String(hedef);
    const su = document.createElement('i'); su.className = 'cm-mz-su'; e.append(su);
    const cizgi = document.createElement('i'); cizgi.className = 'cm-mz-cizgi'; cizgi.style.bottom = (4 + suYuksekligi(hedef) / 2) + '%'; e.append(cizgi);
    e.dataset.kendi='evet';
    e.style.setProperty('--ton', CAM_RENGI[hedef-1]);
    kok.append(e);
    return e;
  });
  const surahi = yer(parca('mz-surahi','cm-mz-surahi','Sürahi',true),MZ_SURAHI);
  const cubuk = yer(parca('mz-cubuk','cm-mz-cubuk cm-mz-yerde'),MZ_CUBUK);
  const akis = document.createElement('div');
  akis.className='cm-mz-akis'; akis.hidden=true;
  const egik = new Image(); egik.src=cizim('mz-surahi-egik')!;
  kok.append(surahi,cubuk,akis);
  let dur: (()=>void)|undefined;
  const kapat=s.kapat;
  s.kapat=()=>{dur?.();kapat();};
  kok.dataset.adim='giris';
  await soyle('cm-acilis-mz');

  function sicra(i:number) {
    efekt('tasma'); poz(s.kino,'kino-gozluk','saskin',1700); salla(s.kino);
    void soyle('cm-mz-tasti');
    if(AZ_HAREKET)return;
    for(let n=0;n<3;n++){
      const su=new Image(); su.src=damla; su.className='cm-mz-damla';su.alt='';
      const ilk={x:orta(MZ_BARDAK(i)).x,y:697};
      const son={x:1338+n*12,y:426+n*9};
      konum(su,ilk,{w:33,h:40});kok.append(su);
      void kaydir(su,ilk,son,470+n*65,145+n*30).then(()=>su.remove());
    }
  }
  // Ağzı bardağın eksenine, akışın alt ucunu yükselen su yüzeyine kilitle.
  let tasti=false;
  for(let i=0;i<4&&s.canli();i++){
    kok.dataset.adim='doldur';kok.dataset.bardak=String(i);
    if(!i)void soyle('cm-mz-doldur');
    const b=MZ_BARDAK(i), cam=bardaklar[i], hedef=plan.dizilis[i], merkez=orta(b).x;
    const su=cam.querySelector<HTMLElement>('.cm-mz-su')!;
    let egildi=false, dolu=false, sesAni=-1000;
    cam.dataset.sirada='evet';
    isaretle(surahi,true);
    dur=bosta(kok,()=>{if(!egildi&&s.canli()){isaretle(surahi,true);void soyle('cm-mz-doldur');}});
    const duz=()=>{
      if(egildi) resimGoster(surahi.querySelector('img')!,cizim('mz-surahi')!);
      egildi=false;akis.hidden=true;
      surahi.classList.remove('cm-mz-tut');
    };
    const doldur=(n:number)=>{
      seviye[i]=Math.min(hedef,n);
      const yuk=n<=1?64*n:suYuksekligi(n);
      const h=Math.min(174,yuk);
      su.style.height=h/2+'%';
      su.hidden=n===0;
      yer(akis,K(merkez-7,573,14,890-573-h));
      cam.dataset.seviye=String(Math.round(seviye[i]));
    };
    doldur(0);
    await dokerekDoldur(s,surahi,{
      dokununca:()=>({p:{x:merkez,y:b.y-100},sure:hedef*SEVIYE_MS+60}),
      tut:()=>{isaretle(surahi,false);efekt('tik',.4);},
      gez:p=>{
        const ust=p.x>b.x-48 && p.x<b.x+b.w+155 && p.y<b.y+92 && p.y>b.y-320;
        if(!ust){
          duz();
          konum(surahi,{x:Math.min(1470,Math.max(195,p.x)),y:Math.min(789,Math.max(255,p.y))},MZ_SURAHI);
          return false;
        }
        if(!egildi){
          egildi=true;surahi.classList.add('cm-mz-tut');
          resimGoster(surahi.querySelector('img')!,egik.src);
          konum(surahi,{x:merkez+106,y:556},MZ_SURAHI);
          akis.hidden=false;
        }
        return true;
      },
      akit:ms=>{
        const n=ms/SEVIYE_MS;
        if(ms-sesAni>690&&n<hedef){sesAni=ms;efekt('musluk',.32);}
        if(n>=hedef&&!dolu){dolu=true;cam.dataset.dolu='evet';efekt('ting',.5);}
        if(n>hedef+.9&&!tasti){tasti=true;sicra(i);}
        if(dolu)akis.hidden=true;
        doldur(Math.min(hedef,n));
      },
      birak:(ms,iptal)=>{
        duz();yer(surahi,MZ_SURAHI);
        if(!iptal && ms>=(hedef-.2)*SEVIYE_MS){
          doldur(hedef);cam.dataset.dolu='evet';return true;
        }
        isaretle(surahi,true);return false;
      }
    });
    dur(); delete cam.dataset.sirada;
    zipla(cam);
  }
  if(!s.canli())return;
  surahi.style.pointerEvents='none';
  function vurusuGoster(x:number,y:number){
    // Çubuk bardağa ışınlanmaz: bulunduğu yerden hızla iner, sonra vurup seker.
    const orta0=()=>{const r=cubuk.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};};
    const once=orta0(),aci=getComputedStyle(cubuk).rotate,eskiAci=aci==='none'?'0deg':aci;
    cubuk.getAnimations().forEach(a=>a.cancel());
    cubuk.classList.remove('cm-mz-yerde');
    // Başlangıçta kırmızı uç bardağın ağzına değiyor. Bir sonraki vuruşa
    // kadar geri sekip masada dinlenir. İki hareket de uç etrafında döner.
    const w=MZ_CUBUK.w,h=MZ_CUBUK.h,sol=x-w*.09,ust=y-h+5;
    yer(cubuk,K(sol,ust,w,h));
    const yerine=(MZ_CUBUK.x-sol)/w*100+'% '+(MZ_CUBUK.y-ust)/h*100+'%';
    cubuk.style.rotate=eskiAci;
    const yeni=orta0();cubuk.style.rotate='';
    const durus={rotate:'0deg',translate:yerine};
    const a=cubuk.animate(AZ_HAREKET?[{rotate:'-22deg'},{rotate:'-22deg'}]:[
      {rotate:eskiAci,translate:(once.x-yeni.x)+'px '+(once.y-yeni.y)+'px',easing:'cubic-bezier(.4,0,.8,.6)'},
      {rotate:'-21deg',translate:'0 0',offset:.13},
      {rotate:'-21deg',translate:'0 0',offset:.17},
      {rotate:'-33deg',translate:'0 -103%',offset:.31},
      {rotate:'-29deg',translate:'0 -68%',offset:.56},
      {rotate:'-16deg',translate:((MZ_CUBUK.x-sol)/w*55)+'% -119%',offset:.77},
      durus
    ],{duration:AZ_HAREKET?175:800,easing:'ease-in-out',fill:'forwards'});
    a.onfinish=()=>{
      if(!s.canli()||!cubuk.getAnimations().includes(a))return;
      a.cancel();yer(cubuk,MZ_CUBUK);cubuk.classList.add('cm-mz-yerde');
    };
  }
  // Duvarın önüne çıkan nota yüksekliği ve sesi aynı veriden çıkar.
  function notaGoster(x:number,y:number,v:Seviye) {
    const n=new Image();n.src=nota;n.alt='';n.className='cm-mz-nota';
    konum(n,{x,y},{w:60,h:72});kok.append(n);
    if(AZ_HAREKET){n.style.translate='0 -'+(213-v*42)+'%';window.setTimeout(()=>n.remove(),690);return;}
    n.animate([{translate:'0 0',opacity:0},{opacity:1,offset:.16},{translate:'22% -'+(260-v*44)+'%',opacity:0}],{duration:790,easing:'ease-out'}).finished.then(()=>n.remove(),()=>n.remove());
  }
  // Her su yüksekliğine bir nota yüksekliği karşılık gelir. Ses kapalıyken
  // aynı perde işareti kuşta, bardaklarda ve duyulan sesi bulma turunda görünür.
  const sessiz=!durum.i.ayarlar.efekt||!durum.i.ayarlar.konusma;
  function notaYeri(v:Seviye,x:number,y:number){
    const iz=yer(document.createElement('div'),K(x-58,y-75,116,150));
    iz.className='cm-mz-perde';iz.dataset.perde=String(v);
    iz.setAttribute('aria-hidden','true');
    for(let i=1;i<=4;i++){
      const c=document.createElement('i');
      c.style.top=(20+(i-1)*20)+'%';iz.append(c);
    }
    const n=new Image();n.alt='';n.src=nota;
    n.style.top=(v*20)+'%';iz.append(n);kok.append(iz);
    return iz;
  }
  const izler=new Map<number,HTMLElement>();
  function goster(i:number){
    let e=izler.get(i);
    if(!e){
      e=notaYeri(plan.dizilis[i],orta(MZ_BARDAK(i)).x,522);izler.set(i,e);
    }
    zipla(e);
  }
  function izSil(){izler.forEach(e=>e.remove());izler.clear();}
  function vur(i:number) {
    if(!s.canli())return;
    const v=plan.dizilis[i],b=MZ_BARDAK(i),x=orta(b).x;
    cubuk.hidden=false;
    bardakCal(v,false,s.sinyal);
    if(sessiz&&['vur','sirala','tahmin','sonuc'].includes(kok.dataset.adim||''))goster(i);
    else notaGoster(x-24,b.y-36,v);
    const cam=bardaklar[i];
    cam.classList.remove('cm-calar');void cam.offsetWidth;cam.classList.add('cm-calar');
    vurusuGoster(x,b.y);
  }
  const dokun=()=>new Promise<number>(coz=>bardaklar.forEach((b,i)=>{
    b.onclick=()=>{bardaklar.forEach(x=>x.onclick=null);vur(i);coz(i);};
  }));
  for(const b of bardaklar)b.onclick=null;
  await soyle('cm-mz-vur');
  if(!s.canli())return;
  kok.dataset.adim='vur';
  const calinan=new Set<number>();
  while(calinan.size<4&&s.canli()){
    dur=bosta(kok,()=>bardaklar.forEach((b,i)=>isaretle(b,!calinan.has(i))));
    const sec=await dokun();
    dur();calinan.add(sec);isaretle(bardaklar[sec],false);
    bardaklar[sec].dataset.vuruldu='evet';
  }
  for(const b of bardaklar)delete b.dataset.vuruldu;
  const kus=yer(parca('mz-kus','cm-mz-kus',cevir('Şarkı söyleyen kuş','Singing bird'),true),MZ_KUS);
  const kuRes=kus.querySelector('img')!;
  const kusPoz=Array.from({length:8},(_,i)=>cizim(i?'mz-kus-'+i:'mz-kus')!);
  const kareler=[0,1,2,3,4,5,6,7];
  let otus=0;
  async function ot(v:Seviye) {
    if(!s.canli()||!kus.isConnected)return;
    const token=++otus;
    bardakCal(v,true,s.sinyal);
    notaGoster(974,217,v);
    if(AZ_HAREKET)return;
    for(const n of kareler) {
      if(token!==otus||!s.canli())return;
      resimGoster(kuRes,kusPoz[n]);
      await bekle(KUS_KARE_MS[n]);
    }
  }
  async function uc() {
    kok.append(kus);
    if(!AZ_HAREKET)kus.animate([{scale:.25,opacity:0},{scale:1,opacity:1}],{duration:920,easing:"ease-out"});
    if(AZ_HAREKET)return;
    const bas={x:658,y:240};
    const varis=kaydir(kus,bas,orta(MZ_KUS),930,52);
    for(let i=0;i<12&&s.canli();i++){
      resimGoster(kuRes,ucus['../../../assets/macera-ates/kus-'+i%6+'.webp']);
      await bekle([93,63,58,87,74,80][i%6]);
    }
    await varis;kuRes.src=kusPoz[0];
  }
  if(plan.tahmin && s.canli()){
    await soyle('mz-tahmin');
    if(!s.canli())return;
    const kalinNota=sessiz?notaYeri(4,836,266):null;
    kalinNota?.classList.add('cm-mz-hedef');
    kok.dataset.adim='tahmin';
    const sec=await dokun(),kalin=plan.dizilis.indexOf(4);
    await bekle(510);
    if(!s.canli())return;
    if(sec!==kalin)vur(kalin);
    isaretle(bardaklar[kalin],true);
    await soyle('mz-kalin');isaretle(bardaklar[kalin],false);kalinNota?.remove();
  }
  let oynuyor=false;
  // Örnek ezgi, yeni bir soru veya çocuğun bestesiyle aynı anda çalmasın.
  let ornek=0;
  function ornegiBitir(){
    if(!oynuyor)return;
    ornek++;otus++;oynuyor=false;
    kuRes.src=kusPoz[0];
  }
  async function soyleKus() {
    if(oynuyor)return;
    const sira=++ornek;
    oynuyor=true;
    for(const v of [1,2,3,4] as const){
      if(!s.canli()||sira!==ornek)break;
      const b=bardaklar[plan.dizilis.indexOf(v)];
      zipla(b);await ot(v);await bekle(117);
    }
    if(sira===ornek)oynuyor=false;
  }
  if(plan.sirala&&s.canli()){
    await soyle('mz-sirala');if(!s.canli())return;
    kok.dataset.adim='sirala';
    const siraNotasi=sessiz?([1,2,3,4] as const).map((v,i)=>notaYeri(v,623+142*i,263)):[];
    for(let k=1;k<=4&&s.canli();){
      const beklenen=plan.dizilis.indexOf(k as Seviye);
      siraNotasi.forEach((n,i)=>n.classList.toggle('cm-mz-hedef',i===k-1));
      dur=bosta(kok,()=>isaretle(bardaklar[beklenen],true));
      const i=await dokun();dur();
      if(i===beklenen){
        isaretle(bardaklar[i],false);bardaklar[i].dataset.vuruldu='evet';
        kok.dataset.sira=String(k++);
      }else{
        salla(bardaklar[i]);isaretle(bardaklar[beklenen],true);
        if(k===1)void soyle('mz-ipucu');
      }
    }
    if(!s.canli())return;
    siraNotasi.forEach(e=>e.remove());izSil();
    await soyle('mz-indi');if(!s.canli())return;
    for(const b of bardaklar)delete b.dataset.vuruldu;
    kok.dataset.adim='kus';
    await uc();
    if(!s.canli())return;
    await soyleKus();
    if(!s.canli())return;
    kus.onclick=()=>{void soyleKus();};
    await soyle('cm-mz-kus');
    kus.onclick=null;
    ornegiBitir();
    if(!s.canli())return;
    poz(s.kino,'kino-gozluk','sevinc',1600);
  }
  for(const [n,hedef] of plan.kulak.entries()){
    if(!s.canli())return;
    kok.dataset.adim='dinle';await soyle('mz-kulak');if(!s.canli())return;
    const i=plan.dizilis.indexOf(hedef);
    for(let deneme=0;deneme<3;deneme++){
      kok.dataset.soru=String(n);kok.dataset.adim='kulak';
      const soruNotasi=sessiz||deneme>0?notaYeri(hedef,836,512):null;
      soruNotasi?.classList.add('cm-mz-hedef');
      kus.onclick=()=>{void ot(hedef);if(soruNotasi)zipla(soruNotasi);};
      void ot(hedef);
      dur=bosta(kok,()=>{if(s.canli())void ot(hedef);});
      const sec=await dokun();dur();
      if(!s.canli())return;
      kok.dataset.adim='dinle';kus.onclick=null;
      if(soruNotasi){
        soruNotasi.remove();
        if(sec!==i){salla(bardaklar[sec]);await bekle(680);}
        izSil();
      }
      if(sec===i){await soyle('mz-kulak-evet');break;}
      if(deneme===2){await bekle(530);vur(i);break;}
      await soyle('mz-kulak-tekrar');if(!s.canli())return;
    }
  }
  if(!s.canli())return;
  kok.dataset.adim='sonuc';await soyle('mz-dinle');
  for(const v of [1,2,3,4] as const){
    if(!s.canli())return;
    vur(plan.dizilis.indexOf(v));await bekle(420);
  }
  if(!s.canli())return;
  await soyle('mz-sonuc');
  if(plan.neden&&s.canli())await soyle('mz-neden');
  if(!s.canli())return;
  kus.hidden=true; cubuk.hidden=true;izSil();
  const nedenNotasi=sessiz?notaYeri(4,836,217):null;
  nedenNotasi?.classList.add('cm-mz-hedef');
  await bitis(s,'mz-cikartma',masaya);
  nedenNotasi?.remove();
  kus.hidden=false; cubuk.hidden=false;
  if(!s.canli())return;

  // Çocuk kendi motifini çalar, pencereye konan kuş aynı sesleri ve
  // aralıkları hatırlayıp geri söyler. Mikrofon veya dosya kaydı kullanılmaz.
  if(!kus.isConnected)await uc();
  if(!s.canli())return;
  yer(cubuk,MZ_CUBUK);cubuk.classList.add('cm-mz-yerde');
  const motif:{i:number;an:number}[]=[];
  function yaz(){
    ezgiyiYaz(kume,motif.map(m=>[plan.dizilis[m.i],Math.round(m.an-motif[0].an)]));
  }
  let yanit=0;
  const sinir=notaSayisi(kume);
  const notalar=Array.from({length:sinir},(_,n)=>{
    const yuva=yer(document.createElement('i'),K(834+(n-(sinir-1)/2)*61-22,514,44,44));
    yuva.className='cm-mz-yuva';kok.append(yuva);return yuva;
  });
  function doldur(n:number,i:number){
    const y=notalar[n];y.dataset.dolu='evet';
    y.style.setProperty('--ton',bardaklar[i].style.getPropertyValue('--ton'));
    y.dataset.seviye=String(plan.dizilis[i]);
    y.style.marginTop=((plan.dizilis[i]-2.5)*1.65)+'%';
  }
  ezgiyiOku(kume).forEach(([ton,an],n)=>{
    const i=plan.dizilis.indexOf(ton);
    motif.push({i,an});doldur(n,i);
  });
  if(motif.length){
    kok.dataset.yanit='tamam';
    zipla(kus);
  }
  async function yanitla(){
    if(!s.canli())return;
    if(!motif.length){void soyleKus();return;}
    if(kok.dataset.yanit==='soyluyor')return;
    const bu=++yanit;
    kok.dataset.yanit='soyluyor';
    notalar.forEach(e=>e.classList.remove('cm-mz-secili'));
    for(const [n,m] of motif.entries()){
      if(!s.canli()||yanit!==bu)return;
      notalar[n].classList.add('cm-mz-secili');
      zipla(bardaklar[m.i]);
      void ot(plan.dizilis[m.i]);
      const sure=motif[n+1]?motif[n+1].an-m.an:510;
      await bekle(vurusArasi(sure));
      if(!s.canli()||yanit!==bu)return;
      notalar[n].classList.remove('cm-mz-secili');
    }
    if(s.canli()&&yanit===bu){
      poz(s.kino,'kino-gozluk','sevinc',1250);
      kok.dataset.yanit='tamam';
    }
  }
  let bekleme=0;
  s.sinyal.addEventListener('abort',()=>{clearTimeout(bekleme);yanit++;otus++;},{once:true});
  kus.onclick=()=>{clearTimeout(bekleme);void yanitla();};
  bardaklar.forEach((b,i)=>{b.onclick=()=>{
    if(!s.canli())return;
    ornegiBitir();
    clearTimeout(bekleme);yanit++;
    notalar.forEach(e=>e.classList.remove('cm-mz-secili'));
    if(motif.length===sinir || kok.dataset.yanit==='tamam'||kok.dataset.yanit==='soyluyor'){
      motif.length=0;
      for(const y of notalar){delete y.dataset.dolu;delete y.dataset.seviye;y.style.marginTop='';}
    }
    kok.dataset.yanit='dinliyor';
    vur(i);
    const y=notalar[motif.length];
    doldur(motif.length,i);
    zipla(y);motif.push({i,an:performance.now()});yaz();
    bekleme=window.setTimeout(()=>void yanitla(),motif.length===sinir?580:1620);
  };});
  bardaklar.forEach(b=>zipla(b));
}
