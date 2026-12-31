import './a-merdiveni.css';
import { dokunDaveti } from '../../hazirlik/src/parlat';
import { elGoster, elSakla, nokta } from './ipucu-eli';
import { finalSesi } from './final-ses';
import { kucukGrup } from './yas-grubu';
import golge from '../../assets/alfabe/gecit/24/golge.webp?url';

const resimler = import.meta.glob<string>('../../assets/alfabe/merdiven/*.webp', {eager:true, query:'?url', import:'default'});
const url = (ad:string) => resimler['../../assets/alfabe/merdiven/'+ad+'.webp'];
const duraklar = ['giris','kapali','sol','sag','tahta','hazir','orta','tepe','ikinci','ucuncu'] as const;
type Durak = typeof duraklar[number];
export function aIziOku(iz:unknown):Durak|undefined {
  return duraklar.find(d => d === iz);
}
const sinir = (t:number) => Math.max(0,Math.min(1,t));
const yumusat = (p:number) => sinir(p)**2*(3-2*sinir(p));
const ara = (a:number,b:number,p:number) => a+(b-a)*sinir(p);
const yay = (p:number) => 4*sinir(p)*(1-sinir(p));

// Hücreden kırpılan özgün çizimin oyun yüksekliği ve yatay dayanak noktası.
// Ayakta taban ortası, havada ağırlık merkezi, otururken kalça esas alınır.
const olcu:Record<string,number[][]> = {
  zip1:[[417,.56],[400,.50],[367,.46],[429,.39]],
  zip2:[[408,.43],[389,.47],[394,.46],[395,.45]],
  zip3:[[416,.49],[425,.52],[353,.51],[388,.48]],
  adim1:[[413,.50],[413,.40],[448,.39],[454,.23]],
  adim2:[[403,.76],[420,.71],[407,.66],[405,.55]],
  uzan:[[410,.515],[409,.40],[416,.42],[428,.39]],
  otur1:[[421,.43],[415,.50],[372,.47],[348,.50]],
  otur2:[[390,.54],[337,.48],[350,.49],[369,.50]],
  burun:[[405,.53],[405,.53],[410,.53],[395,.46]],
  sepet:[[357,.48],[363,.48],[365,.49],[343,.52]],
  bas:[[366,.49],[326,.51],[365,.49],[365,.49]],
  kinoye1:[[412,.55],[411,.55],[412,.55],[410,.55]],
  kinoye2:[[395,.55],[396,.53],[401,.55],[404,.54]],
  lokumye1:[[347,.43],[348,.43],[349,.45],[348,.43]],
  lokumye2:[[351,.44],[350,.44],[358,.44],[358,.44]]
};
export function aMerdiveniKur(alan:HTMLElement, iz:Durak|undefined, yaz:(d:Durak)=>void, bitti:()=>void) {
  const sahne=document.createElement('section'), dunya=document.createElement('div');
  sahne.className='am';
  sahne.setAttribute('aria-label','A Merdiveni');
  sahne.setAttribute('data-cila-yok','');
  sahne.append(dunya);
  alan.replaceChildren(sahne);
  let durak:Durak=iz??'giris', kapandi=false, mesgul=true, oran=1, raf=0, elSaati=0;
  const yuklu=new Map<string,HTMLImageElement>();
  function parca(ad:string, sira:number, etiket='') {
    const e=document.createElement('button');
    e.type='button'; e.className='am-'+ad;
    e.style.zIndex=String(sira);
    e.disabled=true;
    if(etiket) e.setAttribute('aria-label',etiket);
    else e.setAttribute('aria-hidden','true');
    const im=new Image(); im.alt=''; im.draggable=false;
    e.append(im); dunya.append(e);
    return e;
  }
  type P=HTMLButtonElement;
  const gok=parca('gok',0), cayir=parca('cayir',0), fon=parca('fon',0), kg=parca('kg',1), lg=parca('lg',1), mg=parca('mg',1);
  const kapali=parca('kapali',5,'Merdiveni aç'), sol=parca('sol',4,'Sol ayağı sola çek'), sag=parca('sag',4,'Sağ ayağı sağa çek');
  const tepe=parca('tepe',6), tahta=parca('tahta',9,'Tahtayı ortaya tak');
  const kino=parca('kino',8,'Kino’yu yukarı çıkar'), lokum=parca('lokum',5), on=parca('on',12);
  const meyve=[1,2,3].map(i=>parca('armut'+i,10,i+'. armudu kopar'));
  const ari=parca('ari',14);
  const parcalar=[...dunya.querySelectorAll('button')];
  function koy(e:P,ad:string,x:number,y:number,w:number,h:number) {
    if(e.dataset.poz!==ad) {
      e.dataset.poz=ad;
      (e.firstChild as HTMLImageElement).src=ad==='golge'?golge:url(ad);
    }
    e.hidden=false;
    Object.assign(e.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  }
  function poz(e:P,ad:string,i:number,x:number,y:number) {
    const isim=ad+'-'+i, res=yuklu.get(isim)!;
    const [h,p]=olcu[ad][i], w=h*res.naturalWidth/res.naturalHeight;
    koy(e,isim,x-p*w,y-h,w,h);
    return {x:x-p*w,y:y-h,w,h};
  }
  const k=(ad:string,i:number,x:number,y:number)=>poz(kino,ad,i,x,y);
  const tahtaX=1096, mx=716, ust=561, orta=680, yer=798, yan=407;
  let solaKayma=['sol','sag','hazir','tahta'].includes(durak)?1:0;
  function ayaklar(a:number,b:number) {
    const x=mx;
    const h=252-31*(1-Math.min(1,a,b));
    const y=820-h+100*Math.max(0,a-1,b-1);
    for(const [e,p,isaret] of [[sol,a,-1],[sag,b,1]] as const) {
      const w=184, cx=x+isaret*40;
      koy(e,'ayak',cx-.84*w,y,w,h);
      e.style.transformOrigin='84% 2%';
      e.style.transform='rotate('+isaret*(1-p)*30+'deg) scaleX('+(-isaret)+')';
    }
    koy(tepe,'tepe',x-101,y-21,202,43);
    koy(mg,'golge',x-234,806,468,24);
  }
  const meyveYerleri=[[980,81,94,152],[1202,45,86,136],[1370,65,86,140]];
  function dal(i:number) {
    const [x,y,w,h]=meyveYerleri[i];
    koy(meyve[i],'armut',x-w/2,y,w,h);
  }
  function meyveKoy(i:number,x:number,y:number,boy=110) {
    koy(meyve[i],'armut',x-boy*.33,y-boy,boy*.66,boy);
  }
  // Sepetin ön dudağı aynı pozun kırpılmış ön katmanı. Meyve pençelerin arkasında kalır.
  let sepetSayisi=0;
  function l(ad='sepet',i=0) {
    const {x,y,w,h}=poz(lokum,ad,i,1226,745);
    const kes=(ad==='bas'?[.591,.57,.59,.59]:[.578,.585,.527,.597])[i];
    const sx=x+w*.275, sy=y+h*kes;
    koy(on,ad+'-'+i,x,y,w,h);
    on.style.clipPath='inset('+kes*100+'% 47% 0 0)';
    for(let j=0;j<sepetSayisi;j++) meyveKoy(j,sx+[-24,25,0][j],sy+[39,39,19][j],96);
    return {sx,sy,bas:y+6};
  }
  function kadraj() {
    const w=sahne.clientWidth,h=sahne.clientHeight;
    oran=Math.min(w/1340,h/852);
    if(!oran) return;
    // Dikey ekranda kadrajın fazla yüksekliğini üstten ve alttan fon taşır.
    const gen=w/oran;
    kamera(solaKayma);
    // Dal ve sap daima aynı noktada. Ek en yalnız çok geniş telefonlarda kullanılır.
    const fw=Math.max(1846,gen*1.04), fh=865;
    const fark=Math.max(0,(h/oran-852)/2);
    for(const [e,alt] of [[gok,false],[cayir,true]] as const) {
      if(fark<1) { e.hidden=true; continue; }
      koy(e,'fon',980-980*fw/1846,alt?852-4*fark:-fark,fw,(alt?5:20)*fark);
      e.style.clipPath=alt?'inset(80% 0 0)':'inset(0 0 95%)';
    }
    koy(fon,'fon',980-980*fw/1846,-13,fw,fh);
    for(const [i,u] of [[1,1202],[2,1370]]) {
      meyveYerleri[i][0]=980+(u-980)*fw/1846;
      if(!mesgul&&i>=sepetSayisi) dal(i);
    }
    if(!mesgul) ipucu();
  }
  function kamera(t:number) {
    solaKayma=t;
    const gen=sahne.clientWidth/oran;
    const cx=ara(1009-145*t,923,(gen-1226)/620);
    dunya.style.transform='translate('+(sahne.clientWidth/2-cx*oran)+'px,'+(sahne.clientHeight/2-426*oran)+'px) scale('+oran+')';
  }
  const ro=new ResizeObserver(()=>{if(yuklu.has('fon')&&sahne.dataset.durum) kadraj();});
  ro.observe(sahne);
  let cikSaati = 0;
  const ses = finalSesi(alan,'a-merdiven',()=>{
    if(mesgul) return;
    switch(durak) {
      case 'kapali':case 'sol':case 'sag':return 'ayak';
      case 'tahta':return 'tahta';
      case 'hazir':case 'orta':
        clearTimeout(cikSaati);
        return 'cik';
      case 'tepe':case 'ikinci':case 'ucuncu':return 'armut';
    }
  });
  const { soyle } = ses;
  function oynat(ms:number, ciz:(p:number,i:number)=>void=()=>{}, adet=1) {
    return new Promise<void>(resolve=>{
      let t=0, son=performance.now();
      function ak(simdi:number) {
        if(kapandi) return;
        t+=Math.min(80,Math.max(0,simdi-son)); son=simdi;
        const p=sinir(t/ms);
        ciz(p,Math.min(adet-1,Math.floor(p*adet)));
        if(p>=1) resolve(); else raf=requestAnimationFrame(ak);
      }
      ak(son);
    });
  }
  const dizi=(n:number,ciz:(i:number,p:number)=>void)=>oynat(90*n,(p,i)=>ciz(i,p),n);
  function kilitle() {
    mesgul=true;
    clearTimeout(cikSaati);
    clearTimeout(elSaati); elSakla();
    for(const e of parcalar) { e.disabled=true; e.classList.remove('hat-parla'); }
  }
  function hedef() {
    switch(durak){
      case 'kapali':return kapali;
      case 'sol':return sag;
      case 'sag':return sol;
      case 'tahta':return tahta;
      case 'hazir':case 'orta':return kino;
      case 'tepe':return meyve[0];
      case 'ikinci':return meyve[1];
      case 'ucuncu':return meyve[2];
    }
  }
  function ipucu() {
    clearTimeout(elSaati); elSakla();
    elSaati=window.setTimeout(()=>{
      const e=hedef();
      if(!e||mesgul||kapandi||tutus) return;
      const r=e.getBoundingClientRect();
      const x=r.left+r.width/2,y=r.top+r.height/2;
      const d=dunya.getBoundingClientRect();
      const son=e===tahta?nokta(d.left+mx*oran,d.top+orta*oran)
        :e===kino?nokta(x+60*oran,y-130*oran)
        :[kapali,sol,sag].includes(e)?nokta(x+(e===sol?-135:135)*oran,y):null;
      elGoster({nereden:e,nereye:son});
    },kucukGrup?2700:4400);
  }
  let klavye=false;
  function bekle(d:Durak,soz?:string) {
    if(kapandi) return;
    durak=d; yaz(d);
    sahne.dataset.durum=d;
    mesgul=false;
    const e=hedef();
    if(e) {
      e.disabled=false;
      if(sahne.matches(':focus-within')||klavye) e.focus({preventScroll:true});
    }
    if(d==='tahta') kino.disabled=false;
    // Hemen basamağa dokunulursa uzun çıkış yönergesi armut anını kaplamasın.
    // Yalnız otomatik ipucu bekler, Kino ilk kareden itibaren dokunulabilir.
    if(soz==='cik') {
      cikSaati=window.setTimeout(()=>soyle('cik',()=>!mesgul && durak===d),180);
    } else if(soz) soyle(soz, () => {
      if(soz==='ayak') return durak==='kapali'||durak==='sol'||durak==='sag';
      return !mesgul && durak===d;
    });
    ipucu();
  }
  const davet=dokunDaveti(sahne,()=>{const e=hedef();return e?[e]:[]},{ilk:450,ara:2200,dursun:()=>mesgul||!!tutus});
  function yerde() {
    k('zip3',3,716,686);
    koy(kg,'golge',596,671,240,26);
    koy(mg,'golge',455,801,453,22);
    koy(kapali,'kapali',455,721,445,90);
  }
  async function giris() {
    sahne.dataset.durum='zipla';
    soyle('zipla');
    for(const boy of [72,110]) {
      await dizi(12,(i,p)=>{
        const havada=yay((p-.24)/.59);
        k('zip'+(1+Math.floor(i/4)),i%4,716+31*havada,686-boy*havada);
        l('sepet',i>=4&&i<=8?1:0);
      });
      await oynat(275);
    }
    yerde(); bekle('kapali','ayak');
  }
  function bosTahta(x=tahtaX,y=789) {
    koy(tahta,'tahta',x-116,y-20,232,40);
  }
  function taban(x=yan,y=yer) {
    koy(kg,'golge',x-110,y-14,220,24);
    k('zip1',0,x,y);
  }
  async function ac(sola:boolean) {
    const ilk=durak==='kapali';
    if(ilk) {
      // Yerdeki merdiven menteşesi yukarı döner, Kino yanına geçer.
      await dizi(8,(i,p)=>{
        const t=yumusat(p);
        kamera(t);
        const x=ara(716,yan,t),y=ara(686,yer,t);
        k('zip'+(1+Math.floor((i+2)/4)),(i+2)%4,x,y-58*yay(p));
        koy(kg,'golge',x-110,y-14,220,24);
        koy(kapali,'kapali',ara(455,688,t),ara(721,571,t),ara(445,281,t),86);
        kapali.style.transform='rotate('+90*t+'deg)';
      });
      kapali.hidden=true;
      taban();
    }
    const baslangic=ilk?0:acilan;
    await oynat(450,p=>{
      const t=ara(baslangic,1,yumusat(p));
      ayaklar(sola?t:ilk?0:1,sola?ilk?0:1:t);
    });
    if(ilk) bekle(sola?'sol':'sag');
    else {
      bosTahta(); bekle('tahta','tahta');
    }
  }
  async function kay() {
    sahne.dataset.durum='kaydi';
    let uyari=false;
    await dizi(4,i=>k('adim1',i,yan+[0,-26,-15,16][i],yer));
    await dizi(8,(i,p)=>{
      const t=yumusat((p-.05)*1.7);
      const yayil=1+.52*t;
      ayaklar(yayil,yayil);
      k(i<4?'otur1':'otur2',i%4,ara(yan,486,t),yer-28*yay(p*2)+14*t);
      koy(kg,'golge',yan-108+79*t,yer-14+14*t,230,24);
      if(i>=3 && !uyari) { uyari=true; soyle('kaydi'); }
    });
    await oynat(255,p=>{
      const t=yumusat(p);
      ayaklar(ara(1.52,1,t),ara(1.52,1,t));
      k('zip1',Math.round(2-2*t),ara(486,yan,t),ara(812,yer,t));
      koy(kg,'golge',ara(378,yan-110,t),ara(798,yer-14,t),220,24);
    });
    taban(); bekle('tahta');
  }
  async function tak() {
    const x=tahta.offsetLeft+116, y=tahta.offsetTop+20;
    await oynat(360,p=>bosTahta(ara(x,mx,yumusat(p)),ara(y,orta+16,yumusat(p))-28*yay(p)));
    sahne.dataset.durum='harf';
    soyle('harf');
    await oynat(620);
    await ses.bekle();
    bekle('hazir','cik');
  }
  // İki ayrı denge noktası var. Ön ayak basamağa erişince arka ayak yükselir.
  function basamak(ikinci:boolean,i:number,t:number) {
    if(!ikinci) kamera(1-yumusat((t-.37)/.63));
    const tabanX=ikinci?687:yan, y0=ikinci?orta:yer, y1=ikinci?ust:orta;
    const ileri=ikinci?761:653;
    // Kalkışta sol taban sabit. Sağ taban basınca öbür ayak ona katılır.
    if(i<4) {
      k('adim1',i,tabanX+[0,-30,-30,-21][i]+(ikinci?0:[0,0,15,43][i]),y0);
    } else {
      const x=i===7?(ikinci?722:687):ileri;
      k('adim2',i-4,x,y1+[70,74,22,0][i-4]);
    }
    kg.hidden=t>.4||ikinci;
  }
  function uzan(i=3) { k('uzan',i,722,ust); }
  async function cik() {
    const ikinci=durak==='orta';
    await dizi(8,(i,p)=>basamak(ikinci,i,p));
    if(!ikinci) { bekle('orta'); return; }
    await dizi(4,i=>uzan(i));
    bekle('tepe','armut');
  }
  async function sepete() {
    await oynat(850,p=>{
      const {sx,sy}=l('sepet',p<.48?0:p<.72?1:p<.91?2:3);
      const t=yumusat(p);
      meyveKoy(0,ara(980,sx-24,t),ara(233,sy+39,p*p),ara(152,96,t));
      uzan(3-Math.floor(3*t));
    });
    sepetSayisi=1; soyle('sepet');
    await dizi(4,i=>l('sepet',[3,2,1,0][i]));
    bekle('ikinci');
  }
  async function basina() {
    sahne.dataset.durum='lokum';
    const [x,y,,h]=meyveYerleri[1];
    await oynat(630,p=>{
      const z=l(p<.48?'sepet':'bas',p<.48?1:0);
      meyveKoy(1,ara(x,1225,p),ara(y+h,z.bas,p*p),ara(h,113,p));
    });
    soyle('bas');
    await dizi(5,(i,p)=>{
      const {bas}=l('bas',[1,1,2,0,2][i]);
      meyveKoy(1,1225,bas-26*yay(p),113);
    });
    sahne.dataset.durum='basta';
    await oynat(620);
    await oynat(730,p=>{
      const {sx,sy}=l('bas',p<.3?2:3);
      meyveKoy(1,ara(1225,sx+25,yumusat(p))-64*yay(p),ara(386,sy+39,p*p),ara(113,96,p));
    });
    sepetSayisi=2; l();
    bekle('ucuncu');
  }
  function uc(x:number,y:number,i:number) {
    const ad='ari-'+i%4, res=yuklu.get(ad)!;
    const h=83*res.naturalHeight/res.naturalWidth;
    koy(ari,ad,x-41.5,y-h,83,h);
  }
  async function uykucu() {
    const [x,y,,h]=meyveYerleri[2];
    k('burun',0,722,ust);
    const bx=765,by=ust-296;
    await dizi(15,(i,p)=>{
      const t=yumusat(p);
      uc(ara(x,bx,t),ara(y+h,by,t)-86*yay(p),i+2);
      if(p<.7) {
        const a=yumusat(p/.69);
        const {sx,sy}=l('sepet',a>.6?2:1);
        meyveKoy(2,ara(x,sx,a),ara(y+h,sy+19,a)-58*yay(a),ara(h,96,a));
      } else { sepetSayisi=3; l(); }
    });
    uc(bx,by,0); soyle('ari'); sahne.dataset.durum='burun';
    await oynat(1050);
    await dizi(10,(i,p)=>{
      const j=[0,1,1,2,2,3,3,0,0,0][i];
      k('burun',j,722,ust);
      const t=yumusat((p-.36)/.64);
      uc(ara(bx,469,t),ara([by,by-34,by-41,by][j],-6,t)-40*yay(t),i<4?0:i);
    });
    ari.hidden=true;
    await dizi(8,(i,p)=>basamak(true,7-i,1-p));
    await dizi(8,(i,p)=>basamak(false,7-i,1-p));
    taban();
    await dizi(4,i=>l('sepet',[0,1,2,3][i]));
    for(const e of [...meyve,lokum,on]) e.hidden=true;
    sahne.dataset.durum='isir';
    soyle('son');
    await dizi(8,i=>{
      const sayfa=i<4?'1':'2';
      k('kinoye'+sayfa,i%4,yan,yer);
      poz(lokum,'lokumye'+sayfa,i%4,1240,745);
    });
    await oynat(1900);
    await ses.bekle();
    if(!kapandi) bitti();
  }
  async function yap(e:P,sola=false) {
    if(mesgul||kapandi||e.disabled) return;
    kilitle();
    sahne.dataset.durum='hareket';
    if(e===kapali||e===sol||e===sag) return ac(sola||e===sol);
    if(e===tahta) return tak();
    if(e===kino) return durak==='tahta'?kay():cik();
    if(e===meyve[0]) return sepete();
    if(e===meyve[1]) return basina();
    if(e===meyve[2]) return uykucu();
  }
  type Tutus={e:P;id:number;x:number;y:number};
  let tutus:Tutus|undefined, acilan=0;
  function surukle(ev:PointerEvent) {
    if(!tutus||tutus.id!==ev.pointerId) return;
    const {e,x,y}=tutus;
    const dx=(ev.clientX-x)/oran,dy=(ev.clientY-y)/oran;
    if(e===tahta) bosTahta(Math.max(510,Math.min(1300,tahtaX+dx)),Math.max(490,Math.min(813,789+dy)));
    if(e===sol||e===sag) {
      acilan=sinir((e===sol?-dx:dx)/125);
      ayaklar(e===sol?acilan:1,e===sag?acilan:1);
    }
  }
  function birak(ev:PointerEvent) {
    if(!tutus||tutus.id!==ev.pointerId) return;
    const {e,x,y}=tutus;
    tutus=undefined;
    const dx=ev.clientX-x,dy=ev.clientY-y;
    const esik=kucukGrup?12:20;
    const kabul=Math.hypot(dx,dy)<10 || (e===kapali?Math.abs(dx)>=esik:
      e===sol?-dx>=esik:e===sag?dx>=esik:e===kino?-dy>=esik:e===tahta?
      Math.hypot(dx/oran+tahtaX-mx,dy/oran+93)<(kucukGrup?215:145):Math.hypot(dx,dy)<60);
    if(ev.type==='pointerup'&&kabul) void yap(e,dx<0&&e===kapali);
    else {
      if(e===tahta) bosTahta();
      if(e===sol||e===sag) ayaklar(e===sol?0:1,e===sag?0:1);
      ipucu();
    }
  }
  for(const e of parcalar) {
    e.onpointerdown=ev=>{
      if(e.disabled||mesgul||tutus||!ev.isPrimary||ev.button!==0) return;
      klavye=false; acilan=0; e.setPointerCapture(ev.pointerId);
      tutus={e,id:ev.pointerId,x:ev.clientX,y:ev.clientY};
      clearTimeout(elSaati); elSakla(); e.classList.remove('hat-parla');
    };
    e.onpointermove=surukle;
    e.onpointerup=e.onpointercancel=e.onlostpointercapture=birak;
    e.onclick=ev=>{if(ev.detail===0&&!tutus) { klavye=true; void yap(e); }};
    e.hidden=true;
  }
  async function basla() {
    await Promise.all([...Object.entries(resimler),['golge',golge]].map(async ([dosya,adres])=>{
      const im=new Image(); im.src=adres;
      await im.decode();
      yuklu.set(dosya.split('/').pop()!.replace('.webp',''),im);
    }));
    if(kapandi) return;
    kadraj();
    meyve.forEach((_,i)=>dal(i));
    koy(lg,'golge',1101,727,238,24);
    sepetSayisi=durak==='ucuncu'?2:durak==='ikinci'?1:0;
    l();
    if(durak==='giris'||durak==='kapali') {
      yerde();
      if(durak==='giris') return giris();
      return bekle(durak,'ayak');
    }
    ayaklar(durak==='sag'?0:1,durak==='sol'?0:1);
    taban();
    if(durak==='sol'||durak==='sag') return bekle(durak,'ayak');
    if(durak==='tahta') { bosTahta(); return bekle(durak,'tahta'); }
    bosTahta(mx,orta+16);
    if(durak==='hazir') return bekle(durak,'cik');
    kg.hidden=true;
    if(durak==='orta') {
      k('adim2',3,687,orta);
      return bekle(durak,'cik');
    }
    uzan(durak==='tepe'?3:0);
    bekle(durak,'armut');
  }
  function yukle() {
    void basla().catch(()=>{
      if(kapandi) return;
      const tekrar=document.createElement('button');
      tekrar.textContent='Tekrar dene';
      tekrar.onclick=()=>{tekrar.remove(); yukle();};
      sahne.append(tekrar);
    });
  }
  yukle();
  return ()=>{
    kapandi=true; kilitle(); davet(); ro.disconnect(); cancelAnimationFrame(raf);
    ses.kapat(); yuklu.clear(); sahne.remove();
  };
}
