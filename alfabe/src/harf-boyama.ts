import { kucukGrup } from './yas-grubu';
import { dersKaydiniOku, dersKaydiniYaz } from './ders-kaydi';
import { kalemYollari } from './yollar';
import { kalemNo, murekkepler } from './kartlar';
import { cerenSustur, cerenYuzu } from './konusma-dersi';
import { oyunSesi } from './oyun-sesi';
import { bosBekleyici } from './bos-bekle';
import { An, azHareket, canlanmaCizimi, canlanmaKareleri, kabaGore } from './canlanma';
import { harfYuzuAcik, harfYuzuCizimi } from './h14-cizimler';
import { IKON } from './ikon';
import fircaResmi from '../../assets/alfabe/kelime/firca.webp';
import gokkusagiYayi from '../../assets/deney/maceralar/gokkusagi-yay.webp';
import bulutResmi from '../../assets/canlan/sahne-sus/bulut-1.webp';
import './harf-boyama.css';

type Nokta = {x:number; y:number};
type Ornek = Nokta & {boyali:boolean};
let maskeNo = 0;
const svgNs = 'http://www.w3.org/2000/svg';
const firca = kucukGrup ? 14 : 9;
const isaretReplikleri:Record<string,string> = {İ:'boya-nokta',Ö:'boya-nokta',Ü:'boya-nokta',Ğ:'boya-yay',Ç:'boya-cengel',Ş:'boya-cengel'};

type BoyamaKaydi = {izler:string[]; alan:string; renk:number; tamam:boolean};
function kaydiOku(anahtar:string):BoyamaKaydi|undefined{
  try{
    const ham=dersKaydiniOku(anahtar);
    if(!ham||ham.length>140_000)return;
    const k=JSON.parse(ham);
    if(!Array.isArray(k.izler)||k.izler.length>3000||
       !k.izler.every((d:unknown)=>typeof d==='string'&&/^M[-0-9. Llm]+$/.test(d))||
       typeof k.alan!=='string'||!/^[01]+$/.test(k.alan)||typeof k.tamam!=='boolean')return;
    return {izler:k.izler,renk:kalemNo(k.renk),alan:k.alan,tamam:k.tamam};
  }catch{return;}
}

function uzaklikKaresi(p:Nokta, a:Nokta, b:Nokta) {
  const dx=b.x-a.x, dy=b.y-a.y;
  const uzunluk=dx*dx+dy*dy;
  const oran=uzunluk ? Math.min(1,Math.max(0,((p.x-a.x)*dx+(p.y-a.y)*dy)/uzunluk)) : 0;
  return (p.x-a.x-oran*dx)**2+(p.y-a.y-oran*dy)**2;
}

/** Yüzün yeri (gözlerin ortası ve yüz karesinin boyu): gözler ve ağız harfin gövdesine en yakın yere. A gibi ortası delik harfte yüz çizgide durur. */
export function yuzYeri(govde:Nokta[],r:{x:number;y:number;w:number;h:number;cx:number}){
  // yuz-*.webp 360 × 360: göz bebekleri ortadan ±%20,8, gözler %28,9, ağız %69,4 yükseklikte. Göz arası gövdenin kalınlığı kadar (boyun ~%13'ü).
  const boy=r.h*.36, yakin=(x:number,y:number)=>govde.reduce((e,n)=>Math.min(e,Math.hypot(n.x-x,n.y-y)),Infinity);
  let yer={x:r.cx,y:r.y+r.h*.32,boy,puan:Infinity};
  for(let i=0;i<=24;i++)for(const oy of [.2,.26,.32,.38,.44,.5,.56]){
    const x=r.x+r.w*i/24,y=r.y+r.h*oy,ara=boy*.208;
    const puan=yakin(x-ara,y)+yakin(x+ara,y)+yakin(x,y+boy*.405)*2+Math.abs(x-r.cx)*.12+Math.abs(oy-.32)*r.h*.25;
    if(puan<yer.puan)yer={x,y,boy,puan};
  }
  return yer;
}

