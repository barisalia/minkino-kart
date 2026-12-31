import { ingilizce } from '../../../src/dil';
import { anaMenuyeDon } from '../../../src/uygulama';
import { efekt, konus, konusuyor, sesleriYukle } from '../ses';
import type { Yas } from '../vaka/veri';
import { GERI_DUGMESI, YENIDEN_DUGMESI } from '../vaka-kit/dugme';
import { onyukleKaydet, resimAl } from '../vaka-kit/onyukle';
import rahat from '../../../assets/doktor/arda/rahat.webp?url';
import fon from '../../../assets/doktor/arda/oda.webp?url';
import mila from '../../../assets/doktor/boya/mila-yakin-gulen.webp?url';
import gulen from '../../../assets/doktor/boya/mila-yakin-kikir.webp?url';
import kino from '../../../assets/doktor/vaka/kino-bak-0.webp?url';
import gul from '../../../assets/doktor/vaka/kino-kahkaha.webp?url';
import sabun from '../../../assets/doktor/vaka/sabun-0.webp?url';
import kopuk from '../../../assets/doktor/vaka/kopuk.webp?url';
import el from '../../../assets/ortak/dugme/el.webp?url';
import './arda.css';

const atlas = import.meta.glob<string>('../../../assets/doktor/arda/*.webp', { eager: true, query: '?url', import: 'default' });
const diziler = ['pull','turn','laugh','free','roll','kino'] as const;
type Dizi = typeof diziler[number];
const kare = (ad: Dizi, i: number) => ad + '-' + i;
const pozlar = diziler.flatMap(ad => [0,1,2,3].map(i => kare(ad,i)));
const resimler: Record<string,string> = { rahat, fon, mila, gulen, kino, gul, sabun, kopuk, el };
for (const ad of pozlar) resimler[ad] = atlas['../../../assets/doktor/arda/' + ad + '.webp'];
const sesler = ['e-vuu','e-pof','e-tik','e-pat','e-cin','e-hihi','kl-ipucu-1','kl-ipucu-3','k-kopuk','kp-yavas-2','kb-yapis','k-kopuk-kino-2'];
export const eksikCizimler = () => Object.keys(resimler).filter(k => !resimler[k]);
export const onYukle = (yas: Yas) => onyukleKaydet('arda:'+yas,Object.values(resimler),sesleriYukle(sesler));
type Adim = 'cek'|'kopuk'|'cevir'|'gidik'|'birak'|'son';
type Konum = { x:number; y:number };
const hedefler: Record<Adim,number[]> = {
  cek:[46,65,38,35], kopuk:[80,90,29,21], cevir:[48,65,36,38],
  gidik:[18,55,27,36], birak:[51,68,24,25], son:[50,50,0,0],
};
const yollar:Record<Adim,number[][]> = {
  cek:[[43,64],[57,64]], kopuk:[[80,89],[29,64]], cevir:[[44,61],[54,68],[42,58]],
  gidik:[[16,49],[19,59],[16,49],[19,59]], birak:[[51,68],[51,65],[51,68]],son:[],
};
const adlar:Record<Adim,string[]> = {
  cek:['Kavanozu çek','Pull the jar'],kopuk:['Sabunu bileğe sür','Rub soap on the wrist'],
  cevir:['Kavanozu iki yana çevir','Wiggle the jar'],gidik:['Arda’yı gıdıkla','Tickle Arda'],
  birak:['Kurabiyeyi bırak','Let go of the cookie'],son:['Bitti','Done'],
};
/** Kino'nun başka vakalardaki kayıtlarından her adıma uyanı (yeni ses yok): "Hadi, bir dene!", "Köpük köpük, ovuştur…", "Yavaşça, yavaşça.", "Sen yaparsın, doktor!" */
const sozler:Partial<Record<Adim,string>> = { cek:'kl-ipucu-1',kopuk:'k-kopuk',cevir:'kp-yavas-2',gidik:'kl-ipucu-3' };
/** Dokunulacak yerin beyaz ve pembe hattı: o andaki pozun eşi hastanın arkasında durur, yalnız kenarından hat taşar */
const hatlar:Partial<Record<Adim,readonly [string,'kavanoz'|'govde']>> = {
  cek:['pull-0','kavanoz'],cevir:['turn-1','kavanoz'],gidik:['laugh-0','govde'],birak:['laugh-3','kavanoz'],
};
/** boşta kalan çocuğa Kino adımın sözünü yineler (ms); bir adımda en çok iki kez */
const BOSTA=7000;
const dil = (tr:string,en:string) => ingilizce()?en:tr;
export function baslat(kok: HTMLElement, yas: Yas, secenek: { bitince?: () => void; onyukle?: boolean } = {}) {
  if (secenek.onyukle) { void onYukle(yas); return; }
  const alan=document.createElement('div'), geri=document.createElement('button');
  alan.className='arda-alan';
  geri.className='vk-geri'; geri.innerHTML=GERI_DUGMESI;
  geri.setAttribute('aria-label',dil('Geri','Back'));
  geri.onclick=()=>{if(kok.dataset.klinik!=='vaka') anaMenuyeDon();};
  kok.replaceChildren(alan,geri);
  Object.assign(kok.dataset,{oyun:'arda',durum:'yukleniyor',asama:'giris'});
  delete kok.dataset.eksik;
  const sorun=()=>{if(kok.contains(alan)) kok.dataset.durum='eksik';};
  if(eksikCizimler().length){sorun();return;}
  void sesleriYukle(sesler);
  void Promise.all(Object.entries(resimler).map(async ([ad,url])=>{
    const im=await resimAl(url);
    if(!im.naturalWidth)throw Error(ad);
    return [ad,im] as const;
  })).then(liste=>{
    if(!kok.contains(alan))return;
    kur(Object.fromEntries(liste));
  },sorun);

  function kur(hazir:Record<string,HTMLImageElement>){
    const canli=()=>kok.contains(alan);
    function kat(ad:string,sinif:string) {
      const im=hazir[ad].cloneNode() as HTMLImageElement;
      im.alt='';im.draggable=false;im.className='arda-'+sinif;alan.append(im);return im;
    }
    kat('fon','fon');
    const kurtuldu=kat('rahat','rahat');
    const kedi=kat('mila','mila'), doktor=kat('kino','doktor');
    const hatlari=Object.entries(hatlar).map(([a,[ad,yer]])=>{
      const k=document.createElement('span'), im=hazir[ad].cloneNode() as HTMLImageElement;
      k.className='arda-hat';im.alt='';im.className='arda-hasta arda-hat-'+yer;k.hidden=true;k.append(im);alan.append(k);
      return [a,k] as const;
    });
    const kareler=Object.fromEntries(pozlar.map(ad=>{
      const im=kat(ad,ad.startsWith('kino-')?'saka':ad.startsWith('roll-')?'hasta arda-'+ad:'hasta'); im.hidden=true;return [ad,im];
    }));
    const balon=kat('kopuk','kopuk'), arac=kat('sabun','sabun'), ip=kat('el','el');
    const hedef=document.createElement('button');
    hedef.className='arda-hedef'; alan.append(hedef);
    const tekrar=document.createElement('button');
    tekrar.className='arda-tekrar'; tekrar.innerHTML=YENIDEN_DUGMESI;
    tekrar.setAttribute('aria-label',dil('Yeniden oyna','Play again'));
    tekrar.onclick=()=>baslat(kok,yas,secenek);tekrar.hidden=true;alan.append(tekrar);
    let adim:Adim='cek',kilit=false,aktif:HTMLImageElement|undefined,ipucu:Animation|undefined;
    let tur=0, parmak:number|null=null, bas:Konum={x:0,y:0}, son=bas, yon=0, donus=0, yol=0;
    const bekle=(ms:number)=>new Promise<void>(r=>setTimeout(r,ms));
    const ses=(ad:string)=>{if(canli())efekt(ad,.65);};
    let sozAni=0, sozBekle:ReturnType<typeof setTimeout>|undefined;
    /** adımın sözü; boşta kalınırsa yinelenir. Yeni adım ya da dokunuş eskisini düşürür. */
    function sozSoyle(gecikme:number,kalan=3){
      clearTimeout(sozBekle);
      const ad=sozler[adim];if(!ad||!kalan)return;
      sozBekle=setTimeout(()=>{
        if(!canli()||kilit||parmak!==null)return;
        if(konusuyor()&&performance.now()-sozAni<9000){sozSoyle(600,kalan);return;}
        sozAni=performance.now();void konus(ad);sozSoyle(BOSTA,kalan-1);
      },gecikme);
    }
    const kareMs=1000/10;
    let sonPoz=0, sonAn=0;
    function poz(d:Dizi,i:number){
      sonPoz=i; sonAn=performance.now();alan.dataset.poz=d;
      if(aktif)aktif.hidden=true;
      aktif=kareler[kare(d,i)];aktif.hidden=false;
      doktor.hidden=d==='kino';kurtuldu.hidden=!doktor.hidden;kedi.hidden=d==='kino'||d==='roll';
      const guluyor=d==='laugh'||d==='free';
      if(doktor.src!==(d==='free'?hazir.gul.src:hazir.kino.src))doktor.src=d==='free'?gul:kino;
      if(kedi.src!==(guluyor?hazir.gulen.src:hazir.mila.src))kedi.src=guluyor?gulen:mila;
    }
    function izle(d:Dizi,i:number){
      if(performance.now()-sonAn>=kareMs&&sonPoz!==i)poz(d,sonPoz+Math.sign(i-sonPoz));
    }
    async function devamEt(d:Dizi){
      await bekle(Math.max(0,kareMs-(performance.now()-sonAn)));
      await oynat(d,[0,1,2,3].slice(sonPoz+1));
    }
    async function oynat(d:Dizi,sira=[0,1,2,3]){
      let hedefAn=performance.now();
      for(const i of sira){
        if(!canli())return;
        poz(d,i);
        hedefAn=Math.max(hedefAn,sonAn-5)+kareMs;
        await bekle(Math.max(0,hedefAn-performance.now()));
      }
    }
    function goster(gecikme=800){
      ipucu?.cancel();ip.hidden=adim==='son'||kilit||parmak!==null;
      for(const [a,k] of hatlari)k.hidden=ip.hidden||a!==adim;
      arac.classList.toggle('arda-parlar',!ip.hidden&&adim==='kopuk');
      if(ip.hidden)return;
      const rota=yollar[adim], [x,y]=rota[0];
      ipucu=ip.animate([...rota,rota[rota.length-1]].map(([a,b],i)=>({
        left:a+'%',top:b+'%',opacity:i===rota.length?0:1,
      })),{delay:gecikme,duration:adim==='kopuk'?1900:1450,iterations:Infinity,easing:'ease-in-out'});
      ip.style.left=x+'%';ip.style.top=y+'%';ip.style.opacity='0';
    }
    function gec(a:Adim){
      const yeni=a!==adim||!kok.dataset.asama||kok.dataset.asama==='giris';
      adim=a;kok.dataset.asama=a;kilit=false;tur++;hedef.hidden=a==='son';
      const [x,y,w,h]=hedefler[a];
      Object.assign(hedef.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
      hedef.setAttribute('aria-label',ingilizce()?adlar[a][1]:adlar[a][0]);
      arac.hidden=a!=='kopuk';arac.style.removeProperty('left');arac.style.removeProperty('top');
      balon.hidden=a!=='cevir'&&a!=='gidik';
      if(a==='cek'||a==='kopuk')poz('pull',0);
      if(a==='cevir')poz('turn',1);
      if(a==='gidik')poz('laugh',0);
      if(a==='birak')poz('laugh',3);
      goster(a==='cek'?600:300);
      sozSoyle(yeni?(a==='cek'?900:250):BOSTA);
    }
    async function yap(fazla=false){
      if(kilit||adim==='son')return;
      kilit=true;goster();clearTimeout(sozBekle);const bu=++tur;
      const devam=()=>canli()&&tur===bu;
      if(adim==='cek'){
        ses('e-vuu');await devamEt('pull');
        if(!devam())return;
        if(fazla){
          await oynat('roll');if(!devam())return;
          ses('e-pat');await bekle(420);if(!devam())return;
          // kavanoz Kino'nun patisine geçer: şaşırır, çeker, çeker, kurtulur
          poz('kino',0);void konus('kb-yapis');await bekle(520);if(!devam())return;
          await oynat('kino',[1,2,2,1,2,2]);if(!devam())return;
          ses('e-pof');poz('kino',3);await bekle(620);if(!devam())return;
          // Arda dayanamaz, kurabiyeye yine uzanır; patisi yine sıkışır
          ses('e-vuu');await oynat('free',[2,1,0]);if(!devam())return;
          await oynat('laugh',[3,0]);if(!devam())return;
          ses('e-tik');
        }else{await bekle(180);if(devam())await oynat('pull',[2,1]);}
        if(devam())gec('kopuk');
      }else if(adim==='kopuk'){
        const anim=arac.animate([{left:'29%',top:'64%'}],{duration:250,fill:'forwards'});
        await anim.finished;if(!devam())return;
        ses('e-pof');balon.hidden=false;anim.cancel();arac.hidden=true;
        await bekle(230);if(devam())gec('cevir');
      }else if(adim==='cevir'){
        ses('e-vuu');await devamEt('turn');
        if(devam())await oynat('turn',[2,1,0,1]);
        if(devam())gec('gidik');
      }else if(adim==='gidik'){
        ses('e-hihi');await devamEt('laugh');if(devam())await oynat('laugh',[2,1,2,3]);if(devam())gec('birak');
      }else{
        await oynat('free',[0,1]);if(!devam())return;
        ses('e-pof');await oynat('free',[2,3]);if(!devam())return;
        gec('son');ses('e-cin');
        if(secenek.bitince)secenek.bitince();else tekrar.hidden=false;
        // oda gelene dek sevincini sürdürür, son karede donup kalmaz
        for(const i of [2,3,2,3]){await bekle(230);if(!canli()||adim!=='son')return;poz('free',i);}
      }
    }
    function nokta(e:PointerEvent){
      const r=alan.getBoundingClientRect();
      return {x:(e.clientX-r.left)*100/r.width,y:(e.clientY-r.top)*100/r.height};
    }
    /** yanlış yere dokunuş: Kino ya da Mila gülüverir; sabun onlara değerse üstlerinde köpük kabarır */
    function sakala(p:Konum,sabunlu:boolean){
      const kinoda=p.x>68&&p.x<98&&p.y>28&&p.y<79, miladan=p.x>36&&p.x<57&&p.y>16&&p.y<48;
      if(!kinoda&&!miladan)return;
      const bu=tur;
      if(kinoda)doktor.src=gul;else kedi.src=gulen;
      if(kinoda&&sabunlu)void konus('k-kopuk-kino-2');else ses('e-hihi');
      if(sabunlu){Object.assign(balon.style,{left:p.x+'%',top:p.y+'%'});balon.hidden=false;ses('e-pof');}
      setTimeout(()=>{
        if(!canli())return;
        balon.style.removeProperty('left');balon.style.removeProperty('top');
        if(tur!==bu)return;
        if(sabunlu)balon.hidden=true;
        doktor.src=kino;kedi.src=mila;
      },1300);
    }
    alan.onpointerdown=e=>{
      if(kilit||adim==='son'||parmak!==null||!e.isPrimary||e.button!==0)return;
      const p=nokta(e),[x,y,w,h]=hedefler[adim];
      if(Math.abs(p.x-x)>w/2||Math.abs(p.y-y)>h/2){sakala(p,false);goster(0);return;}
      parmak=e.pointerId;alan.setPointerCapture(parmak);bas=son=p;yon=donus=yol=0;goster();
    };
    alan.onpointermove=e=>{
      if(e.pointerId!==parmak)return;
      const p=nokta(e),dx=p.x-bas.x,dy=p.y-bas.y;
      yol+=Math.hypot(p.x-son.x,(p.y-son.y)*.56);
      if(adim==='cek')izle('pull',Math.min(3,Math.floor(Math.abs(dx)/4)));
      if(adim==='kopuk')Object.assign(arac.style,{left:p.x+'%',top:p.y+'%'});
      if(adim==='cevir'){
        const sapma=dx+dy*.55;
        const yeni=Math.abs(sapma)>3?Math.sign(sapma):0;
        if(yeni&&yeni!==yon){if(yon)donus++;yon=yeni;ses('e-tik');}
        izle('turn',sapma>4?0:sapma>0?1:sapma>-4?2:3);
      }
      if(adim==='gidik')izle('laugh',Math.min(3,Math.floor(yol/5)));
      son=p;
    };
    function bitir(e:PointerEvent,iptal:boolean){
      if(e.pointerId!==parmak)return;parmak=null;
      const p=nokta(e),dx=Math.abs(p.x-bas.x);
      const tik=yol<2&&dx<2&&Math.abs(p.y-bas.y)<4;
      const uygun=adim==='cek'?dx>4:adim==='kopuk'?Math.hypot(p.x-29,(p.y-64)*.56)<(yas==='2-3'?16:12):
        adim==='cevir'?donus>0:adim==='gidik'?yol>7:dx<12;
      if(iptal||(!tik&&!uygun)){gec(adim);if(!iptal&&adim==='kopuk')sakala(p,true);return;}
      void yap(dx>22);
    }
    alan.onpointerup=e=>bitir(e,false);alan.onpointercancel=alan.onlostpointercapture=e=>bitir(e,true);
    hedef.onclick=e=>{if(e.detail===0&&parmak===null)void yap();};
    gec('cek');kok.dataset.durum='hazir';
  }
}
