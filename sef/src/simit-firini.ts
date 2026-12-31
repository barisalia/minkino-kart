import rehber from './simit-replikleri.json';
import {h} from '../../src/ui/dom';
import {efekt} from '../../src/audio/efekt';
import {ikon,dugme} from './gorsel';
import {kaplamaResmi,hamuruGoster,hamurUcu,simitBirlesimi,simitResmi,simitSunumu,sicakSimit} from './simit-gorseli';
import {yeniSimit,simitOku,simitFisleri,simitRengi,kaplamaAdi,type SimitTaslak,type SimitFisi,type Tohum} from './simit-tarifi';
import './simit-firini.css';
import {pisirmeSaati} from './pisirme-saati';
import {menuYasiOku} from '../../src/engine/menu-yas';
import {hareket,jest,merkez,salla,zaman} from './hareket';
import {hareketRehberi} from './rehber';
import {misafirResmi} from './misafir';
import type {SiparisMisafiri} from './restoran-karakterleri';
import eldiven from '../../assets/sef/bahce-ekmegi/eldiven.webp';
import firinKapa from '../../assets/sef/bahce-ekmegi/kapak.webp';
import buhar from '../../assets/sef/bahce-ekmegi/sicak.webp';

interface Ayarlar {misafir:SiparisMisafiri;taslak?:SimitTaslak;kaydet:(t:SimitTaslak)=>void;teslim:(t:SimitTaslak)=>void;geri:()=>void;sesli:()=>boolean;soyle:(cumle:string)=>void}
export function simitFirini(id:SimitFisi,a:Ayarlar){
  const t=simitOku(a.taslak)??yeniSimit(),istek=simitFisleri[id];
  const sahne=h('section.simit-atolye',{'aria-label':'Simit fırını'});
  const minik=(menuYasiOku()??4)<=3;
  sahne.addEventListener('pointerdown',e=>{if(!e.isPrimary){e.preventDefault();e.stopImmediatePropagation();}},true);
  const geri=dugme('Sipariş tepsisine dön','simit-tus simit-geri',ikon('geri'));
  const dinle=dugme('Bu adımı dinle','simit-tus simit-geri simit-dinle',ikon('hoparlor'));
  dinle.hidden=!a.sesli();dinle.onclick=()=>a.soyle(t.evre==='kapla'&&t.yarili&&!t.kaplama?(t.ilkYari?rehber['sag-yari']:rehber['sol-yari']):rehber[t.evre]);
  const fis=h('div.simit-fis',{'aria-label':'Sipariş'},misafirResmi(a.misafir,'istek'),simitSunumu(istek.kaplama,istek.renk));
  if(istek.kaplama==='susam'||istek.kaplama==='hashas')fis.append(kaplamaResmi(istek.kaplama));
  const alan=h('div.simit-alan');
  const alt=h('div.simit-alt');
  sahne.append(geri,dinle,fis,alan,alt);
  const saat=pisirmeSaati();
  let bitmis=false,acik=false,mesgul=false;
  // İki renkli siparişte yarılar baştan ayrıdır; çocuk ayrı bir düğme aramaz.
  if(istek.kaplama==='karisik'&&!t.kaplama)t.yarili=true;else if(istek.kaplama!=='karisik')t.yarili=false;
  const istenen=():Tohum|'sade'=>istek.kaplama==='karisik'?(t.ilkYari==='susam'?'hashas':'susam'):istek.kaplama;
  /** Bekleyen çocuğa tek hedefi gösterir. */
  const isaret=hareketRehberi(sahne,()=>{
    const q=(s:string)=>sahne.querySelector<HTMLElement>(s);
    if(t.evre==='uzat'){const b=q('.simit-yuvarla');if(!b)return [];const r=b.getBoundingClientRect(),y=r.y+r.height/2;return [{x:r.x+r.width*.25,y},{x:r.x+r.width*.75,y}];}
    if(t.evre==='bagla'){const b=q('.simit-ucu:not([data-bagli=true])'),u=q('.simit-hedef');return b&&u?[merkez(b),merkez(u)]:[];}
    if(t.evre==='kapla'){const s=q('.simit-batir'),k=q('.simit-kap[data-kaplama="'+istenen()+'"]');if(!s||!k||t.kaplama)return [];const m=merkez(s);return [{x:m.x,y:m.y+s.getBoundingClientRect().height*.36},merkez(k)];}
    const e=q('.simit-eldivenle'),s=q('.simit-firinda');return e&&s&&simitRengi(t.isi)!=='acik'?[merkez(e),merkez(s)]:[];
  },()=>!mesgul&&!bitmis);
  const ses=(fn:()=>void)=>{if(a.sesli())fn();};
  const yaz=()=>a.kaydet({...t});
  const gec=(evre:SimitTaslak['evre'])=>{t.evre=evre;yaz();ciz();};
  const dur=()=>{acik=false;saat.dur();};
  geri.onclick=()=>{dur();isaret.kapat();yaz();a.geri();};
  function tezgah(){
    const el=h('canvas.simit-hamur',{width:680,height:430,'aria-hidden':true});
    const raf=h('div.simit-sekillendir');raf.append(el);alan.append(raf);
    const uclar=new Map<-1|1,HTMLButtonElement>();
    const birlesim=h('span.simit-hedef.sef-halka.sef-sirada',{'aria-hidden':true});
    let yogur:HTMLButtonElement|undefined;
    const cizHamur=()=>{
      hamuruGoster(t,el);
      for(const [yon,b] of uclar){const p=hamurUcu(yon,t);b.style.left=p.x+'%';b.style.top=p.y+'%';b.dataset.bagli=String((yon===-1?t.sol:t.sag)>=1);}
      if(yogur)yogur.style.width=(32+46*t.uzunluk)+'%';
    };
    const bitis=()=>{
      yaz();
      if(t.evre==='uzat'&&t.uzunluk>=1){ses(efekt.dogru);gec('bagla');}
      else if(t.evre==='bagla'&&t.sol===1&&t.sag===1){ses(efekt.pof);gec('kapla');}
    };
    function parmak(b:HTMLButtonElement,yon?:-1|1){
      let bas:{x:number;y:number;son:number;ilk:number;w:number;h:number;id:number;mesafe:number}|undefined;
      const arttir=(ilk:number,oran:number)=>{
        const son=Math.min(1,ilk+oran);
        if(!yon)t.uzunluk=son;
        else if(yon===-1)t.sol=son;else t.sag=son;
      };
      // Küçük bir dokunuşta da yönü çizimde göster. Her basış aynı hamurdan devam eder.
      const dokun=(ilk:number)=>{
        const pay=yon?1:(minik?.5:.34);
        const baslangic=performance.now(),sure=zaman(295);
        raf.inert=true;
        function ilerle(an:number){
          if(!raf.isConnected)return;
          const u=Math.max(0,Math.min(1,(an-baslangic)/sure));
          arttir(ilk,pay*u*(2-u));cizHamur();
          if(u<1)requestAnimationFrame(ilerle);
          else{raf.inert=false;ses(efekt.secim);bitis();}
        }
        requestAnimationFrame(ilerle);
      };
      b.onpointerdown=e=>{
        if(bas||!e.isPrimary||e.button!==0||b.dataset.bagli==='true')return;
        const r=raf.getBoundingClientRect();
        bas={x:e.clientX,y:e.clientY,son:e.clientX,ilk:!yon?t.uzunluk:yon===-1?t.sol:t.sag,w:r.width,h:r.height,id:e.pointerId,mesafe:0};
        b.setPointerCapture(e.pointerId);
      };
      b.onpointermove=e=>{
        if(!bas||bas.id!==e.pointerId)return;
        bas.mesafe=Math.max(bas.mesafe,Math.hypot(e.clientX-bas.x,e.clientY-bas.y));
        if(!yon){const mesafe=Math.abs(e.clientX-bas.son);bas.son=e.clientX;t.uzunluk=Math.min(1,t.uzunluk+mesafe/(bas.w*(minik?.4:.6)));}
        else{
          const dx=(e.clientX-bas.x)/bas.w*100,dy=(e.clientY-bas.y)/bas.h*100;
          const oran=Math.min(1,Math.max(0,bas.ilk+(dx*(-yon*38)+dy*(-30))/(38*38+30*30)));
          const son=oran>.92?1:oran;if(yon===-1)t.sol=son;else t.sag=son;
        }
        cizHamur();
      };
      b.onpointerup=e=>{
        if(!bas||e.pointerId!==bas.id)return;
        const ilk=bas;bas=undefined;
        if(ilk.mesafe<8)dokun(ilk.ilk);else bitis();
      };
      b.onpointercancel=b.onlostpointercapture=e=>{
        if(!bas||e.pointerId!==bas.id)return;
        arttir(bas.ilk,0);bas=undefined;cizHamur();
      };
      b.onclick=e=>{
        if(e.detail===0&&!bas&&b.dataset.bagli!=='true'&&!raf.inert)dokun(!yon?t.uzunluk:yon===-1?t.sol:t.sag);
      };
      b.onkeydown=e=>{
        if(!['ArrowLeft','ArrowRight','ArrowUp','Enter',' '].includes(e.key))return;
        e.preventDefault();
        if(!yon)t.uzunluk=Math.min(1,t.uzunluk+.26);
        else if(yon===-1)t.sol=Math.min(1,t.sol+.34);else t.sag=Math.min(1,t.sag+.34);
        cizHamur();bitis();
      };
    }
    if(t.evre==='uzat'){
      yogur=dugme('Hamuru sağa sola yuvarla','simit-yuvarla');parmak(yogur);raf.append(yogur);
    }else{
      raf.append(birlesim);birlesim.style.left=simitBirlesimi.x+'%';birlesim.style.top=simitBirlesimi.y+'%';
      for(const yon of [-1,1] as const){
        const b=dugme((yon===-1?'Sol':'Sağ')+' hamur ucunu birleştir','simit-ucu');
        b.dataset.yon=String(yon);uclar.set(yon,b);parmak(b,yon);raf.append(b);
      }
    }
    cizHamur();
  }
  function kapla(){
    const dokun=(b:HTMLButtonElement,fn:()=>void)=>jest(b,{birak:(_p,_ilk,tik)=>{if(tik)fn();},klavye:fn});
    const halka=simitSunumu(t.kaplama??'sade','acik',t.ilkYari);
    halka.classList.add('simit-buyuk');halka.hidden=!t.kaplama;
    const ham=simitResmi('simit-cigi');ham.className='simit-halka-hamuru';ham.hidden=!!t.kaplama||!!t.ilkYari;
    const surukle=dugme('Simidi kaplama kabına batır','simit-batir',ham,halka);
    if(t.yarili&&!t.kaplama){
      surukle.dataset.yari=t.ilkYari?'sag':'sol';
      if(t.ilkYari){
        const taban=simitResmi('simit-cigi');
        const yarim=h('span.simit-yarim-onizleme',{},taban);
        for(let i=0;i<8;i++){
          const a=Math.PI*(.5+(i+.5)/8);
          for(let j=0;j<2;j++){
            const tane=simitResmi(t.ilkYari+'-tanesi');
            tane.style.left=50+Math.cos(a+j*.10)*(36+j*4)+'%';
            tane.style.top=50+Math.sin(a+j*.10)*(36+j*4)+'%';
            tane.style.rotate=(j*35+i*45)+'deg';yarim.append(tane);
          }
        }
        surukle.append(yarim);
      }
      surukle.setAttribute('aria-label',(t.ilkYari?'Sağ':'Sol')+' yarıyı seçtiğin kaba batır');
    }
    alan.append(surukle);
    function bula(k:Tohum|'sade'){
      if(mesgul||t.kaplama)return;
      // Yalnız bir yarısı bulanmış simidin öbür yarısı sade kalamaz: öyle bir simit çizimi yok.
      if(k==='sade'&&t.ilkYari){ses(efekt.dokunma);const b=alt.querySelector('[data-kaplama=sade]');if(b)salla(b,fis);return;}
      const bolge=t.yarili?(t.ilkYari?'sag':'sol'):'tam';
      if(t.yarili&&k!=='sade'){
        if(!t.ilkYari){t.ilkYari=k;if(a.sesli())a.soyle(rehber['sag-yari']);}
        else{t.kaplama=t.ilkYari===k?k:'karisik';t.yarili=false;}
      }else{
        t.kaplama=k;delete t.ilkYari;t.yarili=false;
      }
      ses(efekt.pof);yaz();ciz();
      if(k!=='sade')serp(k,bolge);
      if(!matchMedia('(prefers-reduced-motion:reduce)').matches)alan.querySelector('.simit-buyuk')?.animate(
        [{transform:'scale(.91) rotate(-11deg)'},{transform:'scale(1) rotate(0)'}],{duration:250});
      if(t.kaplama){mesgul=true;setTimeout(()=>{mesgul=false;if(sahne.isConnected&&t.evre==='kapla')gec('firin');},zaman(950));}
    }
    let bas:{x:number;y:number;id:number}|undefined;
    const temizle=()=>{bas=undefined;surukle.style.transform='';for(const b of alt.querySelectorAll('.simit-kap'))b.removeAttribute('data-ustunde');};
    const hedef=(x:number,y:number)=>document.elementsFromPoint(x,y).find(e=>e instanceof HTMLButtonElement&&e.classList.contains('simit-kap')) as HTMLButtonElement|undefined;
    surukle.onpointerdown=e=>{if(bas||e.button!==0||!e.isPrimary)return;bas={x:e.clientX,y:e.clientY,id:e.pointerId};surukle.setPointerCapture(e.pointerId);};
    surukle.onpointermove=e=>{
      if(!bas||e.pointerId!==bas.id)return;
      const x=e.clientX-bas.x,y=e.clientY-bas.y;
      surukle.style.transform='translate('+x+'px,'+y+'px) scale(.82)';
      const sec=hedef(e.clientX,e.clientY);for(const b of alt.querySelectorAll('.simit-kap'))b.toggleAttribute('data-ustunde',b===sec);
    };
    surukle.onpointerup=e=>{if(!bas||e.pointerId!==bas.id)return;const sec=hedef(e.clientX,e.clientY)?.dataset.kaplama;temizle();if(sec==='sade'||sec==='susam'||sec==='hashas')bula(sec);else{const b=alt.querySelector('[data-kaplama="'+istenen()+'"]');if(b&&!t.kaplama)salla(b);}};
    surukle.onpointercancel=surukle.onlostpointercapture=e=>{if(e.pointerId===bas?.id)temizle();};
    surukle.onclick=e=>{if(e.detail===0)(alt.querySelector('.simit-kap') as HTMLButtonElement)?.focus();};
    for(const k of ['sade','susam','hashas'] as const){
      const b=dugme(k==='sade'?'Simidi sade bırak':kaplamaAdi[k]+'a bula','simit-kap',kaplamaResmi(k));b.dataset.kaplama=k;
dokun(b,()=>bula(k));alt.append(b);
    }
    if(t.kaplama&&!mesgul){mesgul=true;setTimeout(()=>{mesgul=false;if(sahne.isConnected&&t.evre==='kapla')gec('firin');},zaman(700));}
  }
  function serp(tohum:Tohum,bolge:'sag'|'sol'|'tam'){
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    const halka=alan.querySelector<HTMLElement>('.simit-yarim-onizleme,.simit-batir>.simit-buyuk:not([hidden])');
    const kap=alt.querySelector<HTMLElement>('[data-kaplama="'+tohum+'"]');
    if(!halka||!kap)return;
    const r=halka.getBoundingClientRect(),s=sahne.getBoundingClientRect(),k=kap.getBoundingClientRect();
    const yaricap=Math.min(r.width,r.height)*.38;
    const n=bolge==='tam'?14:8;
    for(let i=0;i<n;i++){
      const aci=(bolge==='sol'?.5:-.5)*Math.PI+(i+.5)/n*(bolge==='tam'?2:1)*Math.PI;
      const tane=simitResmi(tohum+'-tanesi');tane.className='simit-tane';
      const dx=r.left+r.width/2+Math.cos(aci)*yaricap-k.left-k.width/2;
      const dy=r.top+r.height/2+Math.sin(aci)*yaricap-k.top-k.height/2;
      tane.style.left=(k.left+k.width/2-s.left)+'px';tane.style.top=(k.top+k.height/2-s.top)+'px';
      sahne.append(tane);
      const a=tane.animate([
        {transform:'translate(0,0)',opacity:0},
        {transform:'translate('+dx*.52+'px,'+(dy*.68-yaricap*.55)+'px) rotate(85deg)',opacity:1,offset:.49},
        {transform:'translate('+dx+'px,'+dy+'px) rotate(165deg) scale(.7)',opacity:1,offset:.91},
        {transform:'translate('+dx+'px,'+dy+'px) rotate(175deg) scale(.45)',opacity:0}
      ],{duration:zaman(435),delay:zaman((i*37)%205),fill:'both',easing:'ease-in-out'});
      a.onfinish=()=>tane.remove();
    }
  }
  function firin(){
    const ekmek=sicakSimit(t);ekmek.classList.add('simit-firinda');alan.append(ekmek);
    const kapak=h('img.simit-firin-kapagi',{src:firinKapa,alt:''});
    alan.append(kapak);
    // Eldiven baştan oradadır: çiğken de, koyulaşınca da alınır. Altın renginde kapak kendiliğinden açılır.
    const son=8200;let once=simitRengi(t.isi);
    const boya=()=>{const renk=simitRengi(t.isi);ekmek.dataset.renk=renk;if(once!==renk)ses(efekt.tink);once=renk;};
    const eldivenGelsin=()=>{
      if(alt.firstChild)return;
      const b=dugme('Simidi fırından çıkar','simit-eldivenle',h('img',{src:eldiven,alt:'',draggable:false}));
      const al=()=>{if(mesgul)return;mesgul=true;dur();yaz();kapak.classList.remove('kapandi');ses(efekt.cevir);const x=merkez(ekmek),y=merkez(b);
        void hareket(b,[{translate:'0 0'},{translate:(x.x-y.x)+'px '+(x.y-y.y)+'px'}],380).then(()=>{mesgul=false;if(sahne.isConnected)gec('sun');});};
      jest(b,{birak:()=>al(),klavye:al});alt.append(b);void hareket(b,[{scale:'.6',opacity:0},{scale:'1.08'},{scale:'1'}],320);isaret.planla();
    };
    boya();
    if(t.isi>=son){eldivenGelsin();return;}
    setTimeout(()=>{
      if(!ekmek.isConnected||acik)return;
      acik=true;ses(efekt.cevir);kapak.classList.toggle('kapandi',simitRengi(t.isi)==='acik');eldivenGelsin();
      let kayit=t.isi;
      saat.baslat(gecen=>{
        // Altın rengi, el çocuğa yolu gösterecek kadar uzun sürer.
        t.isi=Math.min(son,t.isi+gecen*(simitRengi(t.isi)==='altin'?.42:1));boya();
        if(simitRengi(t.isi)!=='acik')kapak.classList.remove('kapandi');
        if(t.isi-kayit>=350||t.isi===son){yaz();kayit=t.isi;}
        if(t.isi===son)acik=false;
        return t.isi<son;
      },yaz);
    },zaman(650));
  }
  function ciz(){
    sahne.dataset.evre=t.evre;alan.replaceChildren();alt.replaceChildren();
    if(t.evre==='uzat'||t.evre==='bagla')tezgah();
    else if(t.evre==='kapla')kapla();
    else if(t.evre==='firin')firin();
    else{
      const sicak=sicakSimit(t);sicak.classList.add('simit-buyuk');alan.append(sicak);
      if(t.isi>0)alan.append(h('img.simit-buhar',{src:buhar,alt:''}));
      ses(efekt.dogru);
      setTimeout(()=>{if(bitmis||!sahne.isConnected)return;bitmis=true;isaret.kapat();a.teslim({...t});},zaman(1200));
    }
    isaret.planla();
  }
  ciz();return {sahne,temizle:()=>{isaret.kapat();saat.temizle();}};
}
