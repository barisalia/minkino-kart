// Tek deney tezgâhı. Önce aynı nesnenin iki olası davranışını gör, sonra gerçekten dene.
import { cevir } from '../../../src/dil/tercih';
import { CEKER, M_ADI, mSonucSozu, mSorSozu, miknatisNesneleri, type MNesne, type YasKumesi } from '../deney-mantik';
import { MK_ROZET, KINO_BAS, icinde, orta, type Nokta, acilisSozu } from './kurallar';
import { cizim, parca, yer } from './cizimler';
import { AZ_HAREKET, bekle, bitis, bosta, tekSecim, fonNoktasi, isaretle, kaydir, konum, poz, zipla, type Sahne } from './sahne';
import { efekt, onYukle, soyle } from './ses';
import './miknatis.css';

export const MK_MIKNATIS = {x:135,y:569,w:204,h:208};
export const MK_TEPSI = {x:1166,y:807,w:398,h:87};
const YUVA=orta(MK_MIKNATIS), TEPSI=orta(MK_TEPSI);
export const mkYer=(i:number,adet=5):Nokta=>({x:756+(i-(adet-1)/2)*172, y:836});
const etiket: Record<MNesne,string> = {
  'kavanoz-kapagi':'Jar lid','teneke-kutu':'Tin can','metal-kova':'Metal bucket','tahta-blok':'Wooden block',
  'plastik-kasik':'Plastic spoon',silgi:'Eraser',anahtar:'Brass key',
};
// Geniş kapakla dik kovanın tabanı aynı çizgide olsun. Kutu görseli her boyda orantılı kalır.
const boy: Record<MNesne,[number,number]> = {
  'kavanoz-kapagi':[146,68], 'teneke-kutu':[138,125], 'metal-kova':[121,169],
  'tahta-blok':[144,134],silgi:[146,104],'plastik-kasik':[156,107],anahtar:[148,148],
};
const olcu=(n:MNesne,k=1)=>({w:boy[n][0]*k,h:boy[n][1]*k});
const ortasi=(e:HTMLElement):Nokta=>({x:(parseFloat(e.style.left)+parseFloat(e.style.width)/2)*16.72,
  y:(parseFloat(e.style.top)+parseFloat(e.style.height)/2)*9.41});
const kisit=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const durus=(p:Nokta):Nokta=>{
  // Kino'nun yüzünü örtme. Tepsiye inerken sağ sınırı yumuşakça aç.
  const t=kisit((p.y-515)/159,0,1);
  const sag=1053+(1454-1053)*t*t*(3-2*t);
  return {x:kisit(p.x,218,sag),y:kisit(p.y,185,670)};
};
const gozAd=(i:number)=>'gozluksuz'+(i?'-'+i:'');
const suresi=[220,96,140,460,115,420];

