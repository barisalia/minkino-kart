// Gölge Atölyesi. Önce Ceren'in tahmin ve gözlem deneyi, sonra aynı
// masada görsel hedefler ve serbest oyun. Her iki mod aynı izdüşümü kullanır.
import { golgePlani, golgeVardi, type YasKumesi } from '../deney-mantik';
import { KINO_BAS, icinde, type Kutu, acilisSozu } from './kurallar';
import { cizim, parca, yer, kareYap, coz, resimGoster } from './cizimler';
import { AZ_HAREKET, bitis, bosta, fonNoktasi, isaretle, poz, salla, zipla, type Sahne } from './sahne';
import { efekt, onYukle, soyle, sus } from './ses';
import { duzen, GL_PERDE, GL_TAVSAN, RAY, feneriX, fenerinT, hedefler, izdusum, sinir, yakinlik, type Duzen } from './izdusum';
import serbest from '../../../assets/deney/parkur/dugme-serbest.webp';
import ileri from '../../../assets/ortak/dugme/ileri.webp?url';
import tekrar from '../../../assets/ortak/dugme/yeniden-dene.webp?url';
import pati from '../../../assets/deney/ceren/el-ortak.webp';
import dolu from '../../../assets/deney/parkur/yildiz-dolu.webp';
import bos from '../../../assets/deney/parkur/yildiz-bos.webp';
import { cevir } from '../../../src/dil/tercih';
import kameraResmi from '../../../assets/ortak/dugme/kamera.webp?url';
import { ara, hatirla, karistir, sakla } from './golge-hatira';
import './golge.css';
import { KUS } from './hareketler';
export { GL_PERDE, GL_TAVSAN, RAY, feneriX, fenerinT, golgeBoyu } from './izdusum';

const K = (x: number, y: number, w: number, h: number): Kutu => ({ x, y, w, h });
const ek = (url: string, sinif: string, k: Kutu, ad?: string) => {
  const el = document.createElement(ad ? 'button' : 'div');
  el.className = 'cm-parca ' + sinif;
  if (ad) el.setAttribute('aria-label', ad); else el.setAttribute('aria-hidden','true');
  const i = new Image(); i.alt = ''; i.draggable = false; i.src = url; el.append(i);
  return yer(el, k);
};
const kopya = (o: Duzen) => ({ ...o, oyuncak: {...o.oyuncak} });
// İki uçta birer küçük durak. Dönüşte uçlar iki kez görünmez.
const kanat = [...KUS, ...KUS.slice(1,-1).reverse()];
function kanatCirp(kus: HTMLElement, s: Sahne) {
  if (AZ_HAREKET) return;
  const img = kus.querySelector('img')!;
  let n = 0;
  const degistir = () => {
    if (!s.canli() || !kus.isConnected) return;
    const kare = kanat[n++ % kanat.length];
    const sure = kare === KUS[0] || kare === KUS[9] ? 100 : 67;
    resimGoster(img, cizim(kare)!);
    setTimeout(degistir, sure);
  };
  degistir();
}