export function harfBoyamaKur(alan:HTMLElement, ders:{upper:string}, oku:(id:string,sonra?:()=>void)=>void, bitti:()=>void, renkNo=0):()=>void {
  const anahtar='minkino-harf-boyama-v1-'+ders.upper;
  const kayit=kaydiOku(anahtar);
  const seciliRenk=kayit?.renk??kalemNo(renkNo);
  const yollar=kalemYollari(ders.upper), renk=murekkepler[seciliRenk].renk;
  const maske='boy-harf-'+(++maskeNo);
  // Kalın boyama gövdesinin üstünde İ'nin noktası ve Ğ'nin yayı ayrı okunmalı.
  const yayMi=(i:number)=>ders.upper==='Ğ'&&i===1;
  const noktaMi=(i:number)=>yollar[i].includes('l0.1');
  const cengelMi=(i:number)=>(ders.upper==='Ç'||ders.upper==='Ş')&&i===1;
  /** İşaretin gövdeden yukarı kayması: kalın gövdeyle arası açık kalır (nokta da gövdeye yakışan boyda, 25 Aralık).
   *  Çengel biraz aşağı iner: kalın ucu gövdenin içinden tümsek olup çıkmasın. */
  const kayma=(i:number)=>yayMi(i)?10:noktaMi(i)?3:cengelMi(i)?-4:0;
  const izler=(fark:number, sinif:string)=>yollar.map((d,i)=>{
    const kalinlik=yayMi(i)?5:noktaMi(i)?10:cengelMi(i)?11:14;
    return '<path class="'+sinif+'" d="'+d+'"'+(kayma(i)?' transform="translate(0 '+-kayma(i)+')"':'')+' stroke-width="'+(kalinlik+fark)+'"/>';
  }).join('');
  const ana=document.createElement('section');ana.className='boy';
  ana.style.setProperty('--boy-renk',renk);
  // boy-dikis: gövdenin altındaki ikinci kat; eğri parçalarının birleştiği yerde kontur saç teli gibi sızmasın.
  ana.innerHTML='<div class="boy-ogretmen kursulu">'+cerenYuzu('boy-ceren')+'</div><div class="boy-kagit">'+
    '<button class="boy-dinle at-ses" type="button" aria-label="Ceren Öğretmen’i yeniden dinle">'+IKON.hoparlor+'</button>'+
    '<svg class="boy-harf" viewBox="-5 -4 110 138" tabindex="0" role="button" aria-label="'+ders.upper+' harfinin içini boya. Klavyede boşluk veya Enter tuşuyla sıradaki bölgeyi boya.">'+
      '<defs><mask id="'+maske+'" maskUnits="userSpaceOnUse" x="-5" y="-4" width="110" height="138"><g fill="none" stroke="white" stroke-linecap="round" stroke-linejoin="round">'+izler(0,'boy-iz')+'</g></mask></defs>'+
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+
      '<g stroke="#252823">'+izler(1.7,'boy-kontur')+'</g><g class="boy-ic" stroke="#fffdf6">'+izler(-2,'boy-dikis')+izler(0,'boy-zemin')+'</g></g>'+
      '<g class="boy-murekkep" mask="url(#'+maske+')" fill="none" stroke="'+renk+'" stroke-width="'+(2*firca)+'" stroke-linecap="round" stroke-linejoin="round"></g>'+
      '<circle class="boy-konum" r="4" fill="none" stroke="#a16a26" stroke-width="1" stroke-dasharray="2 1.5" pointer-events="none"/>'+
    '</svg><div class="boy-dolum" role="progressbar" aria-label="Boyanan harf" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div></div></section>';
  alan.replaceChildren(ana);
  // Harf kâğıdı doldurur: pencere harfin kendi kenarına (nokta, yay, çengel ve kontur dahil) oturur. İzlerin koordinatı değişmez.
  {
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    ana.querySelectorAll<SVGPathElement>('.boy-kontur').forEach((p,i)=>{
      const b=p.getBBox(),pay=Number(p.getAttribute('stroke-width'))/2+1.5;
      x0=Math.min(x0,b.x-pay);x1=Math.max(x1,b.x+b.width+pay);y0=Math.min(y0,b.y-kayma(i)-pay);y1=Math.max(y1,b.y-kayma(i)+b.height+pay);
    });
    if(x1>x0&&y1>y0)ana.querySelector('.boy-harf')!.setAttribute('viewBox',[x0,y0,x1-x0,y1-y0].map(n=>n.toFixed(1)).join(' '));
  }
  const svg=ana.querySelector<SVGSVGElement>('.boy-harf')!, murekkep=ana.querySelector<SVGGElement>('.boy-murekkep')!;
  const konum=ana.querySelector<SVGCircleElement>('.boy-konum')!, dolum=ana.querySelector<HTMLElement>('.boy-dolum')!;
  const tekrar=ana.querySelector<HTMLButtonElement>('.boy-dinle')!;
  const gruplar=[...ana.querySelectorAll<SVGPathElement>('.boy-iz')].map((p,sira)=>{
    const uzunluk=p.getTotalLength(),adet=Math.max(1,Math.ceil(uzunluk/2.5));
    const noktalar:Ornek[]=Array.from({length:adet},(_,i)=>{
      const n=p.getPointAtLength(uzunluk*(i+.5)/adet);return {x:n.x,y:n.y-kayma(sira),boyali:false};
    });
    return {noktalar,islenen:0,mesafe:yayMi(sira)||adet===1?5:firca};
  });
  const toplam=gruplar.reduce((n,g)=>n+g.noktalar.length,0);
  let boyanan=0,bittiMi=false,kapali=false,gecildi=false,parmak:number|null=null;
  let degisiklik=false,kayitZamani=0,sonIpucu=-1,baslangicKaydi=true;
  let iz:SVGPathElement|undefined,onceki:Nokta|undefined,komutlar='';
  function sakla(){
    clearTimeout(kayitZamani);kayitZamani=0;
    if(!degisiklik||gecildi)return;
    const veri:BoyamaKaydi={
      izler:Array.from(murekkep.children,p=>p.getAttribute('d')!),
      alan:gruplar.flatMap(g=>g.noktalar.map(n=>n.boyali?'1':'0')).join(''),
      renk:seciliRenk,tamam:bittiMi
    };
    let metin=JSON.stringify(veri);
    if(metin.length>138_000||veri.izler.length>2900){
      // Çok uzun karalamayı, dolmuş örnekler üzerinden aynı renkle okunabilir bir ize sıkıştır.
      veri.izler=gruplar.flatMap(g=>g.noktalar.filter(n=>n.boyali).map(n=>'M'+n.x.toFixed(1)+' '+n.y.toFixed(1)+' l.01 0'));
      metin=JSON.stringify(veri);
    }
    dersKaydiniYaz(anahtar,metin);degisiklik=false;
  }
  function kayitIste(){degisiklik=true;if(!kayitZamani)kayitZamani=window.setTimeout(sakla,350);}
  function isaretIpucu(duyur:boolean){
    const ses=isaretReplikleri[ders.upper];
    const detay=ses&&gruplar[0].islenen>=gruplar[0].noktalar.length*.80
      ?gruplar.findIndex((g,i)=>i>0&&g.islenen<g.noktalar.length*.66):-1;
    ana.classList.toggle('boy-isaret',detay>0&&!bittiMi);
    konum.setAttribute('r',detay>0?'6':'4');
    if(detay<1||bittiMi)return;
    const n=gruplar[detay].noktalar.find(p=>!p.boyali)!;
    konum.setAttribute('cx',String(n.x));konum.setAttribute('cy',String(n.y));
    if(duyur&&sonIpucu!==detay){sonIpucu=detay;oku(ses);}
  }
  function goster(yuzde:number) {
    ana.style.setProperty('--boy-oran',String(yuzde/100));
    dolum.setAttribute('aria-valuenow',String(yuzde));
    const hedef=gruplar.find(g=>g.islenen<g.noktalar.length)?.noktalar.find(n=>!n.boyali);
    if(hedef){konum.setAttribute('cx',String(hedef.x));konum.setAttribute('cy',String(hedef.y));}
    isaretIpucu(!baslangicKaydi);
  }
  function birak() {
    const id=parmak;parmak=null;
    if(id!==null&&svg.hasPointerCapture(id))svg.releasePointerCapture(id);
    onceki=undefined;iz=undefined;komutlar='';
  }
  let bitisZamani=0;
  // Bitiş çizimleri önden iner: yay ile bulutlar aynı anda açılsın.
  for(const u of [gokkusagiYayi,bulutResmi])new Image().src=u;
  const an=new An();
  // Damla beyaz çizilmiştir: siyah çizgisi kalır, içi çocuğun seçtiği renge boyanır.
  let damlaKareleri=canlanmaKareleri('boyama/boya-damlasi',3);
  void Promise.all(damlaKareleri.map(async src=>{
    const i=new Image();i.src=src;await i.decode();
    const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;
    const g=c.getContext('2d')!;g.drawImage(i,0,0);
    g.globalCompositeOperation='multiply';g.fillStyle=renk;g.fillRect(0,0,c.width,c.height);
    g.globalCompositeOperation='destination-in';g.drawImage(i,0,0);
    return c.toDataURL();
  })).then(l=>{damlaKareleri=l;},()=>{});
  // Bitiş anı (H7): harf sevinçle zıplar, arkasında çizilmiş gökkuşağı açılır. Boya damlası kareleri (boyama/boya-damlasi-0…2)
  // gelince önce onlar harfin üstüne düşer. Süresini döndürür (az hareket ayarında 0).
  function bitisAni():number{
    if(azHareket())return 0;
    const kagit=ana.querySelector<HTMLElement>('.boy-kagit')!, r=kabaGore(kagit,svg.querySelector('.boy-ic')!);
    const kareler=damlaKareleri, bekle=kareler.length?880:120;
    const yerler=kareler.length?[[.3,.3],[.55,.55],[.74,.78]].map(([x,y])=>({x:r.x+r.w*x,y:r.y+r.h*y})):[];
    for(const [i,yer] of yerler.entries())an.sonra(i*180,()=>{
      const boy=Math.max(54,r.w*.3), damla=an.ekle(kagit,document.createElement('img'));
      damla.className='cn-kare boy-damla-astra';damla.setAttribute('aria-hidden','true');damla.src=kareler[0];damla.alt='';damla.draggable=false;
      Object.assign(damla.style,{left:yer.x-boy/2+'px',top:yer.y-boy/2+'px',width:boy+'px',height:boy+'px'});
      const dus=-Math.min(r.h*.55,yer.y+boy);
      an.hareket(damla,[{transform:'translateY('+dus+'px) scale(.8,1.15)',opacity:0},{transform:'translateY('+dus*.7+'px) scale(.8,1.15)',opacity:1,offset:.2},
        {transform:'translateY(0) scale(.9,1.1)',opacity:1}],{duration:300,easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'}).finished.then(()=>{
        oyunSesi('damla');
        // Çarpma ve yayılma kareleri; sonra boya kağıda karışıp söner.
        damla.src=kareler[1];an.sonra(110,()=>{damla.src=kareler[2];});
        an.hareket(damla,[{transform:'scale(1)',opacity:1},{transform:'scale(1.08)',opacity:1,offset:.6},{transform:'scale(1.12)',opacity:0}],
          {duration:620,easing:'ease-out',fill:'forwards'}).finished.then(()=>an.kaldir(damla),()=>{});
      },()=>{});
    });
    an.sonra(bekle,()=>{
      // Kâğıdı dolduran harf yayın önünde biraz küçülür (pencere büyür, taban yerinde kalır): yay ile bulutlara yer açılır.
      const vb=svg.viewBox.baseVal,ilk={x:vb.x,y:vb.y,w:vb.width,h:vb.height};
      const yaz=(k:number)=>svg.setAttribute('viewBox',[ilk.x+ilk.w/2-ilk.w/k/2,ilk.y+ilk.h-ilk.h/k,ilk.w/k,ilk.h/k].map(n=>n.toFixed(2)).join(' '));
      const w=Math.min(r.h*1.8,(kagit.clientWidth-16)/1.07),h=w*720/1400,kucuk=Math.min(.82,w*.56/r.w);
      yaz(kucuk);const son=kabaGore(kagit,svg.querySelector('.boy-ic')!);yaz(1);
      const bas=performance.now(),kare=(t:number)=>{
        if(kapali)return;
        const o=Math.min(1,Math.max(0,(t-bas)/420));yaz(1+(kucuk-1)*(1-(1-o)**3));if(o<1)requestAnimationFrame(kare);
      };
      requestAnimationFrame(kare);
      an.hareket(svg,[{transform:'none'},{transform:'translateY(-3%) scale(1.05)',offset:.4},{transform:'translateY(.6%) scale(.99,1.01)',offset:.75},{transform:'none'}],
        {duration:460,easing:'ease-out'});
      oyunSesi('parilti');
      // Yayın iki ayağı harfin tabanı hizasında birer buluta oturur (bulut-1, 600 × 300); hepsi harfin arkasındadır.
      const img=an.ekle(kagit,document.createElement('img')),sol=son.cx-w/2,ust=Math.max(4,son.y+son.h-w*.04-h);
      img.className='boy-gokkusagi';img.src=canlanmaCizimi('boyama/gokkusagi-yayi')??gokkusagiYayi;img.alt='';img.draggable=false;
      Object.assign(img.style,{left:sol+'px',top:ust+'px',width:w+'px',height:h+'px'});
      for(const [i,orta] of [.135,.865].entries()){
        const bulut=an.ekle(kagit,document.createElement('img')),en=w*.34;
        bulut.className='boy-gok-bulut';bulut.src=bulutResmi;bulut.alt='';bulut.draggable=false;bulut.setAttribute('aria-hidden','true');
        Object.assign(bulut.style,{left:sol+w*orta-en/2+'px',top:ust+h-w*.11+'px',width:en+'px',height:en/2+'px',opacity:'0'});
        an.hareket(bulut,[{transform:'scale(.3)',opacity:0},{transform:'scale(1.08)',opacity:1,offset:.65},{transform:'none',opacity:1}],{duration:320,delay:i*430,easing:'ease-out',fill:'forwards'});
      }
      an.hareket(img,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:620,easing:'ease-out',fill:'forwards'});
    });
    return bekle+870;
  }
  // Fırça (H7): boyarken parmağı izler. Kendi çizimi gelene kadar kelime kartının fırçası, aynalı: ucu parmakta, sapı sağ altta.
  const fircaOzel=canlanmaCizimi('boyama/firca'),fircaSrc=fircaOzel??fircaResmi,[ucX,ucY]=fircaOzel?[90/500,410/500]:[.16,.08];
  let fircaEl:HTMLImageElement|undefined;
  function fircayiTasi(e:PointerEvent){
    if(bittiMi||azHareket()||parmak!==e.pointerId)return;
    const kagit=ana.querySelector<HTMLElement>('.boy-kagit')!,k=kagit.getBoundingClientRect();
    if(!fircaEl){fircaEl=an.ekle(kagit,document.createElement('img'));fircaEl.className='boy-firca'+(fircaOzel?'':' boy-firca-aynali');fircaEl.src=fircaSrc;fircaEl.alt='';fircaEl.draggable=false;}
    const boy=Math.max(64,Math.min(kagit.clientHeight*.3,150));
    fircaEl.classList.remove('boy-firca-gitti');
    Object.assign(fircaEl.style,{width:boy+'px',height:boy+'px',left:e.clientX-k.left-boy*ucX+'px',top:e.clientY-k.top-boy*ucY+'px'});
  }
  const fircayiSakla=()=>fircaEl?.classList.add('boy-firca-gitti');
  function ilerle(){if(!kapali&&!gecildi&&bittiMi){gecildi=true;dersKaydiniYaz(anahtar,null);bitti();}}
  // Paket Harf-H15 · Harf uyanır (2–3 yaş): boyanan harfin yüzü açılır (gözler, gülümseme), göz kırpar; Ceren "Harfin
  // uyandı!" der. Çocuk harfe dokununca harf zıplar, ağzını açıp güler. Birkaç saniye sonra ders kendiliğinden ilerler.
  // Yüz çizimleri gelmeden (h14-cizimler.ts) ya da az hareket ayarında hiç olmaz.
  function harfiUyandir(){
    if(kapali)return;
    const kagit=ana.querySelector<HTMLElement>('.boy-kagit')!, r=kabaGore(kagit,svg.querySelector('.boy-ic')!);
    // Yüz harfin boyanan gövdesine oturur: K, C, L gibi harflerde kutunun ortası boştur, göz ve ağız boşta kalıyordu.
    const kagitK=kagit.getBoundingClientRect(),m=svg.getScreenCTM();
    const govde=m?gruplar.flatMap(g=>g.noktalar.map(n=>{const q=new DOMPoint(n.x,n.y).matrixTransform(m);return {x:q.x-kagitK.left,y:q.y-kagitK.top};})):[];
    const yer=yuzYeri(govde,r),yuz=an.ekle(kagit,document.createElement('img'));
    yuz.className='boy-yuz';yuz.src=harfYuzuCizimi('yuz-acik');yuz.alt='';yuz.draggable=false;yuz.setAttribute('aria-hidden','true');
    Object.assign(yuz.style,{left:yer.x-yer.boy/2+'px',top:yer.y-yer.boy*.289+'px',width:yer.boy+'px',height:yer.boy+'px'});
    ana.classList.add('boy-uyandi');
    let seviniyor=0;
    const yap=(ad:Parameters<typeof harfYuzuCizimi>[0])=>{yuz.src=harfYuzuCizimi(ad);};
    const kirp=()=>{if(kapali)return;if(!seviniyor){yap('yuz-kirpik');an.sonra(150,()=>{if(!seviniyor)yap('yuz-acik');});}an.sonra(2450,kirp);};
    an.sonra(900,kirp);
    kagit.addEventListener('pointerdown',()=>{
      if(kapali||gecildi)return;
      const sira=++seviniyor;yap('yuz-sevinc');an.sonra(700,()=>{if(sira===seviniyor){seviniyor=0;yap('yuz-acik');}});
      oyunSesi('parilti');
      for(const el of [svg,yuz])an.hareket(el,[{transform:'none'},{transform:'translateY(-6%) scale(1.06)',offset:.4},{transform:'none'}],{duration:420,easing:'ease-out'});
    });
    oku('boya-uyandi',()=>{bitisZamani=window.setTimeout(ilerle,2600);});
  }
  function tamamla(geriYukleme=false){
    bittiMi=true;bos.kapat();ana.classList.remove('boy-hatirlat');birak();ana.classList.add('boy-tamam');tekrar.disabled=true;
    fircayiSakla();degisiklik=true;sakla();goster(100);oyunSesi('birles');
    const uyan=!geriYukleme&&harfYuzuAcik()&&!azHareket();
    bitisZamani=window.setTimeout(uyan?harfiUyandir:ilerle,Math.max(650,geriYukleme?0:bitisAni()));
  }
  function sur(a:Nokta,b:Nokta){
    const nokta=(p:Nokta)=>p.x.toFixed(1)+' '+p.y.toFixed(1);
    if(!iz){iz=document.createElementNS(svgNs,'path');murekkep.append(iz);komutlar='M'+nokta(a);}
    komutlar+=' L'+nokta(b)+(a.x===b.x&&a.y===b.y?' l.01 0':'');
    iz.setAttribute('d',komutlar);
    // Aynı bölgenin kenarındaki fırça izi de, yüzde değişmese bile geri gelmeli.
    kayitIste();
    let degisti=false;
    for(const grup of gruplar){
      // Nokta ve çengelleri ana gövde taranırken kazara tamamlamayı önle.
      for(const n of grup.noktalar){
        if(!n.boyali&&uzaklikKaresi(n,a,b)<=grup.mesafe**2){
          n.boyali=true;grup.islenen++;boyanan++;degisti=true;
        }
      }
    }
    if(!degisti)return;
    if(boyanan>=toplam*(kucukGrup?.62:.86)&&gruplar.every(g=>g.islenen>=g.noktalar.length*(kucukGrup?.4:.66))){tamamla();return;}
    goster(Math.floor(boyanan*100/toplam));
  }
  function konumAl(e:PointerEvent){
    const m=svg.getScreenCTM();return m?new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse()):undefined;
  }
  svg.onpointerdown=e=>{
    if(kapali||bittiMi||parmak!==null||e.button!==0)return;
    let p:Nokta|undefined=konumAl(e);if(!p)return;
    if((e.pointerType==='touch'||e.pointerType==='pen')&&ana.classList.contains('boy-isaret')){
      // Küçük ekranda noktanın çevresi de dokunma hedefidir. En yakın tek noktayı boya.
      const matris=svg.getScreenCTM();
      let mesafe=22;
      for(const grup of gruplar){
        if(!matris||grup.noktalar.length!==1||grup.islenen)continue;
        const n=grup.noktalar[0],ekran=new DOMPoint(n.x,n.y).matrixTransform(matris);
        const uzaklik=Math.hypot(e.clientX-ekran.x,e.clientY-ekran.y);
        if(uzaklik<mesafe){mesafe=uzaklik;p=n;}
      }
    }
    e.preventDefault();svg.focus({preventScroll:true});parmak=e.pointerId;svg.setPointerCapture(e.pointerId);
    bos.sifirla();ana.classList.remove('boy-hatirlat');
    onceki=p;sur(p,p);
  };
  function hareket(e:PointerEvent){
    if(parmak!==e.pointerId||!onceki||bittiMi)return;
    const konum=konumAl(e);if(konum){sur(onceki,konum);if(!bittiMi)onceki=konum;}
  }
  svg.onpointermove=hareket;
  svg.addEventListener('pointerdown',fircayiTasi);svg.addEventListener('pointermove',fircayiTasi);
  svg.addEventListener('pointerup',fircayiSakla);svg.addEventListener('pointercancel',fircayiSakla);
  svg.onpointerup=e=>{if(parmak===e.pointerId){hareket(e);birak();sakla();if(!bittiMi)bos.kur();}};
  svg.onpointercancel=svg.onlostpointercapture=e=>{if(parmak===e.pointerId){birak();sakla();}};
  svg.onkeydown=e=>{
    if(!['Enter',' '].includes(e.key))return;
    e.preventDefault();
    if(kapali||bittiMi||parmak!==null||e.repeat)return;
    const hedef=gruplar.find(g=>g.islenen<g.noktalar.length)?.noktalar.find(n=>!n.boyali);
    if(hedef){bos.sifirla();sur(hedef,hedef);birak();sakla();if(!bittiMi)bos.kur();}
  };
  function gorunurluk(){if(document.hidden)sakla();else if(bittiMi)ilerle();}
  function ekranDegisti(){if(parmak!==null){birak();sakla();}}
  const yon=matchMedia('(orientation: portrait)');
  yon.addEventListener('change',ekranDegisti);
  window.addEventListener('resize',ekranDegisti);
  document.addEventListener('visibilitychange',gorunurluk);
  window.addEventListener('pagehide',sakla);
  // Çocuk boyamaya başlamaz ya da yarıda bırakırsa Ceren yönergeyi yineler, sıradaki yer halkayla belirir.
  const bos=bosBekleyici(()=>{
    if(bittiMi||kapali||parmak!==null)return;
    ana.classList.remove('boy-hatirlat');void ana.offsetWidth;ana.classList.add('boy-hatirlat');
    yonerge();
  },undefined,()=>{
    if(bittiMi||kapali||parmak!==null)return;
    ana.classList.remove('boy-hatirlat');void ana.offsetWidth;ana.classList.add('boy-hatirlat');
    return {nereden:konum};
  });
  function yonerge(){
    if(bittiMi)return;
    bos.dur();sonIpucu=-1;
    if(ana.classList.contains('boy-isaret')){isaretIpucu(true);bos.kur();}
    // Başlanacak yer Ceren konuşurken de görünür (ilk 3 saniye); çocuk dokununca söner.
    else{if(!azHareket())ana.classList.add('boy-hatirlat');oku('boya-basla',()=>{if(!bittiMi&&!kapali&&parmak===null)bos.kur();});}
  }
  tekrar.onclick=yonerge;
  if(kayit&&kayit.alan.length===toplam){
    let i=0;
    for(const g of gruplar)for(const n of g.noktalar)if(kayit.alan[i++]==='1'){n.boyali=true;g.islenen++;boyanan++;}
    for(const d of kayit.izler){const p=document.createElementNS(svgNs,'path');p.setAttribute('d',d);murekkep.append(p);}
  }
  goster(Math.floor(boyanan*100/toplam));baslangicKaydi=false;
  if(kayit?.tamam&&kayit.alan.length===toplam)tamamla(true);else tekrar.click();
  return ()=>{clearTimeout(bitisZamani);an.durdur();bos.kapat();sakla();kapali=true;birak();cerenSustur();yon.removeEventListener('change',ekranDegisti);window.removeEventListener('resize',ekranDegisti);document.removeEventListener('visibilitychange',gorunurluk);window.removeEventListener('pagehide',sakla);ana.remove();};
}

