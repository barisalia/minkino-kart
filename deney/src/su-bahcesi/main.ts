import { bekleyenEl } from '../../../matematik/src/bekleyen-el';
import { hatiraCicegi, onceki as kayitliPalet } from '../cicek';
import { cevir } from '../../../src/dil/tercih';
import { menuYasiOku } from '../../../src/engine/menu-yas';
import { sayfaAdresi } from '../../../src/kabuk/sayfa';
import { geriDinle } from '../../../src/kabuk/yon';
import { sesMotorunuAc } from '../../../src/audio/motor';
import { efekt, konusuyor, onYukle, soyle, sus } from '../ceren/ses';
import { canliDugmeSus } from '../../../src/ui/canli-dugme';
import { konusuyorMu } from '../../../src/audio/konusma';
import { govdeSinifi } from '../dugme';
import { deneyMuzigi } from '../muzik';
import { yasKumesi } from '../deney-mantik';
import { aralik, eg, EGIM, ilerlet, ipucu, kur, TOPRAK, turlar, yeni, type Damla, type Yon } from './akis';
import { bahceOku, bahceYaz } from './bahcem';
import { damlaSesi } from './ses';
import './stil.css';

canliDugmeSus(() => konusuyor() || konusuyorMu());
const p = new URLSearchParams(location.search);
const test = p.has('test');
const yas = yasKumesi(test && p.has('yas') ? Number(p.get('yas')) : menuYasiOku());
const seri = turlar[yas];
const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kok = document.querySelector<HTMLElement>('#sahne')!;
document.body.dataset.ekran = 'su-bahcesi';
document.title = 'Minkino · Su Bahçesi';
kok.setAttribute('aria-label','Su Bahçesi');
kok.className = 'sb';
const cicekten = p.get('cicek')==='1';
let hatira:HTMLCanvasElement|null=null;
let cins:number[]=[];
const alan = document.createElement('div');
alan.className = 'sb-alan';
const tuval = document.createElement('canvas');
const ctx = tuval.getContext('2d')!;
alan.append(tuval);
kok.replaceChildren(alan);
const yol = import.meta.glob<string>([
  '../../../assets/deney/su-bahcesi/*.webp',
  '../../../assets/deney/maceralar/{bulutcuk,mino-cicek-*,filiz,damla}.webp',
  '../../../assets/deney/ceren/el-ortak.webp',
  '../../../assets/deney/parkur/{yildiz-bos,yildiz-dolu}.webp',
  '../../../assets/ortak/dugme/{geri,ileri,yeniden-dene}.webp',
  '../../../assets/alfabe/obur-kartlar/lale.webp',
  '../../../assets/sef/smoothie/gunes.webp',
  '../../../assets/ingilizce/ada/renkler-gokkusagi.webp'
], { eager: true, query: '?url', import: 'default' });
const resim: Record<string, HTMLImageElement> = {};
for (const [f,url] of Object.entries(yol)) {
  const ad = f.split('/').pop()!.split('.')[0];
  const r = new Image(); r.alt=''; r.draggable=false; r.src=url; resim[ad]=r;
}
const olcek = () => Math.min(innerWidth/1100, innerHeight/600);
function sigdir() {
  const k = olcek(), b = Math.min(2,k*devicePixelRatio);
  alan.style.setProperty('--olcek', String(k));
  // Dört üç ekranda sahne ortada kalınca çimler karakterin altında kayıyordu.
  const ust = aralik(innerHeight*.843-486*k, 0, Math.max(0,innerHeight-600*k));
  alan.style.top = (ust+300*k)+'px';
  tuval.width = Math.round(1100*b); tuval.height = Math.round(600*b);
  ctx.setTransform(b,0,0,b,0,0);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
}
sigdir(); window.addEventListener('resize',sigdir);
const nokta = (e: PointerEvent) => {
  const a = alan.getBoundingClientRect();
  return {x:(e.clientX-a.left)/olcek(),y:(e.clientY-a.top)/olcek()};
};
function dugme(ad: string, isim: string, sinif: string, ebeveyn: HTMLElement=kok) {
  const b = document.createElement('button'); b.className=sinif;
  b.type='button'; b.setAttribute('aria-label',ad);
  const img = resim[isim].cloneNode() as HTMLImageElement;
  b.append(img); ebeveyn.append(b); return b;
}
function don() {
  sus(); p.delete('ekran'); p.delete('bolum'); p.delete('harita');
  if(cicekten){p.delete('cicek');p.set('ekran','ceren');}
  location.assign(sayfaAdresi('./?'+p.toString())); return true;
}
dugme(cicekten?cevir('Masaya dön','Back to the table'):'Laboratuvara dön','geri','sb-arac sb-geri').onclick=don;
const yine = dugme('Yeniden dene','yeniden-dene','sb-arac sb-yine');
const ozgur = dugme('Serbest keşif','lale','sb-arac sb-ozgur '+govdeSinifi);
const ileri = dugme('Sıradaki bahçe','ileri','sb-arac sb-ileri');
const bulut = dugme('Yağmur bulutu','bulutcuk','sb-bulut',alan);
const mino = dugme(cevir('Mino’dan yardım al','Ask Mino for a hint'),'mino-cicek-0','',alan);
mino.id='mino';
const el = resim['el-ortak']; el.className='sb-pati'; alan.append(el);
let kelebek = {x:0,y:0,hedef:0,bas:0,yerde:false};
let onceki: {duzen:typeof d; miktar:number[]; bitti:boolean; oynandi:boolean; cins:number[]}|undefined;
const anahtar='minkino-su-bahcesi-1-'+yas;
let no=0, serbest=false;
try {
  const kayit=Number(localStorage.getItem(anahtar));
  if(Number.isInteger(kayit)&&kayit>=0&&kayit<seri.length) no=kayit;
} catch { /* Depolama kapalıyken de oynanır. */ }
let d=kur(seri[no],yas), dolu:number[]=[], damlalar:Damla[]=[], kollar:HTMLButtonElement[]=[];
let carklar:{aci:number;hiz:number}[]=[], acilis:number[]=[], bitti=false, basladi=false;
let zaman=0,yeniSu=0,sonEl=0,sonCicek=-10,sonSes=-1,sonKare=-1;
const zerreler:{x:number;y:number;vx:number;vy:number;omur:number;yildiz:boolean}[]=[];
let tut: {id:number;i:number;ilkX:number;ilkY:number;yon:number;kutu:HTMLElement;degisti:boolean; eski:number; akiyordu:boolean} | null = null;
let hazir=false, yardimSonu=-1, bitisAni=-1;
let acanlar:number[]=[];
let gezi:{durak:number;varis:number;sonraki:number}|undefined;
function kaydet(){
  if(serbest&&!tut)bahceYaz(yas,d,cins,dolu,acanlar);
}
function turuBitir(){
  gezi=undefined;delete kok.dataset.durak;
}
function dolas(){
  if(!serbest||acanlar.length!==d.saksilar.length||gezi)return;
  // Çocuğun çiçekleri açtırdığı sıra bir rotaya dönüşür.
  gezi={durak:-1,varis:Infinity,sonraki:zaman+.27};
  sonCicek=zaman;
}
function gezdir(){
  if(!gezi)return;
  if(zaman>=gezi.sonraki){
    gezi.durak++;
    if(gezi.durak>=acanlar.length){turuBitir();return;}
    const i=acanlar[gezi.durak];
    kok.dataset.durak=String(i);
    kon(i);
    gezi.varis=zaman+(az ? .18 : 1.42);
    gezi.sonraki=gezi.varis+.39;
  }
  if(zaman>=gezi.varis){
    const i=acanlar[gezi.durak];
    damlaSesi(i+1);sac(d.saksilar[i],404,true);
    gezi.varis=Infinity;
    if(gezi.durak===acanlar.length-1)sonCicek=zaman;
  }
}
function birak(){
  if(!tut)return;
  const {kutu,id}=tut;
  tut=null;
  if(kutu.hasPointerCapture(id))kutu.releasePointerCapture(id);
}
function baslat(geri=false,sifirla=false) {
  birak();turuBitir();acanlar=[];yardimSonu=-1;bitisAni=-1;bitti=false; basladi=false; yeniSu=0; sonEl=zaman; sonCicek=-10;
  kelebek={x:0,y:0,hedef:0,bas:0,yerde:false};
  d=kur(serbest?'serbest':seri[no],yas);
  dolu=d.saksilar.map(()=>0); acilis=dolu.map(()=>-2);
  cins=d.saksilar.map((_,i)=>i===0&&hatira?2:i%2);
  if(serbest&&!sifirla){
    const kayit=bahceOku(yas,d);
    if(kayit){
      d.bulut=kayit.x;
      d.oluklar.forEach((o,i)=>{o.aci=o.hedef=kayit.yon[i]*EGIM;});
      dolu=kayit.su;
      cins=kayit.cins.map((v,i)=>i===0&&cicekten&&hatira?2:v===2&&!hatira?0:v);
      acanlar=kayit.sira;
      if(acanlar.length)kon(acanlar[acanlar.length-1]);
    }
  }
  if(geri&&onceki){
    d=onceki.duzen; dolu=onceki.miktar;cins=onceki.cins; bitti=onceki.bitti; basladi=onceki.oynandi;
    onceki=undefined;
    acilis=dolu.map(()=>-2);
  }
  carklar=d.carklar.map(()=>({aci:0,hiz:0}));
  zerreler.length=0; damlalar=[]; ileri.hidden=!bitti; el.hidden=true;
  if(bitti){
    bitisAni=zaman-1;
    kon(dolu.length-1);
  }
  kok.dataset.tur=serbest?'serbest':seri[no]; kok.dataset.yas=yas;
  kok.dataset.hal=bitti?'bitti':'oyna'; ozgur.setAttribute('aria-pressed',String(serbest));
  ozgur.setAttribute('aria-label',serbest?'Görevlere dön':'Serbest keşif');
  ozgur.replaceChildren(resim[serbest?'saksi':'lale'].cloneNode());
  for(const b of kollar)b.remove();
  kollar=d.oluklar.map((o,i)=>{
    const b=dugme('Su oluğu '+(i+1),'oluk','sb-oluk',alan);
    b.style.cssText='width:'+o.yari*2+'px;left:'+(o.x-o.yari)+'px;top:'+(o.y-52.5)+'px';
    bagla(b,i);return b;
  });
  alan.append(el);
  damlaGoster();
}
function damlaGoster(){
  bulut.style.transform='translateX('+d.bulut+'px)';
  kollar.forEach((b,i)=>b.style.transform='rotate('+d.oluklar[i].aci+'rad)');
}
function degistir(){
  if(!hazir||tut)return;
  sus();
  kaydet();
  if(!serbest)onceki={duzen:d,miktar:dolu,bitti,oynandi:basladi,cins};
  serbest=!serbest;baslat(!serbest);efekt('tik');
}
geriDinle(()=>{if(serbest){degistir();return true;}return don();});
ozgur.onclick=degistir;
yine.onclick=()=>{if(!hazir||tut)return;sus();baslat(false,true);kaydet();efekt('tik');};
window.addEventListener('pagehide',kaydet);
document.addEventListener('visibilitychange',()=>{if(document.hidden)kaydet();});
ileri.onclick=()=>{ if(!bitti)return; sus();no=(no+1)%seri.length;baslat();efekt('sayfa');};
function yardim(){
  if(tut||!hazir)return;
  // Serbest bahçede önce çocuğun kendi yolunu bulmasına izin ver.
  // Mino'ya dokunursa aynı olukları kullanarak sıradaki hareketi göster.
  sonEl=zaman-4.35;yardimSonu=zaman+4.35;
  if(!bitti)void soyle(!basladi?'ma-bulut-final-yap':'bakalim');
}
mino.onclick=()=>{ if(tut||!hazir)return;if(bitti||dolu.every(v=>v===d.gereken)){efekt('ting');sonCicek=zaman;dolas();} else yardim(); };
function uyandir(){
  if(!hazir||bitti)return;
  sonEl=zaman;yardimSonu=-1;el.hidden=true;
  if(!basladi){basladi=true;efekt('su',.34);}
}
kok.addEventListener('pointerdown',()=>{sesMotorunuAc();},{capture:true});
function yonlendir(i:number,yon:Yon){
  const o=d.oluklar[i];
  if(o.hedef!==yon*EGIM){eg(o,yon);efekt('tik',.53);}
}
function bagla(b:HTMLButtonElement,i:number){
  b.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||tut||!hazir||bitti)return;
    const a=nokta(e);
    tut={id:e.pointerId,i,ilkX:a.x,ilkY:a.y,yon:i<0?a.x-d.bulut:a.x<d.oluklar[i].x?-1:1,kutu:b,degisti:false,eski:i<0?d.bulut:d.oluklar[i].hedef,akiyordu:basladi};
    b.setPointerCapture(e.pointerId);uyandir();
  };
  b.onpointermove=e=>{
    if(!tut||tut.kutu!==b||e.pointerId!==tut.id||bitti)return;
    const a=nokta(e);
    if(i<0){
      d.bulut=aralik(a.x-tut.yon,...d.sinir);damlaGoster();
    } else {
      const dy=a.y-tut.ilkY;
      if(Math.abs(dy)>10){
        tut.degisti=true;
        const o=d.oluklar[i];
        const aci=aralik((a.y-o.y)*tut.yon/Math.max(60,Math.abs(tut.ilkX-o.x)),-EGIM,EGIM);
        o.hedef=aci;
      }
    }
  };
  const birak=(e:PointerEvent)=>{
    if(!tut||tut.kutu!==b||e.pointerId!==tut.id)return;
    if(e.type!=='pointerup'&&!bitti){
      if(i<0)d.bulut=tut.eski;
      else d.oluklar[i].hedef=tut.eski;
      if(!tut.akiyordu&&!dolu.some(Boolean)){basladi=false;damlalar=[];yeniSu=0;}
      damlaGoster();
    }else if(i>=0&&!bitti){
      const o=d.oluklar[i];
      if(!tut.degisti){
        const orta=Math.abs(tut.ilkX-o.x)<o.yari*.22;
        yonlendir(i,(orta?(o.hedef>0?-1:1):tut.yon) as Yon);
      }else yonlendir(i,Math.abs(o.hedef)<.045?0:o.hedef>0?1:-1);
    }
    // Buluta yalnız dokunmak da yeter: bulut susuz çiçeğin üstüne kendisi kayar.
    if(i<0&&e.type==='pointerup'&&!bitti&&Math.abs(nokta(e).x-tut.ilkX)<12){
      const h=ipucu(d,dolu);
      if(h&&!d.oluklar[h.oluk]){
        bulut.animate([{translate:(d.bulut-aralik(h.x,...d.sinir))+'px 0'},{translate:'0 0'}],{duration:az?1:420,easing:'ease-out'});
        d.bulut=aralik(h.x,...d.sinir);damlaGoster();
      }
    }
    tut=null;sonEl=zaman; kaydet();
  };
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=birak;
  b.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key)||bitti)return;
    e.preventDefault();uyandir();
    const yon=e.key==='ArrowLeft'?-1:1;
    if(i<0)d.bulut=aralik(d.bulut+yon*38,...d.sinir);
    else yonlendir(i,e.key.startsWith('Arrow')?yon:d.oluklar[i].hedef>0?-1:1);
    kaydet();
  };
}
bagla(bulut,-1);
bekleyenEl(document.body,()=>bitti&&!ileri.hidden?{nereden:ileri}:null,4000);
// Üstteki boş alana dokunmak da bulutu oraya götürür.
// Saksı değişimiyle bulutun yerini değiştirmeyi parmak kalkınca uygula.
// Bildirim veya kaydırma hareketi çocuğun büyüttüğü çiçeği silmesin.
let dokunus:{id:number;duzen:typeof d;saksi:number}|null=null;
const saksiBul=(a:{x:number;y:number})=>a.y>390?d.saksilar.findIndex(x=>Math.abs(x-a.x)<80):-1;
alan.onpointerdown=e=>{
  if(!e.isPrimary||tut||!hazir||e.target!==alan||e.button!==0)return;
  const a=nokta(e),saksi=saksiBul(a);
  if(saksi<0?(bitti||a.y>140):(dolu[saksi]!==d.gereken))return;
  dokunus={id:e.pointerId,duzen:d,saksi};
  alan.setPointerCapture(e.pointerId);
};
alan.onpointerup=alan.onpointercancel=alan.onlostpointercapture=e=>{
  if(dokunus?.id!==e.pointerId)return;
  const {duzen,saksi:i}=dokunus;
  dokunus=null;
  if(e.type!=='pointerup'||duzen!==d||tut)return;
  const a=nokta(e);
  if(a.x<0||a.x>1100||a.y<0||a.y>600)return;
  if(i<0){
    if(bitti||a.y>140)return;
    uyandir();d.bulut=aralik(a.x,...d.sinir);kaydet();
    return;
  }
  if(saksiBul(a)!==i||dolu[i]!==d.gereken)return;
  if(!serbest||bitti){kon(i);sac(d.saksilar[i],419,true);damlaSesi(i+1);return;}
  cins[i]=(cins[i]+1)%(hatira?3:2);
  dolu[i]=0;acilis[i]=-3;
  turuBitir();acanlar=acanlar.filter(k=>k!==i);kaydet();
  if(kelebek.hedef===d.saksilar[i])kelebek.yerde=false;
  uyandir();efekt('puf');
};
function sac(x:number,y:number,yildiz=false){
  if(az)return;
  for(let i=0;i<(yildiz?12:3);i++){
    zerreler.push({x,y,vx:(Math.random()-.5)*(yildiz?330:160),vy:-(Math.random()+.35)*(yildiz?230:90),omur:yildiz ? .8 : .32,yildiz});
  }
}
function kon(i:number) {
  if(kelebek.yerde&&kelebek.hedef===d.saksilar[i])return;
  const once=kelebek.yerde?kelebekYeri():{x:d.saksilar[i]<550?175:940,y:144};
  kelebek={x:once.x,y:once.y,hedef:d.saksilar[i],bas:zaman,yerde:true};
}
function sulandi(i:number) {
  if(dolu[i]===d.gereken)return;
  const k=++dolu[i];sonEl=zaman;
  const adim=Math.floor(k*5/d.gereken);
  if(adim>Math.floor((k-1)*5/d.gereken))damlaSesi(adim);
  if(k!==d.gereken)return;
  acilis[i]=sonCicek=zaman;
  kon(i);
  sac(d.saksilar[i],410,true);efekt('pirilti',.42);
  if(serbest){
    acanlar.push(i);kaydet();
    if(acanlar.length===d.saksilar.length){
      dolas();
      if(gezi)gezi.sonraki=zaman+1.86;
    }
    return;
  }
  if(dolu.some(v=>v<d.gereken))return;
  bitti=true;bitisAni=zaman;kok.dataset.hal='bitti';el.hidden=true;
  birak();
  const son=no===seri.length-1;
  try{localStorage.setItem(anahtar,String((no+1)%seri.length));}catch{ /* Geçici oturum */ }
  ileri.setAttribute('aria-label',son?'Baştan oyna':'Sıradaki bahçe');
  ileri.replaceChildren(resim[son?'yeniden-dene':'ileri'].cloneNode());
  if (son) void soyle('harika'); else if (no===0) void soyle('th-sonuc-tek');
}
function akit(dt:number){
  zaman+=dt;
  for(const o of d.oluklar)o.aci+=(o.hedef-o.aci)*(1-Math.exp(-dt*16));
  gezdir();
  if(basladi&&!bitti&&(!serbest||acanlar.length!==d.saksilar.length)){
    yeniSu-=dt;
    if(yeniSu<=0){
      yeniSu+=.065;
      const p=yeni(d.bulut+Math.sin(zaman*26)*24);
      if(damlalar.length<70)damlalar.push(p);
      else {
        // Yatay bir oluğun üstü doluysa en eski durgun damla taşar.
        const j=damlalar.findIndex(v=>v.oluk>=0&&Math.abs(v.v)<15);
        if(j>=0)damlalar[j]=p;
      }
    }
  }
  for(let j=damlalar.length-1;j>=0;j--){
    const p=damlalar[j], once=p.oluk, ilk=p.cark;
    const i=ilerlet(p,d,dt);
    if(p.oluk>=0&&once<0&&zaman-sonSes>.39){damlaSesi(p.oluk,true);sonSes=zaman;}
    if(ilk<0&&p.cark>=0){
      const c=carklar[p.cark];
      c.hiz=aralik(c.hiz+Math.sign(p.x-d.carklar[p.cark])*1.35,-6,6);
    }
    if(p.y>=TOPRAK){
      if(i>=0){sulandi(i);sac(p.x,TOPRAK);}else sac(p.x,530);
      damlalar.splice(j,1);
    }
  }
  for(const c of carklar){c.aci+=c.hiz*dt;c.hiz*=Math.exp(-dt*2.3);}
  for(let i=zerreler.length-1;i>=0;i--){
    const z=zerreler[i];z.x+=z.vx*dt;z.vy+=520*dt;z.y+=z.vy*dt;z.omur-=dt;
    if(z.omur<=0)zerreler.splice(i,1);
  }
  if(bitti&&zaman-bitisAni>.66)ileri.hidden=false;
  if((bitti&&zaman-bitisAni>1.8)||(serbest&&acanlar.length===d.saksilar.length&&zaman-Math.max(...acilis)>1.8))damlalar.length=0;
}