export async function golge(s: Sahne, kume: YasKumesi, gelis: number, masaya: () => void) {
  const plan = golgePlani(kume, gelis);
  if (!AZ_HAREKET) KUS.forEach(ad => void coz(cizim(ad)));
  const { kok } = s;
  onYukle(['gl-giris', 'gl-yak', 'gl-golge', 'gl-yaklastir', 'gl-uzaklastir', 'gl-buyudu', 'gl-kuculdu', 'cm-gl-kino', 'cm-gl-kus', 'cm-gl-gezdir']);
  kok.dataset.deney = 'golge';
  const perde = yer(parca('gl-perde', 'cm-gl-perde'), GL_PERDE);
  const yuzey = yer(document.createElement('div'), K(515, 181, 384, 514));
  yuzey.className = 'cm-gl-yuzey';
  const iz = parca('gl-tavsan-golgesi', 'cm-gl-golge');
  const kalip = document.createElement('div');
  kalip.className = 'cm-gl-kalip';
  kalip.style.maskImage = kalip.style.webkitMaskImage = 'url("' + cizim('gl-tavsan-golgesi') + '")';
  yuzey.append(kalip, iz);
  const tavsan = parca('gl-tavsan', 'cm-gl-tavsan', 'Oyuncak tavşan', true);
  const huzme = parca('gl-isik-huzmesi', 'cm-gl-huzme');
  const fener = parca('gl-fener-kapali', 'cm-gl-fener', 'El feneri', true);
  const ayak = yer(document.createElement('div'), K(1091, 855, 460, 20));
  ayak.className = 'cm-gl-yol';
  const el = ek(pati, 'cm-gl-el', K(0,0,92,92));
  el.hidden = true;
  kok.append(perde, yuzey, ayak, tavsan, huzme, fener, el);
  let d = duzen(plan.baslangic), acik = false, hedef: Duzen | undefined;
  let kip: 'deney' | 'hedef' | 'serbest' = 'deney';
  let kinoGordu = false, sasirdi = false, surulebilir = false, sira = 0;
  let tut: { id: number; nesne: HTMLElement; x: number; y: number; ilk: Duzen } | undefined;
  let ipucuDur: (() => void) | undefined, vardim: (() => void) | undefined;
  let ipucuAnim: Animation | undefined;
  const dur = () => {
    ipucuDur?.(); ipucuDur = undefined;
    ipucuAnim?.cancel(); el.hidden = true;
    isaretle(fener, false); isaretle(tavsan, false);
  };
  const kapat = s.kapat;
  s.kapat = () => { dur(); kapat(); };
  const perdeye = (el: HTMLElement, a: Duzen) => {
    const {x,y,w,h} = izdusum(a);
    el.style.left = (x - w/2 - 515) / 384 * 100 + '%';
    el.style.top = (y - h/2 - 181) / 514 * 100 + '%';
    el.style.width = w / 384 * 100 + '%';
    el.style.height = h / 514 * 100 + '%';
  };
  function ciz() {
    const x = feneriX(d.t), y = RAY.y + d.isikY;
    yer(fener, K(x-91, y-41,182,82));
    yer(tavsan, {...GL_TAVSAN, x:GL_TAVSAN.x+d.oyuncak.x, y:GL_TAVSAN.y+d.oyuncak.y});
    tavsan.classList.toggle('cm-gl-kalkti', d.oyuncak.y < -8);
    fener.classList.toggle('cm-gl-kalkti', d.isikY < -8);
    perdeye(iz,d);
    iz.style.opacity = acik && !sasirdi ? hedef ? '.80' : '1' : '0';
    iz.classList.remove('cm-gl-oturdu');
    kalip.hidden = !hedef || !acik || sasirdi;
    if (hedef) {
      perdeye(kalip,hedef);
      // Küçük hedef büyük gölgenin arkasında kaybolmasın.
      kalip.classList.toggle('cm-gl-onde', hedef.t < d.t);
      const u = yakinlik(d,hedef,kume);
      kalip.classList.toggle('cm-gl-yakin',u.uydu);
      iz.classList.toggle('cm-gl-oturdu',u.uydu);
    }
    // Sağ uç fener camı, sol uç perde. Huzme doğrudan iki nokta arasında
    // uzar. İki uç birden değiştiğinde de camdan ayrılmaz.
    const lens = x-75, sol = 906, fark = lens-sol;
    // Merkez hattı tavşanın gövdesinden geçer. Işık yükselirken
    // ışığın merkezi tavşanın arkasından yukarı kaçmaz.
    const govdeY=GL_TAVSAN.y+117+d.oyuncak.y;
    const yol=sinir((lens-GL_TAVSAN.x-61-d.oyuncak.x)/fark,.38,1);
    const merkez=y+(govdeY-y)/yol;
    yer(huzme, K(sol, y-168, fark, 336));
    huzme.style.transform = 'skewY('+ Math.atan2(y-merkez,fark) +'rad)';
    huzme.style.opacity = acik ? '.57' : '0';
    kok.dataset.t = d.t.toFixed(2);
    kok.dataset.isik = String(acik);
    kok.dataset.kip = kip;
    kok.dataset.hedef = String(sira);
  }
  function yak(deger: boolean) {
    acik = deger; efekt('salter');
    kareYap(fener, acik ? 'gl-fener-acik' : 'gl-fener-kapali');
    ciz();
  }
  function ipucu() {
    if (!s.canli() || tut || !hedef) return;
    const {boy} = yakinlik(d,hedef,kume);
    let x = feneriX(d.t), y = RAY.y+d.isikY, dx = feneriX(hedef.t)-x, dy=0;
    let nesne = fener;
    if (boy<=1 && Math.abs(hedef.isikY-d.isikY)>20) {
      dx = 0; dy = hedef.isikY-d.isikY;
    } else if (boy<=1) {
      nesne = tavsan;
      x = GL_TAVSAN.x+61+d.oyuncak.x; y = GL_TAVSAN.y+105+d.oyuncak.y;
      dx=hedef.oyuncak.x-d.oyuncak.x; dy=hedef.oyuncak.y-d.oyuncak.y;
    }
    isaretle(nesne,true);
    if (AZ_HAREKET) return;
    ipucuAnim?.cancel(); yer(el,K(x-40,y-8,92,92)); el.hidden=false;
    const a = ipucuAnim = el.animate([{opacity:0},{opacity:1,offset:.16},{opacity:1,translate:dx/92*100+'% '+dy/92*100+'%',offset:.8},{opacity:0,translate:dx/92*100+'% '+dy/92*100+'%'}], {duration:1490, iterations:2, easing:'ease-in-out'});
    a.onfinish=()=>{ if (a===ipucuAnim) el.hidden=true; };
  }
  function beklet() {
    dur();
    ipucuDur = bosta(kok, () => {
      if (tut || !s.canli()) return;
      ipucu();
      if (kip==='deney') void soyle('cm-gl-gezdir');
    });
  }
  function kamas() {
    kinoGordu = sasirdi = true;
    poz(s.kino, 'kino-gozluk', 'gozu-kamasti', 1650); salla(s.kino); efekt('boing');
    const kg = yer(parca('gl-kino-golgesi', 'cm-gl-kino'), K(524,280,360,320));
    kok.append(kg); ciz(); void soyle('cm-gl-kino');
    setTimeout(()=>{kg.remove();sasirdi=false;if(s.canli())ciz();},1650);
  }
  function birak(e: PointerEvent) {
    if (!tut || tut.id!==e.pointerId) return;
    const once = tut;
    tut=undefined;
    once.nesne.classList.remove('cm-tutuluyor');
    if (e.type==='pointercancel' || e.type==='lostpointercapture') {d=once.ilk;ciz();}
    // Yalnız dokunan çocuk: fener kendiliğinden hedefine kayar.
    if (kip==='deney' && hedef && vardim && once.nesne===fener && e.type==='pointerup' && Math.abs(d.t-once.ilk.t)<.04) {
      const bas=d.t, son=hedef.t, an=performance.now();
      surulebilir=false;
      const kay=(simdi:number)=>{
        if(!s.canli()||!vardim)return;
        const t=AZ_HAREKET?1:sinir((simdi-an)/800,0,1);
        d.t=bas+(son-bas)*t*t*(3-2*t); ciz();
        if(t<1)requestAnimationFrame(kay); else vardim();
      };
      requestAnimationFrame(kay);
      return;
    }
    if (kip!=='deney' && hedef && yakinlik(d,hedef,kume).uydu && e.type==='pointerup') {
      d=duzen(hedef.t,hedef.oyuncak.x,hedef.oyuncak.y,hedef.isikY);
      ciz(); vardim?.();
    } else if (hedef) beklet();
  }
  for (const nesne of [tavsan,fener]) {
    nesne.onpointerdown=e=>{
      if (!e.isPrimary || !surulebilir || tut || (nesne===tavsan && kip==='deney')) return;
      if (kip==='serbest' && hedef && kume==='minik' && nesne===tavsan) {ipucu();return;}
      if (kip==='hedef' && ((sira<2 && nesne===tavsan)||(sira===2 && nesne===fener))) {
        ipucu();return;
      }
      const p=fonNoktasi(kok,e);
      tut={id:e.pointerId,nesne,x:p.x,y:p.y,ilk:kopya(d)};
      nesne.setPointerCapture(e.pointerId);
      nesne.classList.add('cm-tutuluyor');
      dur(); efekt('tik',.38);
    };
    nesne.onpointermove=e=>{
      if (!tut || tut.id!==e.pointerId) return;
      const p=fonNoktasi(kok,e);
      const once=Math.round(d.t*5);
      if (nesne===fener) {
        d.t=fenerinT(feneriX(tut.ilk.t)+p.x-tut.x);
        if ((kip==='serbest'&&(!hedef||kume==='bes'))||(kip==='hedef'&&sira>=5)) d.isikY=sinir(tut.ilk.isikY+p.y-tut.y,-116,32);
        if (!kinoGordu && icinde(p,KINO_BAS)) kamas();
        if (Math.round(d.t*5)!==once) efekt('vuu',.35);
      } else {
        d.oyuncak.x=sinir(tut.ilk.oyuncak.x+p.x-tut.x,-64,48);
        d.oyuncak.y=sinir(tut.ilk.oyuncak.y+p.y-tut.y,-105,35);
      }
      ciz();
      if (kip==='deney' && vardim) {
        const adim=kok.dataset.adim;
        if ((adim==='yaklastir'||adim==='uzaklastir') && golgeVardi(adim,d.t)) {
          nesne.classList.remove('cm-tutuluyor'); tut=undefined; vardim();
        }
      }
    };
    nesne.onpointerup=birak;
    nesne.onpointercancel=birak;
    nesne.onlostpointercapture=birak;
  }
  const mod=ek(serbest,'cm-gl-mod',K(172,713,143,143),'Serbest keşif');
  const devam=ek(ileri,'cm-gl-devam',K(360,713,143,143),'Gölge hedefleri');
  const yildizlar=hedefler[kume].map((_,i)=>ek(bos,'cm-gl-yildiz',K(681+(i-(hedefler[kume].length-1)/2)*43-20,742,40,40)));
  // Çocuğun kendi gölgesini hedef olarak kurması. Kart ve sahne
  // aynı izdüşümü kullanır. Kartta yalnızca fener ve oyuncak konumu saklanır.
  const kamera=ek(kameraResmi,'cm-gl-kamera',K(149,721,148,137),cevir('Gölgemi sakla','Save my shadow'));
  const kart=yer(document.createElement('button'),K(612,741,130,173));
  kart.className='cm-gl-hatira';kart.type='button';
  kart.setAttribute('aria-label',cevir('Gölgemi yeniden bul','Match my shadow'));
  const resim=parca('gl-tavsan-golgesi','cm-gl-kucuk');
  kart.append(resim);
  let hatira=hatirla(kume),cevrim=0;
  function kartiGoster(){
    kamera.hidden=kip!=='serbest';
    kart.hidden=kamera.hidden||!hatira;
    if(hatira)perdeye(resim,hatira);
  }
  function benimGolgemiBul(yeni:boolean){
    if(!s.canli()||kip!=='serbest'||tut||!surulebilir||sasirdi)return;
    if(yeni){
      hatira=kopya(d);sakla(kume,d);kartiGoster();zipla(kart);
    }
    if(!hatira)return;
    dur();
    const bu=++cevrim;
    const bas=kopya(d),son=karistir(hatira,kume);
    hedef=kopya(hatira);
    kart.classList.add('cm-gl-aranan');
    kok.dataset.adim='hatira-kur';
    surulebilir=false;
    ciz();efekt('salter',.6);
    const an=performance.now();
    const adim=(simdi:number)=>{
      if(!s.canli()||bu!==cevrim)return;
      const t=AZ_HAREKET?1:sinir((simdi-an-230)/725,0,1);
      d=t===1?son:ara(bas,son,t);
      ciz();
      if(t<1){requestAnimationFrame(adim);return;}
      kok.dataset.adim='hatira';
      surulebilir=true;
      beklet();
      if(kume==='minik')ipucu();
    };
    requestAnimationFrame(adim);
    vardim=()=>{
      dur();vardim=undefined;
      hedef=undefined;
      kart.classList.remove('cm-gl-aranan');
      kok.dataset.adim='serbest';ciz();
      efekt('pirilti');zipla(kart);zipla(iz);
      poz(s.ceren,'ceren-onluk','sevinir',1400);
      poz(s.kino,'kino-gozluk','sevinc',1200);
    };
  }
  kamera.onclick=()=>benimGolgemiBul(true);
  kart.onclick=()=>benimGolgemiBul(false);
  function atolyeye(serbestMi:boolean) {
    cevrim++;kart.classList.remove('cm-gl-aranan');
    dur(); sus();
    tut?.nesne.classList.remove('cm-tutuluyor'); tut=undefined;
    kok.querySelectorAll('.cm-cikartma, .cm-defter').forEach(k=>k.remove());
    poz(s.ceren,'ceren-onluk','bekle'); poz(s.kino,'kino-gozluk','bekle');
    kip=serbestMi?'serbest':'hedef';
    kartiGoster();
    kok.dataset.adim=kip;
    const liste=hedefler[kume];
    if(sira>=liste.length) sira=0;
    hedef=serbestMi?undefined:liste[sira];
    d=serbestMi?duzen(.54):sira===0?duzen(0):kopya(liste[sira-1]);
    if (!acik) yak(true);
    mod.hidden=serbestMi;
    devam.hidden=!serbestMi;
    devam.querySelector('img')!.src=ileri;
    devam.setAttribute('aria-label','Gölge hedefleri');
    for(const [n,y] of yildizlar.entries()){
      y.hidden=serbestMi;
      y.querySelector('img')!.src=n<sira?dolu:bos;
    }
    surulebilir=true;
    ciz();
    if (serbestMi) { vardim=undefined; zipla(tavsan);return; }
    beklet();
    if (sira<3 || sira===5) ipucu();
    vardim=()=>{
      if(!surulebilir)return;
      dur(); surulebilir=false;
      const y=yildizlar[sira++];
      y.querySelector('img')!.src=dolu; zipla(y); zipla(iz);
      hedef=undefined;
      ciz();
      const son=sira===liste.length;
      kok.dataset.adim=son?'hepsi':'eslesti';
      efekt(son?'konfeti':'pirilti');
      poz(s.kino,'kino-gozluk','sevinc',1450);
      if(son){
        poz(s.ceren,'ceren-onluk','sevinir'); void soyle('harika');
        devam.querySelector('img')!.src=tekrar;
        devam.setAttribute('aria-label','Tekrar oyna');
        devam.hidden=false;
      } else {
        setTimeout(()=>{ if(s.canli() && kok.dataset.adim==='eslesti')atolyeye(false); },1150);
      }
    };
  }
  function atolyeyiAc() {
    mod.onclick=()=>atolyeye(true); devam.onclick=()=>atolyeye(false);
    kok.append(mod,devam,kamera,kart,...yildizlar);
    kartiGoster();
    yildizlar.forEach(y=>y.hidden=true);
    zipla(devam);
  }

  ciz();
  kok.dataset.adim='giris';
  await soyle(acilisSozu('golge',gelis));
  if(!s.canli())return;
  kok.dataset.adim='yak';
  void soyle('gl-yak'); isaretle(fener,true);
  await new Promise<void>(coz=>{fener.onclick=()=>{fener.onclick=null;coz();};});
  isaretle(fener,false); yak(true);
  await soyle('gl-golge');
  for(const adim of plan.adimlar) {
    if (!s.canli()) return;
    if (plan.tahmin) {
      kok.dataset.adim='tahmin';
      void soyle('gl-tahmin-'+adim);
      const buyur=yer(parca('gl-rozet-buyur','cm-tahmin','Büyür',true),K(949,194,155,155));
      const kuculur=yer(parca('gl-rozet-kuculur','cm-tahmin','Küçülür',true),K(949,380,155,155));
      kok.append(buyur,kuculur);
      const secilen=await new Promise<HTMLElement>(coz=>{
        for(const b of [buyur,kuculur]) b.onclick=()=>{buyur.onclick=kuculur.onclick=null;coz(b);};
      });
      efekt('tik'); zipla(secilen); secilen.classList.add('cm-secildi');
      await soyle('bakalim');
      buyur.remove();kuculur.remove();
    }
    if(!s.canli())return;
    kok.dataset.adim=adim;
    void soyle('gl-'+adim);
    hedef=duzen(adim==='yaklastir'?1:0);
    ciz(); beklet(); isaretle(fener,true); surulebilir=true;
    await new Promise<void>(coz=>{vardim=coz;});
    vardim=undefined;surulebilir=false;dur();
    d.t = adim==='yaklastir'?1:0;
    hedef=undefined;ciz();efekt('ting');
    zipla(iz);
    await soyle(adim==='yaklastir'?'gl-buyudu':'gl-kuculdu');
  }
  if (!s.canli()) return;
  kok.dataset.adim='kus';
  poz(s.ceren,'ceren-onluk','el-golge');
  const kus=yer(parca('gl-kus-golgesi','cm-gl-golge cm-gl-kus','Kuş gölgesi',true),K(585,226,244,407));
  iz.hidden=true; kok.append(kus);kanatCirp(kus,s);
  const dokundu=new Promise<void>(coz=>{kus.onclick=()=>coz();});
  await Promise.race([soyle('cm-gl-kus'),dokundu]);
  if(!s.canli())return;
  isaretle(kus,true);
  await Promise.race([dokundu,new Promise<void>(coz=>setTimeout(coz,6000))]);
  if(!s.canli())return;
  efekt('uc');isaretle(kus,false);
  await kus.animate([{translate:'0 0',opacity:1},{translate:'90% -45%',opacity:0}],{duration:AZ_HAREKET?1:950,easing:'ease-in',fill:'forwards'}).finished.catch(()=>undefined);
  if(!s.canli())return;
  kus.remove();iz.hidden=false;
  poz(s.ceren,'ceren-onluk','bekle');
  if(plan.sondur){
    kok.dataset.adim='sondur';void soyle('gl-sondur');
    isaretle(fener,true);
    await new Promise<void>(coz=>{fener.onclick=()=>{fener.onclick=null;coz();};});
    isaretle(fener,false);yak(false);
    await soyle('gl-yok');
    if(!s.canli())return;
    await soyle('gl-neden');
  }
  if(!s.canli())return;
  await bitis(s,'gl-cikartma',masaya);
  if(s.canli()) atolyeyiAc();
}