export async function miknatis(s:Sahne,kume:YasKumesi,gelis:number,masaya:()=>void) {
  const nesneler=miknatisNesneleri(kume,gelis), tahminli=kume!=='minik';
  const {kok}=s;
  kok.dataset.deney='miknatis';
  kok.dataset.adim='giris';
  onYukle(['mk-giris','mk-yaklastir','cm-mk-gozluk','cm-mk-gezdir',...nesneler.flatMap(n=>[mSorSozu(n),mSonucSozu(n)])]);
  for(const ad of ['mk-gozluk',...suresi.map((_,i)=>'kino-gozluk-'+gozAd(i))]){
    const u=cizim(ad);if(u)new Image().src=u;
  }
  const tepsi=yer(parca('mk-tepsi','cm-mk-tepsi',cevir('Tepsi','Tray'),true),MK_TEPSI);
  const mik=yer(parca('mk-miknatis','cm-mk-miknatis',cevir('Mıknatıs','Magnet'),true),MK_MIKNATIS);
  mik.dataset.kendi='evet';
  const pati=yer(parca('th-ipucu','cm-mk-pati'),{x:0,y:0,w:114,h:102});
  pati.hidden=true;
  kok.append(tepsi,mik,pati);
  const el=new Map<MNesne,HTMLElement>();
  const yuvalar=new Map<MNesne,Nokta>();
  const yapisan:MNesne[]=[], toplanan:MNesne[]=[];
  let gozluk:Promise<void>|undefined;
  function ekle(n:MNesne,x:number) {
    const e=parca('mk-'+n,'cm-nesne cm-mk-parca',cevir(M_ADI[n],etiket[n]),true);
    e.dataset.nesne=n;
    const p={x,y:872-boy[n][1]/2};
    yuvalar.set(n,p);
    konum(e,p,olcu(n));
    kok.append(e);el.set(n,e);
    return e;
  }
  nesneler.forEach((n,i)=>ekle(n,mkYer(i,nesneler.length).x));
  await soyle(acilisSozu('miknatis',gelis));
  if(!s.canli())return;

  async function gozlukSurprizi(){
    const goz={x:1315,y:377};
    const u=()=>{const a=mik.getBoundingClientRect();return fonNoktasi(kok,{clientX:a.left+a.width/2,clientY:a.bottom+a.height*.198});};
    const g=yer(parca('mk-gozluk','cm-mk-gozluk'),{x:goz.x-96,y:goz.y-43,w:192,h:86});
    kok.append(g); efekt('miknatis');
    const soz=soyle('cm-mk-gozluk');
    // Gözlük sürükleme sırasında da iki kutbun altında kalır.
    const bas=performance.now();
    let frame=0;
    const izle=()=>{
      if(!s.canli()||!g.isConnected)return;
      const t=AZ_HAREKET?1:kisit((performance.now()-bas)/265,0,1);
      const agirlik=t*t*(3-2*t), hedef=u();
      konum(g,{x:goz.x+(hedef.x-goz.x)*agirlik,y:goz.y+(hedef.y-goz.y)*agirlik-24*Math.sin(Math.PI*t)});
      frame=requestAnimationFrame(izle);
    };
    izle();
    try{
      for(let i=0;i<suresi.length;i++){
        if(!s.canli())return;
        poz(s.kino,'kino-gozluk',gozAd(i));
        await bekle(suresi[i]);
      }
    }finally{cancelAnimationFrame(frame);}
    if(!s.canli())return;
    await kaydir(g,ortasi(g),goz,340,50);
    g.remove();
    if(s.canli()){poz(s.kino,'kino-gozluk','bekle');efekt('cit',.56);}
    await soz;
  }

  // Aynı mıknatısın kutuplarına asılan eşyalar parmağı birlikte izler.
  const asili=(m:Nokta,i:number,adet:number)=>({x:m.x+(adet===1?-72:(i-(adet-1)/2)*(adet===2?141:77)),y:m.y+98+olcu(yapisan[i],.61).h/2});
  function tasi(p:Nokta) {
    konum(mik,p);
    yapisan.forEach((n,i)=>konum(el.get(n)!,asili(p,i,yapisan.length)));
  }
  async function gotur(p:Nokta,ms:number,yay=0) {
    const kay=(e:HTMLElement,son:Nokta)=>kaydir(e,ortasi(e),son,ms,yay);
    await Promise.all([kay(mik,p),...yapisan.map((n,i)=>kay(el.get(n)!,asili(p,i,yapisan.length)))]);
  }
  const tepsiyeYakin=(p:Nokta)=>p.x>=1146&&p.y>621;
  const yakinda=(p:Nokta,n:MNesne)=>{
    const b=yuvalar.get(n)!;
    return Math.abs(p.x-b.x)<100 && p.y>=b.y-boy[n][1]/2-135;
  };
  function ipucu(hedef:Nokta) {
    if(!s.canli()||AZ_HAREKET)return;
    const p=ortasi(mik);
    pati.hidden=false;
    const a=kaydir(pati,p,hedef,1280,58);
    void a.then(()=>{pati.hidden=true;});
  }
  function durdur() {
    pati.hidden=true;
    pati.getAnimations().forEach(a=>a.cancel());
  }

  // Tek tutuşta parmağı bırakmak gerekmez. Sürükleyemeyen çocuk hedef nesneye dokunarak da deneyebilir.
  function gezdir(n:MNesne|null):Promise<void>{
    return new Promise(coz=>{
      const dinle=new AbortController(), opt={signal:dinle.signal};
      const hedef=n?el.get(n)!:tepsi;
      const b=n?yuvalar.get(n)!:TEPSI;
      const bitisNoktasi={x:b.x,y:n?b.y-boy[n][1]/2-130:650};
      const dur=bosta(kok,()=>{ipucu(bitisNoktasi);if(n)void soyle('mk-yaklastir');});
      let id:number|undefined, mesgul=false;
      mik.classList.add('cm-mk-hazir');
      if(!n)isaretle(tepsi,true);
      const temizle=()=>{
        dinle.abort(); dur(); durdur();mik.classList.remove('cm-mk-hazir','cm-tutuluyor');
        isaretle(tepsi,false);
      };
      async function varis(){
        if(mesgul||!s.canli())return;
        mesgul=true; temizle();
        await gotur(bitisNoktasi,id==null?475:140,id==null?75:0);
        coz();
      }
      function birak(){
        id=undefined;mik.classList.remove('cm-tutuluyor');
        if(!mesgul){
          mesgul=true;
          void gotur(YUVA,320,32).then(()=>{mesgul=false;});
        }
      }
      function yaklas(e:PointerEvent) {
        if(id!==e.pointerId||mesgul||!s.canli())return;
        const p=fonNoktasi(kok,e);
        tasi(durus(p));
        // Yavaş cihazda birkaç parmak hareketi tek olayda birleşir: aradaki noktalar da sayılır, hızlı geçiş gözlüğü atlamaz.
        const ara=e.getCoalescedEvents?.()??[];
        if(!gozluk&&!yapisan.length&&[...ara.map(x=>fonNoktasi(kok,x)),p].some(x=>icinde(x,KINO_BAS)))gozluk=gozlukSurprizi();
        if(n?yakinda(p,n):tepsiyeYakin(p))void varis();
      }
      mik.addEventListener('pointerdown',e=>{
        if(!e.isPrimary||id!=null||mesgul)return;
        durdur();id=e.pointerId;
        mik.classList.add('cm-tutuluyor');efekt('tik');
        try{mik.setPointerCapture(id);}catch{birak();}
      },opt);
      mik.addEventListener('pointermove',yaklas,opt);
      mik.addEventListener('pointerup',e=>{
        if(e.pointerId!==id)return;
        yaklas(e);
        if(!mesgul)birak();
      },opt);
      for(const event of ['pointercancel','lostpointercapture'] as const) mik.addEventListener(event,e=>{
        if(e.pointerId===id)birak();
      },opt);
      hedef.addEventListener('click',()=>{if(id==null)void varis();},opt);
      mik.addEventListener('click',e=>{if(!e.detail)void varis();else if(id==null)ipucu(bitisNoktasi);},opt);
    });
  }

  async function tahmin(n:MNesne){
    delete kok.dataset.tahmin;
    kok.dataset.adim='tahmin';
    const kartlar=[true,false].map((ceker,i)=>{
      const ad=ceker?cevir('Çeker','It sticks'):cevir('Çekmez','It stays on the table');
      const k=yer(document.createElement('button'),MK_ROZET(i));
      k.type='button';
      k.className='cm-parca cm-tahmin cm-mk-secim';
      k.dataset.tahmin=ceker?'ceker':'cekmez'; k.setAttribute('aria-label',ad);
      k.append(parca('mk-rozet-'+k.dataset.tahmin,'cm-mk-ornek'),parca('mk-'+n,'cm-mk-ornek-nesne'));
      kok.append(k);return k;
    });
    await new Promise<void>(coz=>{
      for(const k of kartlar) {
        tekSecim(k,()=>{
          if(!s.canli())return;
          for(const z of kartlar)z.disabled=true;
          k.classList.add('cm-secildi');
          kok.dataset.tahmin=k.dataset.tahmin;
          efekt('tik');coz();
        });
      }
    });
    if(!s.canli())return;
    await Promise.all([soyle('bakalim'),bekle(300)]);
    kartlar.forEach(k=>k.remove());
  }

  async function sinama(n:MNesne){
    const e=el.get(n)!;
    e.classList.add('cm-mk-sira');
    kok.dataset.adim='soru';kok.dataset.nesne=n;
    const soru=soyle(mSorSozu(n));
    if(tahminli) {
      // Sesi bekleyip dokunmayı kilitleme. Aynı iki küçük hareket soruyu sessiz de gösterir.
      await tahmin(n);
    } else await soru;
    if(!s.canli())return;
    kok.dataset.adim='cek';
    if(n===nesneler[0])void soyle('cm-mk-gezdir');
    await gezdir(n);
    if(!s.canli())return;
    kok.dataset.adim='gozlem';
    e.classList.remove('cm-mk-sira');
    if(gozluk)await gozluk;
    if(!s.canli())return;
    const m=ortasi(mik);
    if(CEKER[n]) {
      const bas=ortasi(e);
      yapisan.push(n);
      e.classList.add('cm-mk-asili');
      const b=olcu(n,.61);
      konum(e,bas,b);
      await Promise.all(yapisan.map((a,i)=>{
        const z=el.get(a)!;
        return kaydir(z,ortasi(z),asili(m,i,yapisan.length),280,0,'cubic-bezier(.65,0,.86,.55)');
      }));
      if(!s.canli())return;
      efekt('miknatis');
      await gotur({x:m.x,y:m.y-90},290);
    }else{
      // Ahşap, plastik ve pirinç yerinde kalır. Yalnız mıknatıs kalkar.
      efekt('boing',.58);
      await gotur({x:m.x,y:m.y-110},380);
    }
    if(!s.canli())return;
    e.dataset.sonuc=CEKER[n]?'cekti':'cekmedi';
    if(CEKER[n])poz(s.kino,'kino-gozluk','sevinc',1180);
    else if(n==='anahtar')poz(s.kino,'kino-gozluk','saskin',1550);
    if(tahminli&&kok.dataset.tahmin===(CEKER[n]?'ceker':'cekmez')){
      poz(s.ceren,'ceren-onluk','sevinir',1100);efekt('ting',.42);
    }
    await Promise.all([soyle(mSonucSozu(n)),bekle(815)]);
    if(s.canli())await gotur(YUVA,495,70);
  }

  async function birak(){
    if(!yapisan.length)return;
    const grup=yapisan.splice(0);
    const sayi=nesneler.filter(n=>CEKER[n]).length;
    await Promise.all(grup.map((n,i)=>{
      const e=el.get(n)!;
      const hedef={x:TEPSI.x+(toplanan.length+i-(sayi-1)/2)*116,y:860-olcu(n,.61).h/2};
      return kaydir(e,ortasi(e),hedef,240+i*80,0,'ease-in');
    }));
    if(!s.canli())return;
    for(const n of grup)el.get(n)!.classList.remove('cm-mk-asili');
    toplanan.push(...grup);
    kok.dataset.tepsi=String(toplanan.length);efekt('klank');
    zipla(tepsi);
  }
  for(const n of nesneler){
    if(!s.canli())return;
    await sinama(n);
  }
  if(!s.canli())return;
  if(yapisan.length){
    kok.dataset.adim='tepsi';
    await gezdir(null);
    if(!s.canli())return;
    await birak();await gotur(YUVA,560,114);
  }
  if(tahminli&&s.canli()){
    kok.dataset.adim='surpriz';
    // Anahtar, tepsiye kaldırılan çelik nesnelerden birinin tam yerine gelir.
    const a=ekle('anahtar',yuvalar.get(toplanan[Math.floor(toplanan.length/2)])!.x);
    zipla(a);
    await soyle('mk-surpriz');
    if(!s.canli())return;
    await sinama('anahtar');
    if(!s.canli())return;
    if(kume==='bes')await soyle('mk-neden');
  }
  if(!s.canli())return;
  await soyle('mk-sonuc');
  if(!s.canli())return;
  await bitis(s,'mk-cikartma',masaya);
  if(!s.canli())return;

  // Çıkartmadan sonra tepsiye dokununca kendi deneyi başlar. Birden çok çeliği tek süpürüşte kaldırabilir.
  kok.dataset.kesif='hazir';
  const tum=Array.from(el.keys());
  let eskiSonuclar:Map<MNesne,string|undefined>, elde=0;
  let parmak:number|undefined, mesgul=false, son:MNesne|undefined;
  tepsi.classList.add('cm-mk-serbest');
  tepsi.onclick=async()=>{
    if(mesgul||parmak!=null||!toplanan.length||!s.canli())return;
    mesgul=true;
    tepsi.classList.remove('cm-mk-serbest');
    kok.dataset.kesif='oyna';kok.dataset.tepsi='0';
    efekt('tikir');
    toplanan.length=0;yapisan.length=0;
    const koltuklar=tum.map((_,i)=>392+i*(700/(tum.length-1)));
    // Turu kendi kendine ezberletmeden her seferinde farklı merkezlere.
    const kayma=1+Math.floor(Math.random()*(tum.length-1));
    await Promise.all([...tum.map((n,i)=>{
      const z=el.get(n)!,bas=ortasi(z);
      const p={x:koltuklar[(i+kayma)%tum.length],y:872-olcu(n,.86).h/2};
      yuvalar.set(n,p);
      z.classList.remove('cm-mk-asili');
      konum(z,bas,olcu(n,.86)); delete z.dataset.sonuc;
      return kaydir(z,bas,p,510,135);
    }),gotur(YUVA,450,110)]);
    mesgul=false;
  };
  mik.classList.add('cm-mk-hazir');
  mik.addEventListener('pointerdown',e=>{
    if(mesgul||!e.isPrimary||parmak!=null||!s.canli())return;
    if(kok.dataset.kesif==='hazir'){tepsi.click();return;}
    parmak=e.pointerId;elde=yapisan.length;
    eskiSonuclar=new Map(tum.map(n=>[n,el.get(n)!.dataset.sonuc]));
    try{mik.setPointerCapture(parmak);}catch{parmak=undefined;return;}
    mik.classList.add('cm-tutuluyor');efekt('tik');
  });
  function dene(e:PointerEvent){
    if(parmak!==e.pointerId||mesgul||!s.canli())return;
    const p=fonNoktasi(kok,e),m=durus(p);
    tasi(m);
    const n=tum.filter(n=>!yapisan.includes(n)&&!toplanan.includes(n)&&yakinda(p,n))
      .sort((a,b)=>Math.abs(p.x-yuvalar.get(a)!.x)-Math.abs(p.x-yuvalar.get(b)!.x))[0];
    if(n!==son){
      son=n;
      if(n){
        const a=el.get(n)!;
        if(CEKER[n]){
          const bas=ortasi(a);
          yapisan.push(n);a.classList.add('cm-mk-asili');
          konum(a,bas,olcu(n,.61));
          tasi(m);
          const b=ortasi(a);
          void kaydir(a,bas,b,175);
          a.dataset.sonuc='cekti';efekt('miknatis');
        }else{
          a.dataset.sonuc='cekmedi';efekt('tik',.38);
        }
      }
    }
    isaretle(tepsi,yapisan.length>0);
  }
  mik.addEventListener('pointermove',dene);
  async function sonlandir(e:PointerEvent){
    if(parmak!==e.pointerId||!s.canli())return;
    const koy=e.type==='pointerup'&&tepsiyeYakin(fonNoktasi(kok,e));
    parmak=undefined;son=undefined;mesgul=true;
    mik.classList.remove('cm-tutuluyor');
    if(e.type!=='pointerup'){
      // İşletim sisteminin kestiği hareket yeni bir gözlem veya kalıcı
      // toplama sayılmaz. Daha önce elde kalmış parçalar yine elde kalır.
      const iade=yapisan.splice(elde);
      for(const [n,once] of eskiSonuclar){
        const z=el.get(n)!;
        if(once===undefined)delete z.dataset.sonuc;
        else z.dataset.sonuc=once;
      }
      await Promise.all(iade.map(n=>{
        const z=el.get(n)!;
        z.getAnimations().forEach(a=>a.cancel());
        const bas=ortasi(z);
        z.classList.remove('cm-mk-asili');
        konum(z,bas,olcu(n,.86));
        return kaydir(z,bas,yuvalar.get(n)!,255,45);
      }));
      if(!s.canli())return;
      isaretle(tepsi,!!yapisan.length);
    }
    if(koy&&yapisan.length){
      await gotur({x:TEPSI.x,y:650},165);
      if(!s.canli())return;
      await birak();
      isaretle(tepsi,false);
      if(toplanan.length===nesneler.filter(n=>CEKER[n]).length){
        poz(s.kino,'kino-gozluk','sevinc',1800);efekt('pirilti');
        tepsi.classList.add('cm-mk-serbest');
        kok.dataset.kesif='hazir';
      }
    }
    if(!s.canli())return;
    await gotur(YUVA,390,54);mesgul=false;
  }
  for(const a of ['pointerup','pointercancel','lostpointercapture'] as const)mik.addEventListener(a,sonlandir);
}
