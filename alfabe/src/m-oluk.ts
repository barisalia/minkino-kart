import './m-oluk.css';
import { dokunDaveti } from '../../hazirlik/src/parlat';
import { elGoster, elSakla, nokta } from './ipucu-eli';
import { finalSesi } from './final-ses';
import { kucukGrup } from './yas-grubu';
import { mIziOku, olukCek } from './m-oluk-iz';
import damla from '../../assets/alfabe/kopuk/damla.webp?url';

const kaynaklar=import.meta.glob<string>('../../assets/alfabe/oluk/*.webp',{eager:true,query:'?url',import:'default'});
const adres=(ad:string)=>ad==='damla'?damla:kaynaklar['../../assets/alfabe/oluk/'+ad+'.webp'];
const sinir=(t:number)=>Math.min(1,Math.max(0,t));
const yumusat=(t:number)=>sinir(t)**2*(3-2*sinir(t));
const ara=(a:number,b:number,t:number)=>a+(b-a)*sinir(t);
const X=1066, UST=228, ALT=549, YOL=ALT-UST, DIREK=255, AC=380;
type Asama='yukle'|'cek'|'dol'|'yuz'|'egil'|'op'|'gul';

export function mOlukKur(alan:HTMLElement, kayit:number|undefined, sakla:(p:number)=>void, bitir:()=>void) {
  const sahne=document.createElement('section'), plan=document.createElement('div');
  sahne.className='mol'; plan.className='mol-plan';
  sahne.setAttribute('aria-label','M harfi, ördeğin havuzu');
  sahne.setAttribute('data-cila-yok','');
  sahne.append(plan); alan.replaceChildren(sahne);
  let durum:Asama='yukle', iz=mIziOku(kayit), olcek=1, hata=0;
  let kapali=false, davet=0, saat=0, yagis=0;
  let parmak:{id:number;x:number;y:number;ilk:number}|undefined;
  function asama(ad:Asama) {
    sahne.dataset.asama=durum=ad;
  }
  function resim(ad:string,z:number,ana:HTMLElement=plan) {
    const e=new Image();
    e.alt=''; e.className='mol-'+ad; e.draggable=false;
    e.style.zIndex=String(z); e.hidden=true; ana.append(e);
    return e;
  }
  function yer(e:HTMLElement,x:number,y:number,w:number,h:number) {
    Object.assign(e.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  }
  function goster(e:HTMLImageElement,ad:string,x:number,y:number,w:number,h:number) {
    if(e.dataset.poz!==ad){e.src=adres(ad);e.dataset.poz=ad;}
    yer(e,x,y,w,h);e.hidden=false;
  }
  const gok=resim('gok',0), sol=resim('sol',0), sag=resim('sag',0), fon=resim('fon',0);
  const kino=resim('kino',12), kalp=resim('kalp',17);
  const kova=resim('kova',7), yuzey=resim('su',8), merkez=resim('merkez',9);
  const ordek=resim('ordek',14), dudak=resim('dudak',15);
  const eklem=document.createElement('button');
  eklem.type='button'; eklem.className='mol-eklem'; eklem.disabled=true;
  eklem.setAttribute('aria-label','Kırmızı düğmeyi aşağı çek');
  eklem.style.zIndex='11';plan.append(eklem);
  const dugme=resim('dugme',1,eklem);
  const taraflar=[-1,1].map(yon=>({
    yon,direk:resim('direk',1), kol:resim('kol',3), uc:resim('uc',6),
    dere:resim('dere',4), yan:resim('yan',5),
    damlalar:Array.from({length:5},()=>resim('damla',2))
  }));
  const konum=()=>UST+iz*YOL;
  function oluk() {
    sahne.dataset.iz=iz.toFixed(4);
    const y=konum(), h=y-DIREK, boy=Math.hypot(AC,h);
    yer(eklem,X-51,y-51,102,102);
    for(const t of taraflar){
      const x=X+t.yon*AC;
      const aci=Math.atan2(h,AC)*-t.yon;
      goster(t.kol,'cubuk',(x+X-boy)/2,(y+DIREK)/2-29,boy,58);
      t.kol.style.transform='rotate('+aci+'rad)';
      // Kollarla aynı uçları paylaşan su, ortadaki çıkış açılınca aşağı akar.
      goster(t.dere,'dalga',(x+X-boy)/2+Math.sin(aci)*40,(y+DIREK)/2-17-Math.cos(aci)*40,boy,34);
      t.dere.style.transform='rotate('+aci+'rad)';
      t.dere.style.clipPath=t.yon<0?'inset(0 '+(1-iz)*78+'% 0 0)':'inset(0 0 0 '+(1-iz)*78+'%)';
      const akma=DIREK+h*.21-41;
      goster(t.yan,'akis',X+t.yon*AC*.79-55,akma,110,914-akma);
      // Yan çıkıştaki su kesilirken son akıntı da yere ulaşır.
      t.yan.style.clipPath='inset('+yumusat(iz*2.8)*100+'% 0 0)';
    }
  }
  // Baş ölçeği ve alt kadraj sabit. 7 ve 8. sayfalar eğilme ara pozları.
  const pozlar:[number,number,number,number][]=[
    [9,177,650,777],[9,177,650,777],[8,183,660,766],[8,184,660,764],
    [11,174,642,779],[61,223,698,728],[14,171,670,782],[32,236,817,719],
    [97,323,854,708],[98,323,855,708],[38,220,660,738],[13,208,667,745],
    [35,261,788,702],[34,292,866,666],[51,300,834,650],[35,312,891,639]
  ];
  function poz(no:number){goster(kino,'poz'+no,...pozlar[no-1]);}
  function oyuncak(p:number,zipla=0){
    // Gaganın sol ucu yaklaşık (892,640), burnun sağ konturu (902,640).
    const x=ara(942,932,p)-40*zipla, y=ara(718,644,p)-34*zipla;
    goster(ordek,'ordek',x,y,132,122);
  }
  function yagmur(an:number) {
    if(kapali)return;
    const bitis=durum==='yuz'||durum==='egil'||durum==='op'||durum==='gul';
    for(const t of taraflar){
      t.damlalar.forEach((e,i)=>{
        const pay=.16+i*.17;
        const x=X+t.yon*AC*(1-pay);
        const hedef=DIREK+pay*(konum()-DIREK)-32;
        const yol=(an/665+i*.381+t.yon*.11+1)%1;
        const buyu=Math.min(1,yol*6,(1-yol)*6);
        const w=Math.min(35,(hedef-151)*.38)*buyu;
        if(bitis||w<=0){e.hidden=true;return;}
        goster(e,'damla',x-w/2,152+(hedef-152-w*1.45)*yol*yol,w,w*1.5);
      });
      if(!t.yan.hidden)t.yan.style.transform='translateX('+Math.sin(an/146)*2+'px)';
    }
    if(!merkez.hidden)merkez.style.transform='translateX('+Math.sin(an/132)*2+'px)';
    if(!bitis)yagis=requestAnimationFrame(yagmur);
  }
  function ipucuSil(){
    clearTimeout(davet); elSakla(); eklem.classList.remove('hat-parla');
  }
  function ipucu(){
    ipucuSil();
    if(kapali||parmak||durum!=='cek')return;
    davet=window.setTimeout(()=>{
      if(kapali||parmak||durum!=='cek')return;
      const rect=plan.getBoundingClientRect();
      elGoster({nereden:eklem,nereye:nokta(rect.left+X*olcek,rect.top+ALT*olcek)});
    },hata?320:kucukGrup?950:2100);
  }
  function boyut(){
    const w=sahne.clientWidth,h=sahne.clientHeight;
    olcek=Math.min(w/1672,h/941);
    if(!olcek||!fon.src)return;
    const pay=Math.max(0,(w/olcek-1672)/2), ust=Math.max(0,h/olcek-941);
    plan.style.transform='translate('+pay*olcek+'px,'+ust*olcek+'px) scale('+olcek+')';
    if(ust>0)goster(gok,'fon',0,-ust,1672,941*(1+ust/12));
    else gok.hidden=true;
    if(pay>0){
      // Çiçekleri ve bulutu yinelemeden çitin iki ucunu devam ettir.
      const k=Math.max(1,(pay+140)/525);
      goster(sol,'fon',-1672*k,0,1672*k,941);
      sol.style.transform='scaleX(-1)';
      goster(sag,'fon',1672-140*k,0,1672*k,941);
    }else sol.hidden=sag.hidden=true;
    ipucu();
  }
  const ses=finalSesi(alan,'m-oluk',()=>durum==='cek'?(iz?'devam':'cek'):undefined);
  const { soyle }=ses;
  const yonerge=()=>durum==='cek'&&!parmak;
  function oynat(ms:number, ilerlet:(p:number,i:number)=>void=()=>{},adet=1){
    return new Promise<void>(resolve=>{
      let once=performance.now(), sure=0;
      function adim(an:number){
        if(kapali)return;
        sure+=Math.max(0,Math.min(an-once,78)); once=an;
        const t=sinir(sure/ms);
        ilerlet(t,Math.min(adet-1,Math.floor(t*adet)));
        if(t===1)resolve();else saat=requestAnimationFrame(adim);
      }
      adim(once);
    });
  }
  function oyna(dizi:number[],hareket?:(p:number)=>void){
    return oynat(dizi.length*90,(t,i)=>{poz(dizi[i]);hareket?.(t);},dizi.length);
  }
  async function doldur(){
    asama('dol');ipucuSil();eklem.disabled=true;
    const baslangic=iz;
    await oynat(185,t=>{
      iz=ara(baslangic,1,yumusat(t));oluk();

    });
    for(const a of taraflar)a.yan.hidden=true;
    soyle('harf');
    await oynat(255,t=>{
      goster(merkez,'orta',X-23,ALT,46,223);
      merkez.style.clipPath='inset(0 0 '+(100-92*t)+'% 0)';
    });
    await oyna([2,3,4,5],p=>dolsun(.2*p));
    await oynat(1650,t=>dolsun(.2+.8*yumusat(t)));
    // Çok hızlı sürüklemede giriş sözü hâlâ oynuyor olabilir.
    // Suyun ulaştığını hemen göster, önceki sözü kesmeden ördeğe geç.
    await ses.bekle();
    if(kapali)return;
    asama('yuz');soyle('ordek');
    await oynat(460,t=>{
      merkez.style.clipPath='inset('+92*t+'% 0 8% 0)';
      for(const a of taraflar)a.dere.style.clipPath=a.yon<0?'inset(0 0 0 '+t*100+'%)':'inset(0 '+t*100+'% 0 0)';
    });
    merkez.hidden=true;
    await oynat(1060,t=>oyuncak(1,.045*Math.sin(2*Math.PI*t)));
    asama('egil');
    await oyna([7,6,8,13,15,14,16,9,10],t=>oyuncak(1,yumusat((t-.38)/.62)));
    asama('op'); soyle('opucuk');
    await oynat(560,t=>{
      const boy=88*yumusat(t*3);
      goster(kalp,'kalp',925-boy/2,562-77*yumusat(t)-boy*.42,boy,boy*.84);
    });
    asama('gul');
    await oyna([9,16,14,15,13,8,6,11,12],t=>{
      oyuncak(1,1-yumusat(t*1.7));
      kalp.style.opacity=String(1-yumusat(t));
    });
    kalp.hidden=true;
    await oynat(1250);
    await ses.bekle();
    if(!kapali)bitir();
  }
  function dolsun(t:number){
    const w=265*Math.sqrt(t);
    goster(yuzey,'su',1044-w/2,762-51*t,w,70*t);
    oyuncak(t);
  }
  function deneme(){
    hata++;
    ipucu();
    soyle(iz?'devam':'cek',yonerge);
  }
  function bitirCekis(){
    sakla(iz);
    if(iz===1)void doldur();
    else deneme();
  }
  sahne.onpointerdown=ev=>{
    if(durum!=='cek'||!ev.isPrimary||ev.button!==0||parmak)return;
    const b=eklem.getBoundingClientRect();
    const dx=ev.clientX-b.left-b.width/2,dy=ev.clientY-b.top-b.height/2;
    if(Math.hypot(dx,dy)>Math.max(kucukGrup?36:28,olcek*72)){
      deneme();return;
    }
    ev.preventDefault();ipucuSil();
    sahne.setPointerCapture(ev.pointerId);
    parmak={id:ev.pointerId,x:ev.clientX,y:ev.clientY,ilk:iz};
  };
  function takip(ev:PointerEvent){
    if(!parmak||ev.pointerId!==parmak.id)return;
    const dx=(ev.clientX-parmak.x)/(YOL*olcek),dy=(ev.clientY-parmak.y)/(YOL*olcek);
    const yeni=olukCek(parmak.ilk,dx,dy,kucukGrup||hata>=2);
    if(yeni<=iz)return;
    if(yeni===1){parmak=undefined;sakla(1);void doldur();return;}
    iz=yeni;oluk();
  }
  function birak(ev:PointerEvent){
    if(ev.type==='pointerup')takip(ev);
    if(!parmak||ev.pointerId!==parmak.id)return;
    parmak=undefined;bitirCekis();
  }
  sahne.onpointermove=takip;
  sahne.onlostpointercapture=sahne.onpointerup=sahne.onpointercancel=birak;
  eklem.onkeydown=e=>{
    if(e.key!=='ArrowDown'||e.repeat||parmak||durum!=='cek')return;
    e.preventDefault();
    iz=olukCek(iz,0,.21,kucukGrup);
    oluk();bitirCekis();
  };
  const ro=new ResizeObserver(boyut);
  ro.observe(sahne);
  const durDavet=dokunDaveti(sahne,()=>[eklem],{
    ilk:250,ara:1550,dursun:()=>durum!=='cek'||!!parmak
  });
  const yuklenen:HTMLImageElement[]=[];
  async function kur(){
    await Promise.all([...Object.values(kaynaklar),damla].map(src=>{
      const img=new Image();img.src=src;yuklenen.push(img);
      return img.decode();
    }));
    if(kapali)return;
    goster(fon,'fon',0,0,1672,941);
    boyut();
    for(const a of taraflar){
      const x=X+a.yon*AC;
      goster(a.direk,'cubuk',x-324,DIREK+324-36,648,72);
      a.direk.style.transform='rotate(90deg)';
      goster(a.uc,'eklem',x-43,DIREK-43,86,86);
    }
    goster(dugme,'eklem',0,0,102,102);
    goster(kova,'kova',874,680,340,252);
    goster(dudak,'dudak',874,680,340,252);
    oyuncak(0);poz(1);oluk();
    yagis=requestAnimationFrame(yagmur);
    if(iz===1){void doldur();return;}
    asama('cek');eklem.disabled=false;ipucu();
    if(!iz)soyle('basla');
    soyle(iz?'devam':'cek',yonerge);
  }
  function baslat(){
    void kur().catch(()=>{
      if(kapali)return;
      const tekrar=document.createElement('button');
      tekrar.textContent='Tekrar dene';
      tekrar.onclick=()=>{tekrar.remove();baslat();};
      sahne.append(tekrar);
    });
  }
  baslat();
  return ()=>{
    if(parmak)sakla(iz);
    kapali=true;
    ipucuSil();durDavet();ro.disconnect();ses.kapat();
    cancelAnimationFrame(saat);cancelAnimationFrame(yagis);
    yuklenen.length=0;sahne.remove();
  };
}

