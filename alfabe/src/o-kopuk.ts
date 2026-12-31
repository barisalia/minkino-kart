import './o-kopuk.css';
import { dokunDaveti } from '../../hazirlik/src/parlat';
import { elGoster, elSakla } from './ipucu-eli';
import { finalSesi } from './final-ses';
import { kucukGrup } from './yas-grubu';
import { oIziOku, ucuTasi, type KopukIzi, type Uc } from './o-kopuk-iz';

const dosyalar=import.meta.glob<string>('../../assets/alfabe/kopuk/*.webp',{eager:true,query:'?url',import:'default'});
const adres=(id:string)=>dosyalar['../../assets/alfabe/kopuk/'+id+'.webp'];
const sinir=(p:number)=>Math.min(1,Math.max(0,p));
const yumusak=(p:number)=>sinir(p)**2*(3-2*sinir(p));
const ara=(a:number,b:number,p:number)=>a+(b-a)*sinir(p);
type Asama='hazirlik'|'damla'|'birlestir'|'zar'|'ufle'|'balon'|'pat'|'biyik';
type Parmak={id:number;uc:Uc;x:number;ilk:KopukIzi;enIleri:number};

export function oKopukKur(alan:HTMLElement, kayit:KopukIzi|undefined, kaydet:(v:KopukIzi)=>void, bitir:()=>void) {
  const sahne=document.createElement('section'), plan=document.createElement('div');
  sahne.className='okp'; plan.className='okp-plan';
  sahne.setAttribute('aria-label','O harfi, Kino’nun köpük bıyığı');
  sahne.setAttribute('data-cila-yok','');
  sahne.append(plan); alan.replaceChildren(sahne);
  let durum:Asama='hazirlik', iz=oIziOku(kayit), tutus:Parmak|undefined;
  let kapali=false, oran=1, hata=0, saat=0, kare=0;
  function asama(ad:Asama) {
    sahne.dataset.asama=durum=ad;
  }
  function resim(ad:string,sira:number,ebeveyn:HTMLElement=plan) {
    const e=new Image(); e.alt=''; e.draggable=false; e.hidden=true;
    e.className='okp-'+ad; e.style.zIndex=String(sira);
    ebeveyn.append(e);
    return e;
  }
  function dugme(ad:string,isim:string,sira:number) {
    const e=document.createElement('button');
    e.type='button'; e.className='okp-'+ad; e.setAttribute('aria-label',isim);
    e.style.zIndex=String(sira); e.disabled=true;
    plan.append(e);
    return e;
  }
  function yer(e:HTMLElement,x:number,y:number,w:number,h:number) {
    Object.assign(e.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  }
  function goster(e:HTMLImageElement,ad:string,x:number,y:number,w:number,h:number) {
    if(e.dataset.poz!==ad) { e.src=adres(ad); e.dataset.poz=ad; }
    yer(e,x,y,w,h); e.hidden=false;
  }
  const gok=resim('gok',0), solCit=resim('sol-cit',0), fon=resim('fon',0), cit=resim('cit',0), cicek=resim('cicek',0), bas=resim('yuz',1);
  const film=resim('zar',3), balon=resim('balon',2), hava=resim('hava',9);
  const pat=resim('pat',15), biyik=resim('biyik',14);
  const halka=dugme('halka','Kino üflesin',6);
  const alt=resim('alt',1,halka), solParca=resim('sol-parca',1,halka), sagParca=resim('sag-parca',1,halka);
  const uclar={sol:dugme('sol','Sol ucu sağa kaydır',5),sag:dugme('sag','Sağ ucu sola kaydır',5)};
  const solUcu=resim('uc',1,uclar.sol), sagUcu=resim('uc',1,uclar.sag);
  const kopuk=resim('kopuk',7), damlalar=[resim('damla',7),resim('damla',7)];
  const butun=[halka,uclar.sol,uclar.sag];
  const cx=970,cy=322,cap=516,r=234,aralik=238;
  const xOf=(p:number)=>cx+(p-.5)*aralik;
  const yOf=(p:number)=>cy-Math.sqrt(r*r-(xOf(p)-cx)**2)+4*(.5-p);
  const acik=()=>iz.sol<iz.sag;
  function birlestir() {
    sahne.dataset.sol=iz.sol.toFixed(3); sahne.dataset.sag=iz.sag.toFixed(3);
    yer(halka,cx-cap/2,cy-cap/2,cap,cap);
    goster(alt,'halka',0,0,cap,cap);
    alt.style.clipPath=acik()?'inset(37% 0 0)':'none';
    for(const yon of ['sol','sag'] as const) {
      const taraf=yon==='sol', p=iz[yon], x=xOf(p), y=yOf(p);
      const parca=taraf?solParca:sagParca;
      const uc=uclar[yon];
      if(acik()) {
        // Kesim çizgisi her uçta yayın teğetine dik kalır.
        const kes=cap/2+(x-cx)*(cap/2)/(cy-y);
        goster(parca,'halka',0,0,cap,cap);
        const kenar=taraf?'0':'100%';
        parca.style.clipPath='polygon('+kenar+' 0,'+kes+'px 0,50% 50%,'+kenar+' 50%)';
        yer(uc,x-25,y-25,50,50);
        goster(taraf?solUcu:sagUcu,'uc',0,0,50,50);
      }
      uc.hidden=parca.hidden=!acik();
      uc.disabled=!acik()||durum!=='birlestir';
    }
    halka.disabled=durum!=='ufle';
    if(acik()) goster(kopuk,'kopuk',1016,447,153,119);
    else kopuk.hidden=true;
  }
  function temizIpucu() {
    elSakla(); clearTimeout(saat);
    for(const e of butun)e.classList.remove('hat-parla');
  }
  function yardim() {
    temizIpucu();
    if(kapali||tutus||!(durum==='birlestir'||durum==='ufle')) return;
    saat=window.setTimeout(()=>{
      if(kapali||tutus) return;
      if(durum==='ufle') elGoster({nereden:halka});
      if(durum==='birlestir') elGoster({nereden:uclar.sol,nereye:uclar.sag});
    },hata?280:kucukGrup?1150:2300);
  }
  function boyut() {
    const w=sahne.clientWidth, h=sahne.clientHeight;
    oran=Math.min(w/1664,h/870);
    if(!oran||!fon.src)return;
    // Geniş telefonda çitin yalnızca boş kenarlarını uzat.
    // Dikey boşlukta ilk 40 piksel gökyüzü devam eder.
    const fazla=Math.max(0,w/oran-1664), sol=fazla*.42, ek=fazla-sol, ust=Math.max(-12,h/oran-940);
    plan.style.transform='translate('+sol*oran+'px,'+ust*oran+'px) scale('+oran+')';
    yer(fon,0,0,1664,940);
    fon.style.clipPath=sol>0?'inset(0 0 0 20px)':'none';
    if(ust>0)goster(gok,'fon',0,-ust,1664,940*(1+ust/40));
    else gok.hidden=true;
    if(ek>0){
      goster(solCit,'fon',-sol,0,1664*(1+sol/20),940);
      solCit.style.clipPath='inset(0 98% 0 0)';
      const k=1+ek/480;
      goster(cit,'fon',970*(1-k),0,1664*k,940);
      cit.style.clipPath='inset(0 0 0 '+970*k+'px)';
      goster(cicek,'fon',ek,0,1664,940);
      cicek.style.clipPath='inset(0 0 0 1450px)';
    }else solCit.hidden=cit.hidden=cicek.hidden=true;
    yardim();
  }
  const ro=new ResizeObserver(boyut);
  ro.observe(sahne);
  const durDavet=dokunDaveti(sahne,()=>durum==='birlestir'?[uclar.sol,uclar.sag]:[halka],{
    ilk:380, ara:1400, dursun:()=>!!tutus||!(durum==='birlestir'||durum==='ufle')
  });
  const ses = finalSesi(alan,'o-kopuk',()=>{
    if(durum==='birlestir') return iz.sol||iz.sag<1?'devam':'birlestir';
    if(durum==='ufle') return 'ufle';
  });
  const { soyle } = ses;
  const acikYonerge = () => durum==='birlestir' && acik();
  // Süre dolarken son poz da bir ekran karesi boyunca görünsün.
  function oynat(ms:number,ciz:(t:number,i:number)=>void=()=>{},adet=1) {
    return new Promise<void>(resolve=>{
      let sure=0,son=performance.now();
      function ak(an:number) {
        if(kapali)return;
        sure+=Math.max(0,Math.min(79,an-son)); son=an;
        const p=sinir(sure/ms);
        ciz(p,Math.min(adet-1,Math.floor(p*adet)));
        if(p===1) resolve(); else kare=requestAnimationFrame(ak);
      }
      ak(son);
    });
  }

  function bekle() {
    asama('birlestir');
    birlestir(); yardim();
  }
  function yonlendir() {
    hata++;
    if(durum==='birlestir') {
      soyle(iz.sol||iz.sag<1?'devam':'birlestir',acikYonerge);
      damlat();
    }
    yardim();
  }
  function tamamla(yeni:KopukIzi) {
    iz=yeni; kaydet(iz); birlestir();
    if(acik()) { yonlendir(); return; }
    temizIpucu();
    void zarOlustur();
  }
  function konum(ev:PointerEvent) {
    const b=plan.getBoundingClientRect();
    return {x:(ev.clientX-b.left)/oran, y:(ev.clientY-b.top)/oran};
  }
  sahne.onpointerdown=ev=>{
    if(durum==='ufle') { yardim();return; }
    if(!ev.isPrimary||ev.button!==0||tutus||durum!=='birlestir') return;
    temizIpucu();
    const {x,y}=konum(ev);
    const uzak=(p:number)=>Math.hypot(x-xOf(p),y-yOf(p));
    const uc:Uc=uzak(iz.sol)<=uzak(iz.sag)?'sol':'sag';
    // İki uç yakınken dahi boşluğun ortasına tek dokunma ilerlemez.
    const tolerans=Math.max(54,20/oran)+(kucukGrup||hata>=2?32:0);
    if(uzak(iz[uc])>tolerans) { yonlendir();return; }
    ev.preventDefault();
    sahne.setPointerCapture(ev.pointerId);
    tutus={uc,id:ev.pointerId,x,ilk:iz,enIleri:0};
  };
  function takip(ev:PointerEvent) {
    if(!tutus||tutus.id!==ev.pointerId)return;
    const {x,y}=konum(ev);
    const {uc,ilk}=tutus;
    const mesafe=(x-tutus.x)/aralik;
    const destek=kucukGrup||hata>=2;
    if(Math.abs(y-yOf(sinir(ilk[uc]+mesafe)))>(destek?143:92)) return;
    const ileri=uc==='sol'?mesafe:-mesafe;
    if(ileri<=tutus.enIleri) return;
    tutus.enIleri=ileri;
    iz=ucuTasi(ilk,uc,mesafe,destek);
    birlestir();
    if(!acik()) { tutus=undefined; tamamla(iz); }
  }
  sahne.onpointermove=takip;
  function birak(ev:PointerEvent) {
    if(ev.type==='pointerup') takip(ev);
    if(!tutus||tutus.id!==ev.pointerId) return;
    tutus=undefined; tamamla(iz);
  }
  sahne.onpointerup=sahne.onpointercancel=sahne.onlostpointercapture=birak;
  for(const uc of ['sol','sag'] as const) {
    uclar[uc].onkeydown=e=>{
      if(tutus||durum!=='birlestir'||e.repeat) return;
      if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft') return;
      e.preventDefault();
      tamamla(ucuTasi(iz,uc,e.key==='ArrowRight'?.2:-.2,kucukGrup));
    };
  }
  halka.onclick=()=>{
    if(kapali||durum!=='ufle')return;
    temizIpucu(); halka.disabled=true;
    void ufur();
  };

  // Referans ölçeği. Başlar sabit burun ve çene noktasına kaydedildi.
  const pozlar=[
    [20,63,748,528],[20,62,748,529],[28,66,752,528],[28,66,752,527],
    [18,72,756,522],[16,65,755,522],[14,61,748,525],[14,61,748,525],
    [18,61,744,520],[9,57,765,526],[8,73,765,502],[8,73,765,500]
  ];
  function yuz(no:number) {
    const [x,y,w,h]=pozlar[no-1];
    goster(bas,'yuz'+no,x,y,w,h);
  }
  function soluk(no:number,genislik:number) {
    yuz(no);
    if(genislik<=0){ hava.hidden=true;return; }
    goster(hava,'puf',576,468-genislik*.23,genislik,genislik*.46);
  }
  let damlaKare=0;
  function durDamla() {
    cancelAnimationFrame(damlaKare);
    damlalar.forEach(d=>d.hidden=true);
  }
  function damlat() {
    durDamla();
    const basla=performance.now();
    function dus(an:number) {
      if(kapali||!acik())return;
      const t=an-basla;
      damlalar.forEach((e,i)=>{
        const p=(t-240*i)/680;
        if(p<0||p>=1){e.hidden=true;return;}
        const w=44*yumusak(p*5)*(1-yumusak((p-.9)*10));
        goster(e,'damla',1090-w/2,547+p*p*331,w,w*1.6);
      });
      if(t<940)damlaKare=requestAnimationFrame(dus);
    }
    damlaKare=requestAnimationFrame(dus);
  }
  async function giris() {
    asama('damla'); birlestir(); soyle('damla');
    await oynat(810,(_,i)=>{
      soluk([1,2,3,4,5,6,7,8,1][i],[0,0,0,67,146,180,140,0,0][i]);
      if(i===4&&!damlaKare) { damlat(); }
    },9);
    await oynat(660);
    bekle(); soyle('birlestir',acikYonerge);
  }
  async function zarOlustur() {
    asama('zar'); durDamla(); soyle('harf');
    yuz(8);
    goster(film,'zar',cx-216,cy-216,432,432);
    await oynat(690,t=>{film.style.clipPath='inset('+100*(1-yumusak(t))+'% 0 0)';});
    await oynat(280);
    await ses.bekle();
    if(kapali)return;
    asama('ufle'); birlestir(); yardim(); soyle('ufle',()=>durum==='ufle');
  }
  async function ufur() {
    asama('balon');
    // İlk önce renkli zar şişer, sonra balon çemberden ayrılıp önüne geçer.
    await oynat(720,(p,i)=>{
      soluk([8,2,3,4,5,6,7,9][i],[0,0,0,70,118,165,174,107][i]);
      if(i<3)return;
      const t=yumusak((p-.375)/.625), boy=ara(372,628,t);
      goster(balon,'balon',ara(cx,1300,t)-boy/2,356-boy/2,boy,boy);
    },8);
    soyle('balon');
    await oynat(240,t=>soluk(9,107*(1-yumusak(t))));
    await oynat(450);
    // Balon önce çemberin sağından ayrılır. Katmanlar ayrıyken öne geçer.
    await oynat(610,t=>{
      const p=yumusak(t), boy=ara(628,386,p);
      goster(balon,'balon',ara(1300,1436,p)-boy/2,ara(356,313,p)-boy/2,boy,boy);
      film.style.clipPath='inset(0 0 '+p*100+'% 0)';
    });
    balon.style.zIndex='12';
    film.hidden=true;
    await oynat(1210,t=>{
      const p=yumusak(t), boy=ara(386,314,p);
      const x=ara(1436,688,p), y=ara(313,416,p)-54*Math.sin(Math.PI*p);
      goster(balon,'balon',x-boy/2,y-boy/2,boy,boy);
    });
    asama('pat'); balon.hidden=true;
    await oynat(374,(t,i)=>{
      yuz([9,10,11,12][i]);
      const boy=ara(155,544,yumusak(t));
      goster(pat,'pat',535-boy/2,423-boy/2,boy,boy);
      if(i>1)goster(biyik,'biyik',380,393,217,205);
    },4);
    pat.hidden=true;
    asama('biyik'); soyle('biyik');
    await oynat(2350);
    await ses.bekle();
    if(!kapali)bitir();
  }
  const onYukleme:HTMLImageElement[]=[];
  async function kur() {
    await Promise.all(Object.values(dosyalar).map(src=>{
      const e=new Image(); e.src=src; onYukleme.push(e);
      return e.decode();
    }));
    if(kapali)return;
    goster(fon,'fon',0,0,1664,940);
    boyut(); yuz(1);
    if(!acik()) { birlestir(); return zarOlustur(); }
    if(iz.sol>0||iz.sag<1) { bekle(); soyle('devam',acikYonerge); return; }
    return giris();
  }
  function yukle() {
    void kur().catch(()=>{
      if(kapali)return;
      const tekrar=document.createElement('button');
      tekrar.textContent='Tekrar dene';
      tekrar.onclick=()=>{tekrar.remove(); yukle();};
      sahne.append(tekrar);
    });
  }
  yukle();
  return ()=>{
    if(tutus) kaydet(iz);
    kapali=true;
    durDavet(); temizIpucu(); durDamla();
    cancelAnimationFrame(kare);
    ro.disconnect(); ses.kapat(); sahne.remove();
    onYukleme.length=0;
  };
}