function ciz(ad:string,x:number,y:number,w:number,h:number,aci=0) {
  ctx.save();ctx.translate(x,y);if(aci)ctx.rotate(aci);
  ctx.drawImage(resim[ad],-w/2,-h/2,w,h);ctx.restore();
}
function kelebekYeri(){
  const {x,y,hedef,bas}=kelebek;
  const sure=zaman-bas;
  const t=az?1:aralik(sure/1.42,0,1);
  const ilerle=t*t*(3-2*t);
  const sag=hedef>x;
  // Kelebek dalın dış tarafından yaklaşır, değirmen milinin üstünde asılı kalmaz.
  const yakin=d.carklar.find(cx=>Math.abs(cx-hedef)<80);
  const yan=yakin===undefined?(sag?-7:7):yakin<hedef?17:-17;
  const q=x+(hedef+yan-x)*ilerle;
  // Çiçekten çiçeğe uçuşta çarkın çevresini alttan dolaş.
  const dip=cins[d.saksilar.indexOf(hedef)]===2?394:407;
  const yay=d.carklar.length&&y>300?18:y>300?69:58;
  const yukseklik=y+(dip-y)*ilerle-Math.sin(t*Math.PI)*yay+(az?0:Math.sin(t*15)*(y>300?6:17)*(1-t));
  return {x:q,y:yukseklik,sag,sure,t};
}
function ucus(){
  if(!kelebek.yerde)return;
  const {x:q,y:yukseklik,sag,sure,t}=kelebekYeri();
  const an=(sure*1000)%491;
  const i=az?0:t===1?Math.floor(sure*2)%2:[115,179,249,361,413,491].findIndex(a=>a>an);
  ctx.save();
  ctx.translate(q,yukseklik); ctx.scale(sag?1:-1,1);
  ctx.drawImage(resim['kelebek-'+i],-49,-41,74,76);
  ctx.restore();
}
function goster(){
  ctx.clearRect(0,0,1100,600);
  ciz('gunes',121,114,104,104,az?0:Math.sin(zaman*.62)*.16);
  if(bitti){
    // Gökkuşağı bir ucundan öbürüne açılır.
    const t=az?1:aralik((zaman-bitisAni)/1.1,0,1),w=690,h=222;
    ctx.save();ctx.beginPath();ctx.moveTo(560,36+h);ctx.arc(560,36+h,w,Math.PI,Math.PI*(1+t));ctx.clip();
    ctx.drawImage(resim['renkler-gokkusagi'],85,243,791,255,560-w/2,36,w,h);ctx.restore();
  }
  for(const o of d.oluklar)ciz('direk',o.x,(o.y+534)/2,51,534-o.y);
  carklar.forEach((c,i)=>{
    const x=d.carklar[i];ciz('direk',x,431,38,198);ciz('cark',x,337,116,116,c.aci);
  });
  d.saksilar.forEach((x,i)=>{
    const t=dolu[i]/d.gereken;
    if(cins[i]!==2||!hatira)ciz('saksi',x,530,170,74);
    const sure=zaman-acilis[i];
    const h= t<1 ? 57+t*39 : 116+(az?0:Math.sin(sure*14)*Math.exp(-sure*5)*17);
    const ad=t<1?'tomurcuk':cins[i]===1?'lale':'filiz';
    if(cins[i]===2&&hatira){
      // Saksının rengi de çocukta. Kap sabit kalırken yalnızca bitki büyür.
      const w=hatira.width,sinir=Math.floor(hatira.height*.723);
      ctx.drawImage(hatira,0,sinir,w,hatira.height-sinir,x-61,TOPRAK-8,122,57);
      if(t>=1)ctx.drawImage(hatira,0,0,w,sinir,x-52,TOPRAK-7-h,104,h);
      else ciz(ad,x,TOPRAK-6-h/2,1.13*h,h);
    }else{
      // Açan çiçek kökünden hafifçe sallanır; bahçe bitince hepsi birlikte dans eder.
      ctx.save();ctx.translate(x,TOPRAK+3);
      if(t>=1&&!az)ctx.rotate(Math.sin(zaman*(bitti?5.2:2.1)+(bitti?0:i))*(bitti?.1:.035));
      ciz(ad,0,-h/2,ad==='filiz' ? h*.60 : ad==='lale' ? h*.84 : h*1.13,h);ctx.restore();
    }
    if(t>0&&t<1){
      ctx.save();ctx.beginPath();ctx.roundRect(x-46,545,92,11,6);ctx.fillStyle='#fff8ce';ctx.fill();
      ctx.lineWidth=2;ctx.strokeStyle='#251f1b';ctx.stroke();ctx.clip();
      ctx.fillStyle='#1682e9';ctx.fillRect(x-46,545,t*92,11);ctx.restore();
    }
  });
  if(bitti)ctx.globalAlpha=aralik((1.8-zaman+bitisAni)*2.2,0,1);
  for(const p of damlalar){
    if(p.oluk===-1)ciz('damla',p.x,p.y,14,21);
    else ciz('damla',p.x,p.y-5,15,18,Math.PI*.5*(p.v<0?1:-1));
  }
  ctx.globalAlpha=1;
  if(!basladi&&acanlar.length!==d.saksilar.length)for(let i=0;i<3;i++)ciz('damla',d.bulut+(i-1)*32,121+(az?5:Math.sin(zaman*4+i*2)*7),13,21);
  for(const z of zerreler){
    ctx.globalAlpha=Math.min(1,z.omur*6);
    const w=z.yildiz?25:8;
    ciz(z.yildiz?'yildiz-dolu':'damla',z.x,z.y,w,w,z.x/10);
  }
  ctx.globalAlpha=1;
  if(!serbest){
    for(let i=0;i<seri.length;i++)ciz(i<no||(i===no&&bitti)?'yildiz-dolu':'yildiz-bos',37,128+i*36,34,34);
  }
  ucus();
  const an=zaman-sonCicek;
  const poz=az?0:an<3?[.42,.7,1.3,1.625,2.365,3].findIndex(t=>an<t):zaman%4.8<.21?1:0;
  if(sonKare!==poz){mino.replaceChildren(resim['mino-cicek-'+poz].cloneNode());sonKare=poz;}
  const ip=!tut&&!bitti&&zaman-sonEl>(basladi?4:1.3)&&(!serbest||!basladi||zaman<yardimSonu)?(ipucu(d,dolu)??(!basladi&&dolu.some(v=>v<d.gereken)?{oluk:-1,x:d.bulut}:null)):null;
  el.hidden=!ip;
  if(ip){
    const t=az ? .62 :aralik(((zaman-sonEl)%2.1-.35)/1.1,0,1);
    const o=d.oluklar[ip.oluk];
    const x=o?ip.x:d.bulut+(ip.x-d.bulut)*t;
    const y=o?o.y+(ip.x-o.x)*Math.tan(o.aci)+32*t:62;
    el.style.transform='translate('+(x-12)+'px,'+(y-8)+'px)';
  }
  bulut.hidden=bitti;
  damlaGoster();
}
let son=performance.now();
function kare(an:number){
  let dt=Math.min(.064,(an-son)*.001);son=an;
  if(!document.hidden){
    while(dt>0){const adim=Math.min(dt,1/100);akit(adim);dt-=adim;}
    goster();
  }
  requestAnimationFrame(kare);
}
async function ac(){
  const [cicek]=await Promise.all([hatiraCicegi().catch(()=>null),...Object.values(resim).map(r=>r.decode())]);
  hatira=cicek;
  if(hatira)kok.dataset.cicek=Object.values(kayitliPalet()??{}).join(',');
  baslat();hazir=true;
  goster();
  kok.dataset.durum='hazir';
  deneyMuzigi('dn-lab');
  onYukle(['ma-bulut-final-yap','bakalim','th-sonuc-tek','harika']);
  void soyle('ma-bulut-final-yap');
  requestAnimationFrame(kare);
}
if(test) Object.assign(window,{__bahce:()=>({d,acanlar,dolu,bitti,serbest,no,basladi,ipucu:ipucu(d,dolu),carklar,cins,tut:!!tut,damla:damlalar.length,kelebek:kelebek.yerde?{...kelebekYeri(),hedef:kelebek.hedef}:null})});
void ac().catch(()=>{kok.dataset.durum='eksik';});
