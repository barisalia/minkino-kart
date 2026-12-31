// Tek çiçek çiziminden yaprak, çanak, taç ve saksının boya alanlarını oku.
// Aynı alan hem parmağın değdiği noktayı hem boyanın kaplayacağı bölgeyi verir.
import { cevir } from '../../../src/dil/tercih';
import { ANA_RENKLER, karistir, type AnaRenk } from '../deney-mantik';
import { coz, parca, resimGoster, yer } from './cizimler';
import { ad, damla, K, type Pigment } from './renk-boya';
import { AZ_HAREKET, bekle, bosta, dokunSec, fonNoktasi, kaydir, zipla, type Sahne } from './sahne';
import { efekt } from './ses';

import { BOLGE, type Bolge, KAYIT, onceki, cicekKur } from '../cicek';
import { sayfaAdresi } from '../../../src/kabuk/sayfa';
import geriAl from '../../../assets/ortak/dugme/geri-al.webp?url';
import bahce from '../../../assets/deney/su-bahcesi/bahce-dugme.webp';

export async function resimHazirla(s:Sahne, gereken:readonly Bolge[]){
  void coz(bahce);void coz(geriAl);
  const pano=yer(document.createElement('div'),K(1332,676,190,216));
  pano.className='rk-resim';
  const {kagit,bolgeler,renkler,renklendir}=await cicekKur(gereken);
  const {width:w,height:h}=kagit;
  const yenile=()=>{
    renklendir();
    pano.dataset.boya=BOLGE.map(b=>renkler[b]||'-').join(',');
  };
  yenile();
  pano.append(kagit);
  if(s.canli())s.kok.append(pano);
  async function tamamla(b:Bolge,bas={x:838,y:720}){
    if(!s.canli())return;
    const d=yer(damla(b),K(bas.x-31,bas.y-41,62,82));
    s.kok.append(d);
    await kaydir(d,bas,{x:1430,y:656+[139,66,29,181][BOLGE.indexOf(b)]},530,160);
    d.remove();
    if(!s.canli())return;
    renkler[b]=b;yenile();zipla(pano);efekt('pirilti',.5);
    await bekle(220);
  }
  function serbest(){
    if(!s.canli())return;
    pano.classList.add('rk-buyut');
    yer(pano,K(651,125,378,495));
    kagit.setAttribute('role','img');
    kagit.setAttribute('aria-label',cevir('Çiçeğini boya','Paint your flower'));
    const eski=onceki();
    if(eski){Object.assign(renkler,eski);yenile();}
    const yetistir=yer(document.createElement('button'),K(1320,675,205,203));
    yetistir.className='cm-parca rk-bahce';
    yetistir.setAttribute('aria-label',cevir('Çiçeğini Su Bahçesi’nde yetiştir','Grow your flower in the Water Garden'));
    const simge=new Image();resimGoster(simge,bahce);simge.alt='';simge.draggable=false;
    yetistir.append(simge);s.kok.append(yetistir);
    dokunSec(yetistir,()=>{
      try{localStorage.setItem(KAYIT,JSON.stringify(renkler));}catch{/* Kayıt kapalıysa normal bahçe açılır. */}
      const p=new URLSearchParams(location.search);
      for(const k of ['deney','hal','hizli','bolum','harita'])p.delete(k);
      p.set('ekran','su-bahcesi');p.set('cicek','1');
      location.assign(sayfaAdresi('./?'+p));
    },true);
    const gecmis:(typeof renkler)[]=[];
    const geri=yer(document.createElement('button'),K(137,697,149,136));
    geri.className='cm-parca rk-geri-al';geri.disabled=true;
    geri.setAttribute('aria-label',cevir('Son boyamayı geri al','Undo last color'));
    const ok=new Image();ok.src=geriAl;ok.alt='';ok.draggable=false;
    geri.append(ok);s.kok.append(geri);
    function kaydet(){
      yenile();geri.disabled=!gecmis.length;
      try{localStorage.setItem(KAYIT,JSON.stringify(renkler));}catch{/* Bu turda kalır. */}
    }
    dokunSec(geri,()=>{
      const eski=gecmis.pop();
      if(!eski)return;
      Object.assign(renkler,eski);kaydet();efekt('tik');zipla(geri);
    });
    let secim:Pigment='yesil';
    const kullanim:AnaRenk[]=[];
    const palette=document.createElement('div');
    palette.className='rk-palet';
    s.kok.append(palette);
    const karisim=yer(document.createElement('button'),K(992,650,218,219));
    karisim.className='cm-parca rk-kase';
    karisim.type='button';
    karisim.setAttribute('aria-label',cevir('Boyanı çiçeğe taşı','Drag your paint to the flower'));
    s.kok.append(karisim);
    const boyalar:HTMLButtonElement[]=[];
    function sec(r:Pigment){
      secim=r;
      boyalar.forEach(b=>b.setAttribute('aria-pressed',String(kullanim.includes(b.dataset.renk as AnaRenk))));
      karisim.replaceChildren(damla(r));
      // Sonuçla birlikte içine giren boyaları da göster. Önceki birincil renkler kaybolmasın.
      if(kullanim.length>=2){
        const icerik=document.createElement('span');
        icerik.className='rk-icerik';
        icerik.setAttribute('aria-hidden','true');
        icerik.append(...kullanim.map(damla));
        karisim.append(icerik);
      }
      karisim.setAttribute('aria-label',cevir(
        (kullanim.length>1?kullanim.map(ad).join(' + ')+' = ':'')+ad(r)+'. Boyanı çiçeğe taşı',
        (kullanim.length>1?kullanim.map(ad).join(' + ')+' = ':'')+ad(r)+'. Drag your paint to the flower'));
      karisim.dataset.renk=r;
      zipla(karisim);
    }
    ANA_RENKLER.forEach((r,i)=>{
      const b=yer(document.createElement('button'),K(359+201*i,672,172,172));
      b.type='button';
      b.className='cm-parca rk-pal-renk';b.dataset.renk=r;
      b.setAttribute('aria-label',ad(r));b.append(damla(r));palette.append(b);boyalar.push(b);
      tasi(b,()=>r,(suruklendi)=>{
        if(kullanim.length===3||kullanim.includes(r))kullanim.length=0;
        kullanim.push(r);
        const [a,c]=kullanim;
        sec(kullanim.length===3?'kahve':c?karistir(a,c)??a:a);
        if(suruklendi||AZ_HAREKET){efekt('blup');return;}
        const iz=yer(damla(r),K(401+201*i,681,88,115));
        iz.classList.add('rk-boya-izi');s.kok.append(iz);
        void kaydir(iz,{x:445+201*i,y:744},{x:1101,y:748},300,102).finally(()=>iz.remove());
        efekt('blup');
      });
    });
    sec(secim);
    tasi(karisim,()=>secim,()=>{kullanim.length=0;sec(secim);yardim();efekt('tik');});
    let pati:HTMLElement|undefined;
    function yardim(){
      if(parmak!==-1||s.kok.querySelector('.rk-tasinan'))return;
      pati?.remove();
      const el=pati=yer(parca('th-ipucu','rk-pati'),K(1068,720,109,113));
      s.kok.append(el);
      void kaydir(el,{x:1122,y:776},{x:886,y:315},AZ_HAREKET?1:1480,24)
        .then(()=>bekle(760)).then(()=>el.remove());
    }
    bosta(s.kok,yardim);
    s.kok.addEventListener('pointerdown',()=>pati?.remove(),{signal:s.sinyal});
    // Küçük parmaklar bir kez dokunup seçebilir veya boyayı kâğıda kadar götürebilir.
    // İptal ve kâğıt dışına bırakma karışımı ya da resmi değiştirmez.
    function tasi(el:HTMLButtonElement,boya:()=>Pigment,tik:(suruklendi:boolean)=>void){
      function kasede(e:PointerEvent){
        if(el===karisim)return false;
        const b=karisim.getBoundingClientRect();
        return Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)<=b.width*.59;
      }
      let bas:PointerEvent|undefined,iz:HTMLElement|undefined;
      el.onpointerdown=e=>{
        if(!e.isPrimary||bas)return;
        e.preventDefault();bas=e;
        el.setPointerCapture(e.pointerId);
      };
      el.onpointermove=e=>{
        if(e.pointerId!==bas?.pointerId||!bas)return;
        if(!iz){
          if(Math.hypot(e.clientX-bas.clientX,e.clientY-bas.clientY)<9)return;
          iz=yer(damla(boya()),K(0,0,106,130));iz.classList.add('rk-tasinan');s.kok.append(iz);
        }
        const p=fonNoktasi(s.kok,e);
        iz.style.left=(p.x/1672*100)+'%';iz.style.top=(p.y/941*100)+'%';
        pano.classList.toggle('rk-yakin',!!bolgeBul(e));
        karisim.classList.toggle('rk-dok',kasede(e));
      };
      function bitir(e:PointerEvent){
        if(e.pointerId!==bas?.pointerId||!bas)return;
        const dokunma=Math.hypot(e.clientX-bas.clientX,e.clientY-bas.clientY)<12;
        bas=undefined;pano.classList.remove('rk-yakin');karisim.classList.remove('rk-dok');
        const suruklendi=!!iz;iz?.remove();iz=undefined;
        if(e.type!=='pointerup')return;
        if(!suruklendi&&dokunma)tik(false);
        else if(kasede(e))tik(true);
        else if(bolgeBul(e)){
          const once={...renkler};
          secim=boya();uygula(e);tamam(once);
          kullanim.length=0;sec(secim);
        }
      }
      el.onpointerup=el.onpointercancel=el.onlostpointercapture=bitir;
      el.onclick=e=>{if(!e.detail)tik(false);};
    }
    function bolgeBul(e:PointerEvent){
      const box=kagit.getBoundingClientRect();
      const x=(e.clientX-box.left)*w/box.width,y=(e.clientY-box.top)*h/box.height;
      if(x<0||y<0||x>=w||y>=h)return;
      return BOLGE[bolgeler[Math.floor(y)*w+Math.floor(x)]-1];
    }
    function uygula(e:PointerEvent){
      const b=bolgeBul(e);
      if(!b)return;
      if(renkler[b]===secim){
        if(kullanim.length){kullanim.length=0;sec(secim);efekt('sip',.4);}
        return;
      }
      renkler[b]=secim;yenile();efekt('sip');
    }
    function tamam(once:typeof renkler){
      if(BOLGE.every(b=>once[b]===renkler[b]))return;
      if(gecmis.length>=40)gecmis.shift();
      gecmis.push(once);kaydet();
      if(!yetistir.dataset.ilk){yetistir.dataset.ilk='1';zipla(yetistir);}
      kullanim.length=0;sec(secim);
    }
    // Bir parmak hareketi bir geri alma adımı. Sistem iptal ederse diske yazma.
    let parmak=-1,baslangic={...renkler};
    kagit.onpointerdown=e=>{
      if(!e.isPrimary)return;
      baslangic={...renkler};parmak=e.pointerId;kagit.setPointerCapture(parmak);uygula(e);
    };
    kagit.onpointermove=e=>{if(e.pointerId===parmak)uygula(e);};
    kagit.onpointerup=kagit.onpointercancel=kagit.onlostpointercapture=e=>{
      if(e.pointerId!==parmak)return;
      parmak=-1;
      if(e.type==='pointerup')tamam(baslangic);
      else {Object.assign(renkler,baslangic);yenile();}
    };
  }
  return {pano,tamamla,serbest};
}
export type Resim=Awaited<ReturnType<typeof resimHazirla>>;
