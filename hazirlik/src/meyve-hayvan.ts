import {tamamla,type KresKaydi} from './kres-kaydi';
import {sesOnu,turu,type Arkadas,type Istek,type MeyveTuru,type Nokta,type TabakParcasi} from './meyve-hayvan-kaydi';
import {bilgi,cizim,cizimleriYukle,gozTakimi,GOZ,HAT_PAYI,ornekler,ornekResmi,parcaKur,resimNoktasi,suDamlasi,topluResim,yuvaAcisi,type Parca,type Yuva} from './meyve-parcasi';
import {BIRIM,carp,degdir,Hayvan,halSozu,istekOldu,kur,temas,tersi,uygula,yerlestir,type Duzen,type Mat,type Uye} from './meyve-canli';
import {efekt,sesiAc} from '../../src/audio/ses';
import {durum} from '../../src/engine/ilerleme';
import {menuYasiOku} from '../../src/engine/menu-yas';
import elResmi from '../../assets/ortak/dugme/el.webp?url';
import balonResmi from '../../assets/sef/salon/istek-balonu.webp?url';
import './meyve-hayvan.css';

const sesDosyalari=import.meta.glob<string>('../../assets/hazirlik/meyve-tabagi/ses/*.mp3',{eager:true,query:'?url',import:'default'});
const sesHavuzu=new Map<string,HTMLAudioElement[]>();
/** Oyunun kısa sesleri: ayarlardaki efekt düğmesine ve ses düzeyine uyar. */
function cal(ad:string,guc=1){
  const a=durum.i.ayarlar,url=sesDosyalari['../../assets/hazirlik/meyve-tabagi/ses/'+ad+'.mp3'];if(!a.efekt||!url)return;
  let h=sesHavuzu.get(ad);if(!h)sesHavuzu.set(ad,h=[]);
  let s=h.find(x=>x.paused||x.ended);if(!s){if(h.length>2)return;s=new Audio(url);h.push(s)}
  s.currentTime=0;s.volume=Math.min(1,Math.max(0,a.seviye*guc));void s.play().catch(()=>{});
}
const sinir=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const yumusak=(t:number)=>t*t*(3-2*t);
const pozlar=['bekle','ac','kirp','konus','cigne-0','cigne-1','gul-0','gul-1','hik','sasir'] as const;
type Poz=typeof pozlar[number];
/** Ağzın, büst çizimindeki yeri (en ve boya oranı) */
const agizYeri:Record<Arkadas,Nokta>={mino:[.4,.585],zipzip:[.43,.68]};

type Yer='tahta'|'tabak'|'tepsi'|'el'|'gitti';
interface Oge {
  no:number;yer:Yer;p?:Parca;goz?:number;
  el:HTMLElement;hat:HTMLElement;golge:HTMLElement;bebek?:HTMLElement;kapali?:HTMLElement;
  /** Tahtada: tahtanın ortasından birim uzaklık. Tabakta: tabak birimi. Tepside: göz numarası. */
  x:number;y:number;aci:number;
  /** Gözün tutunduğu parça ve onun üstündeki yeri */
  uye?:Oge;
  /** İstenen hayvanın dizilişinde oturduğu yer */
  yuva?:Yuva;
  m:Mat;once?:Mat;gecis:number;gecisSure:number;yay:number;bas:number;kirp:number;bakis:Nokta;
}
interface Yerlesim {tahta:[number,number,number];tepsi:[number,number,number,number];tabak:[number,number,number];kisi:[number,number,number];balon:[number,number,number];dik:boolean}
/** Büst ekranın altından bu kadar taşar: hıçkırıkta zıplarken alt kenarı görünmez. */
const BATIK=.06;
let sayac=0;

export function meyveHayvanAc(alan:HTMLElement,k:KresKaydi,kaydet:()=>void,soyle:(ses:string,sonra?:()=>void)=>void){
  const d=k.meyveHayvan,buyuk=(menuYasiOku()??4)>=5,sahne=alan.closest<HTMLElement>('#sahne');
  let t=turu(d,buyuk),on=sesOnu(t.kim),BUYUT=1,yuvalar:Yuva[]=[],yuvaGoz:Nokta[]=[];
  /** Küçük yaşta parçalar iridir; istenen hayvanın dizilişi tabağı doldurur. */
  function olcule(){const n=t.istek&&ornekler[t.istek];BUYUT=n?n.boy:1.36;yuvalar=n?n.yuvalar.map(y=>({...y,x:y.x*BUYUT,y:y.y*BUYUT})):[];yuvaGoz=n?n.goz.map(([x,y])=>[x*BUYUT,y*BUYUT] as Nokta):[]}
  olcule();
  const kok=document.createElement('section');kok.className='meyve-hayvan kres-cizilebilir';kok.setAttribute('aria-label','Meyveden hayvan');
  kok.innerHTML='<img class="mh-ortu" alt="" draggable="false" src="'+cizim('ortu')+'">';alan.append(kok);
  const esya=(cls:string,url?:string)=>{const e=document.createElement(url?'img':'div') as HTMLImageElement;e.className='mh-esya '+cls;if(url){e.src=url;e.alt='';e.draggable=false}kok.append(e);return e as HTMLElement};
  const tahta=esya('mh-tahta',cizim('tahta')),tepsi=esya('mh-tepsi',cizim('tepsi')),tepsiDik=esya('mh-tepsi',cizim('tepsi-dik')),tabak=esya('mh-tabak',cizim('tabak'));
  const katman=document.createElement('div');katman.className='mh-katman';
  const golgeler=document.createElement('div'),hatlar=document.createElement('div'),govdeler=document.createElement('div');katman.append(golgeler,hatlar,govdeler);kok.append(katman);
  const kisi=esya('mh-arkadas'),balon=esya('mh-balon'),ust=document.createElement('div');ust.className='mh-ust';kok.append(ust);
  const bicak=esya('mh-bicak',cizim('bicak')),kesenEl=esya('mh-bicak mh-kesen-el',elResmi);
  // İki arkadaşın bütün pozları baştan hazır durur; değişirken resim geç gelmez.
  kisi.innerHTML=(['mino','zipzip'] as Arkadas[]).flatMap(a=>pozlar.map(b=>'<img alt="" draggable="false" decoding="sync" data-poz="'+a+'-'+b+'" src="'+cizim(a+'-'+b)+'">')).join('');
  tabak.dataset.mh='tabak';kisi.dataset.mh='arkadas';tahta.dataset.mh='tahta';

  // ---- Yerleşim ----
  let W=1,H=1,L:Yerlesim,e=0,eHedef=0;
  function yerler(s:0|1):Yerlesim{
    const oran=W/H;
    if(oran<1.05){
      const D=Math.min(W*.97,H*.46),kh=Math.min(H*.27,W*.62),D2=Math.min(W*.97,H*.5);
      return s?{tahta:[-W*.4,H*.73,W*.44],tepsi:[W/2,H*1.15,W*.9,W*.24],tabak:[W/2,H*.35,D2],kisi:[W*.6,H,H*.4],balon:[-W,H*.3,0],dik:false}
        :{tahta:[W*.27,H*.68,W*.46],tepsi:[W*.605,H*.9,W*.76,W*.2],tabak:[W/2,H*.325,D],kisi:[W-kh*.42,H*.855,kh],balon:[W*.83,H*.6,W*.28],dik:false};
    }
    if(oran>1.65){
      const D=Math.min(H*.9,W*.44),tD=Math.min(H*.56,W*.25),tw=Math.min(H*.25,W*.12),bx=W*.012+tD/2,tx=bx+tD/2+tw*.62;
      return s?{tahta:[-tD,H*.56,tD],tepsi:[-tw,H/2,tw,H*.95],tabak:[W*.392,H/2,Math.min(H*.985,W*.5)],kisi:[W-H*.4,H,H*.86],balon:[W*1.3,H*.2,W*.2],dik:true}
        :{tahta:[bx,H*.5,tD],tepsi:[tx,H/2,tw,H*.95],tabak:[tx+tw*.6+D/2,H/2,D],kisi:[W-H*.19,H,H*.56],balon:[W-H*.19,H*.3,H*.365],dik:true};
    }
    const D=Math.min(H*.73,W*.51),tD=W*.265,kh=H*.5;
    return s?{tahta:[-tD,H*.5,tD],tepsi:[W*.46,H*1.2,W*.52,W*.137],tabak:[W*.345,H*.5,Math.min(H*.73,W*.5)],kisi:[W-H*.25,H,H*.7],balon:[W*1.3,H*.2,W*.2],dik:false}
      :{tahta:[W*.012+tD/2,H*.6,tD],tepsi:[W*.475,H-W*.137*.56,W*.52,W*.137],tabak:[W*.515,H*.018+D/2,D],kisi:[W-kh*.36,H,kh],balon:[W-W*.112,H*.24,W*.2],dik:false};
  }
  function olc(){W=kok.clientWidth||1;H=kok.clientHeight||1;kok.classList.toggle('mh-dik',W/H<1.05);yerlestirEsya()}
  const ara=(a:number[],b:number[])=>a.map((n,i)=>n+(b[i]-n)*yumusak(e));
  function yerlestirEsya(){
    const a=yerler(0),b=yerler(1);
    L={tahta:ara(a.tahta,b.tahta) as never,tepsi:ara(a.tepsi,b.tepsi) as never,tabak:ara(a.tabak,b.tabak) as never,kisi:ara(a.kisi,b.kisi) as never,balon:ara(a.balon,b.balon) as never,dik:a.dik};
    const kutu=(el:HTMLElement,x:number,y:number,w:number,h:number)=>{el.style.width=w+'px';el.style.height=h+'px';el.style.transform='translate('+(x-w/2)+'px,'+(y-h/2)+'px)'};
    const [tx,ty,tD]=L.tahta,sk=tahtaSars*Math.sin(an*52)*5;kutu(tahta,tx+sk,ty,tD,tD);
    kutu(tabak,L.tabak[0],L.tabak[1],L.tabak[2],L.tabak[2]);
    tepsi.style.display=L.dik?'none':'';tepsiDik.style.display=L.dik?'':'none';kutu(L.dik?tepsiDik:tepsi,...L.tepsi);
    kisi.style.width=L.kisi[2]*.875+'px';kisi.style.height=L.kisi[2]+'px';
    balon.style.width=L.balon[2]+'px';balon.style.height=L.balon[2]*.72+'px';
  }
  const q=()=>L.tabak[2]/1000,tahtaOlcek=()=>L.tahta[2]/(560*BUYUT);
  const tabakMat=():Mat=>{const s=q();return yerlestir(L.tabak[0],L.tabak[1],egim,s)};

  // ---- Zaman ----
  let an=0,isler:{z:number;fn:()=>void}[]=[],kare=0,sonKare=0,bitti=false;
  const sonra=(sn:number,fn:()=>void)=>{isler.push({z:an+sn,fn})};
  let tahtaSars=0,egim=0,egimHedef=0;

  // ---- Öğeler ----
  const ogeler:Oge[]=[];
  const gozTakim=()=>gozlukler??=gozTakimi();let gozlukler:ReturnType<typeof gozTakimi>|undefined;
  function sar(cls:string,c?:HTMLCanvasElement,x=0,y=0,w=0,h=0){
    const s=document.createElement('div');s.className=cls;if(c){c.style.left=x+'px';c.style.top=y+'px';c.style.width=w+'px';c.style.height=h+'px';s.append(c)}return s;
  }
  const kopya=(c:HTMLCanvasElement)=>{const n=document.createElement('canvas');n.width=c.width;n.height=c.height;n.getContext('2d')!.drawImage(c,0,0);return n};
  function ogeKur(yer:Yer,p?:Parca,goz?:number):Oge{
    const o:Oge={no:++sayac,yer,p,goz,x:0,y:0,aci:0,m:BIRIM,gecis:1,gecisSure:.3,yay:0,bas:0,kirp:0,bakis:[0,0],el:null!,hat:null!,golge:null!};
    if(p){
      o.el=sar('mh-parca',p.ana,-p.mx,-p.my,p.en,p.boy);o.golge=sar('mh-golge',p.golge,-p.mx,-p.my,p.en,p.boy);
      o.hat=sar('mh-hat',p.hat,-p.mx-HAT_PAYI,-p.my-HAT_PAYI,p.en+HAT_PAYI*2,p.boy+HAT_PAYI*2);
      const a=bilgi[p.tur].ad;o.el.setAttribute('aria-label',p.kesikler.length?a+(Math.abs(p.oran-.5)<.09&&p.kesikler.length===1?' yarısı':' parçası'):a);
    }else{
      const g=gozTakim(),r=GOZ/2;o.el=sar('mh-parca mh-goz');o.golge=sar('mh-golge',kopya(g.golge),-r,-r,GOZ,GOZ);o.hat=sar('mh-hat',kopya(g.hat),-r-HAT_PAYI,-r-HAT_PAYI,GOZ+HAT_PAYI*2,GOZ+HAT_PAYI*2);
      const im=(ad:string,b:number)=>{const i=new Image();i.src=cizim(ad);i.alt='';i.draggable=false;Object.assign(i.style,{left:-b/2+'px',top:-b/2+'px',width:b+'px',height:b+'px'});o.el.append(i);return i};
      im('goz-ak',GOZ);o.bebek=im('goz-bebek',GOZ*91/300);o.kapali=im('goz-kapali',GOZ);o.kapali.style.visibility='hidden';o.el.setAttribute('aria-label','Yaban mersini göz');
    }
    o.el.setAttribute('role','button');o.el.tabIndex=0;o.el.dataset.mh=p?'parca':'goz';if(p)o.el.dataset.tur=p.tur;
    o.el.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();sesiAc();dokun(o)}};
    golgeler.append(o.golge);hatlar.append(o.hat);govdeler.append(o.el);ogeler.push(o);return o;
  }
  function kaldir(o:Oge){o.yer='gitti';o.el.remove();o.hat.remove();o.golge.remove();const i=ogeler.indexOf(o);if(i>=0)ogeler.splice(i,1)}
  const yerde=(y:Yer)=>ogeler.filter(o=>o.yer===y),tabakta=()=>ogeler.filter(o=>o.yer==='tabak'&&o.p),gozler=()=>ogeler.filter(o=>o.yer==='tabak'&&o.goz!==undefined);
  const uyeler=(l:Oge[])=>l.map(o=>({p:o.p!,x:o.x,y:o.y,aci:o.aci}) as Uye);
  /** Öğe bulunduğu yerden yeni yerine süzülür; hiçbir şey ışınlanmaz. */
  function suzul(o:Oge,sure=.32,yay=0){o.once=o.m;o.gecis=0;o.gecisSure=sure;o.yay=yay}
  const one=(o:Oge)=>{govdeler.append(o.el);hatlar.append(o.hat);for(const g of ogeler)if(g.uye===o)govdeler.append(g.el)};

  // ---- Tepsi ----
  let kuyruk:MeyveTuru[]=[];
  const yuvaSay=()=>t.tepsi.length;
  function yuva(n:number):[number,number,number]{
    const [x,y,w,h]=L.tepsi,s=yuvaSay(),b=L.dik?h:w,g=b*.93/(s+.25),m=-b*.465+g*(n+(n===s-1?.625:.5));
    return L.dik?[x,y+m,Math.min(w*.76,g*.86)]:[x+m,y,Math.min(h*.7,g*.88)];
  }
  function tepsiMat(o:Oge):Mat{
    if(o.goz!==undefined){const [x,y]=yuva(yuvaSay()-1),b=(L.dik?L.tepsi[3]:L.tepsi[2])*.93/(yuvaSay()+.25),cap=L.dik?Math.min(b*.52,L.tepsi[2]*.5):b*.55,s=cap/GOZ,a=(L.dik?cap*.54:b*.29)*(o.goz?1:-1);return yerlestir(x+(L.dik?a*.3:a),y+(L.dik?a:0),0,s)}
    const [x,y,b]=yuva(o.x),p=o.p!,yat=p.boy>p.en*1.25,s=b/Math.max(p.en,p.boy,235),aci=yat?.32:0;
    const ox=(p.en/2-p.mx)*s,oy=(p.boy/2-p.my)*s;return yerlestir(x-ox*Math.cos(aci)+oy*Math.sin(aci),y-ox*Math.sin(aci)-oy*Math.cos(aci),aci,s);
  }
  function tepsiyiDoldur(){
    const dolu=yerde('tepsi').filter(o=>o.p).map(o=>o.x);
    for(let n=0;n<yuvaSay()-1;n++)if(!dolu.includes(n)&&kuyruk.length){const o=ogeKur('tepsi',parcaKur(kuyruk.shift()!,[],++sayac,BUYUT)!);o.x=n;o.m=carp(tepsiMat(o),[.01,0,0,.01,0,0]);suzul(o,.3)}
    for(const g of [0,1])if(!ogeler.some(o=>o.goz===g)){const o=ogeKur('tepsi',undefined,g);o.m=tepsiMat(o)}
  }

  // ---- Tur ----
  let hayvan:Hayvan|undefined,duzen:Duzen|undefined,uye:Oge[]=[],asama:'hazirla'|'canli'|'yeme'|'son'='hazirla';
  let gidikSayisi=0,yenen=0,esSoylendi=false,gozSoylendi=false,dizSoylendi=false,kenar=0,kenarT=0;
  function turKur(){
    t=turu(d,buyuk);on=sesOnu(t.kim);olcule();asama='hazirla';e=eHedef=0;hayvan=undefined;uye=[];gidikSayisi=yenen=0;esSoylendi=gozSoylendi=dizSoylendi=false;egim=egimHedef=0;kenar=0;
    for(const o of [...ogeler])kaldir(o);
    poz='bekle';pozGoster('bekle');
    kisi.setAttribute('role','button');kisi.setAttribute('aria-label',t.kim==='mino'?'Mino':'Zıpzıp');
    balon.replaceChildren();balon.style.visibility=t.istek?'':'hidden';
    if(t.istek){const im=new Image();im.src=balonResmi;im.alt='';balon.append(im,ornekResmi(t.istek,300));balon.setAttribute('role','button');balon.setAttribute('aria-label',{kelebek:'Kelebek',balik:'Balık',tavsan:'Tavşan',tirtil:'Tırtıl'}[t.istek]+' isteği')}
    kuyruk=[...t.tepsi.filter(a=>a!==t.ilk),t.ilk];yerlestirEsya();
    for(const p of d.tabak){const r=parcaKur(p.tur,p.kesikler,p.kok,BUYUT);if(r){const o=ogeKur('tabak',r);sayac=Math.max(sayac,p.kok);o.x=p.x;o.y=p.y;o.aci=p.aci;const y=yuvasi(o,o.x,o.y,60);if(y)o.yuva=y}}
    tepsiyiDoldur();
    d.gozler.forEach((g,i)=>{const o=ogeler.find(a=>a.goz===i);if(o)gozuTak(o,g[0],g[1])});
    if(!tabakta().length){kuyruk=kuyruk.filter(a=>a!==t.ilk);kuyruk.push(t.ilk);const o=ogeKur('tahta',parcaKur(t.ilk,[],++sayac,BUYUT)!);o.m=carp(yerlestir(L.tahta[0],L.tahta[1]),[.01,0,0,.01,0,0]);suzul(o,.4)}
    for(const o of ogeler)if(o.yer==='tabak')o.m=durakMat(o);
    if(d.canli&&gozler().length===2){canlandir(false);e=1}
    ipucuYaz();
  }
  function yaz(){
    const ustSira=[...govdeler.children];d.tabak=tabakta().sort((a,b)=>ustSira.indexOf(a.el)-ustSira.indexOf(b.el)).map(o=>({tur:o.p!.tur,kok:o.p!.kok,kesikler:o.p!.kesikler,x:Math.round(o.x),y:Math.round(o.y),aci:+o.aci.toFixed(3)}) as TabakParcasi);
    d.gozler=gozler().filter(o=>o.uye).sort((a,b)=>a.goz!-b.goz!).map(o=>{const n=uygula(yerMat(o.uye!),o.x,o.y);return [Math.round(n[0]),Math.round(n[1])] as Nokta});
    d.canli=asama!=='hazirla'&&d.tabak.length>0;kaydet();
  }
  const yerMat=(o:Oge):Mat=>yerlestir(o.x,o.y,o.aci);

  // ---- Arkadaş ----
  let poz:Poz='bekle',pozBitis=0,kirpZaman=2,konusT=0,sallan=0,hikT=-1,cigneT=0;
  function pozGoster(p:Poz){
    for(const im of kisi.children)im.classList.toggle('acik',(im as HTMLElement).dataset.poz===t.kim+'-'+p);
  }
  function pozAl(p:Poz,sure=1e9){poz=p;pozBitis=an+sure}
  function agiz():Nokta{const [x,y,h]=L.kisi,[a,b]=agizYeri[t.kim];return [x+(a-.5)*h*.875,y-(1-b)*h+h*BATIK]}
  function kisiCiz(dt:number){
    const konusuyor=sahne?.dataset.sesOynuyor==='evet'&&sahne.dataset.konusan===t.kim;
    if(cigneT>0){cigneT-=dt;if(cigneT<=0){pozAl('gul-0',.7)}}
    if(an>pozBitis)poz='bekle';
    kirpZaman-=dt;if(kirpZaman<-.13)kirpZaman=2.2+Math.random()*2.6;
    let g:Poz=poz;
    if(cigneT>0)g=Math.floor(an*7)%2?'cigne-0':'cigne-1';
    else if(poz==='gul-0')g=Math.floor(an*5)%2?'gul-0':'gul-1';
    else if(konusuyor&&poz==='bekle'){konusT+=dt;g=[1,0,1,1,0,1,0][Math.floor(konusT*8.5)%7]?'konus':'bekle'}
    if(g==='bekle'&&kirpZaman<0)g='kirp';
    pozGoster(g);
    // Tek gövde nefes alır; ayak tabanı sabit, boy oynamaz.
    let ny=0,sx=1,sy=1+.006*Math.sin(an*2.4);sx=2-sy;
    if(poz==='gul-0')ny=-Math.abs(Math.sin(an*9))*L.kisi[2]*.012;
    if(cigneT>0){sy+=.012*Math.sin(an*22);sx=2-sy}
    if(hikT>=0){hikT+=dt;const z=hikT/.38;if(z<1){ny=-Math.sin(z*Math.PI)*L.kisi[2]*.05;sy+=.03*Math.sin(z*Math.PI)}else hikT=-1}
    sallan*=Math.exp(-dt*5);
    kay+=(kayHedef-kay)*(1-Math.exp(-dt*7));
    kisi.style.transform='translate('+(L.kisi[0]-L.kisi[2]*.4375+kay*L.kisi[2])+'px,'+(L.kisi[1]-L.kisi[2]+ny+L.kisi[2]*BATIK)+'px) rotate('+(sallan*Math.sin(an*16)*2)+'deg) scale('+sx+','+sy+')';
    balon.style.transform='translate('+(L.balon[0]-L.balon[2]/2)+'px,'+(L.balon[1]-L.balon[2]*.36+Math.sin(an*1.7)*2.5)+'px) scale('+(1+balonVur*.09*Math.sin(an*14))+')';balonVur*=Math.exp(-dt*4);
  }
  let balonVur=0,kay=0,kayHedef=0;

  // ---- Damlalar ----
  const damlalar:{el:HTMLCanvasElement;x:number;y:number;vx:number;vy:number;om:number;t:number;s:number}[]=[];
  function sicrat(tur:MeyveTuru,x:number,y:number,adet:number,guc=1){
    const c=suDamlasi(tur);
    for(let i=0;i<adet;i++){const el=i?kopya(c):c;el.className='mh-damla';ust.append(el);const a=-Math.PI/2+(Math.random()-.5)*2.6,v=(190+Math.random()*190)*guc;damlalar.push({el,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,om:.55+Math.random()*.25,t:0,s:.24+Math.random()*.28})}
  }
  function damlaCiz(dt:number){
    for(let i=damlalar.length-1;i>=0;i--){const n=damlalar[i];n.t+=dt;n.vy+=640*dt;n.x+=n.vx*dt;n.y+=n.vy*dt;
      if(n.t>n.om){n.el.remove();damlalar.splice(i,1);continue}
      const s=n.s*(Math.min(W,H)/390)**.7*Math.min(1,(n.om-n.t)/.16),a=Math.atan2(n.vy,n.vx)-Math.PI/2;n.el.style.transform='translate('+n.x+'px,'+n.y+'px) rotate('+a+'rad) scale('+s+') translate(-50%,-50%)'}
  }

  // ---- Durak yerleri ----
  function durakMat(o:Oge):Mat{
    if(o.yer==='tepsi')return tepsiMat(o);
    if(o.yer==='tahta'){const s=tahtaOlcek();return yerlestir(L.tahta[0]+o.x*s,L.tahta[1]+o.y*s,o.aci,s)}
    if(o.goz!==undefined){
      // Tabakta yalnız kalan iki göz irileşir; minik parmak da kolayca bulur.
      if(!o.uye)return yerlestir(L.tabak[0]+o.x*q(),L.tabak[1]+o.y*q(),o.aci,q()*1.8);
      const u=o.uye.m,n=uygula(u,o.x,o.y),a=Math.atan2(u[1],u[0]),yatik=hayvan?.duzen.yuruyus==='yuvarlanir'?a:(Math.cos(a)<0?0:a-o.uye.aci),s=q()*(hayvan?.olcek??1);return yerlestir(n[0],n[1],yatik,s);
    }
    return carp(tabakMat(),yerMat(o));
  }

  // ---- Kesme ----
  let bicakYol:Nokta[]=[],bicakG=0,elG=0,bicakYer:Nokta=[0,0],bosta=0,kesti=false,hatirlatti=false;
  const cizimNoktasi=(o:Oge,x:number,y:number)=>uygula(tersi(o.m),x,y);
  function kesmeyiDene(birakti:boolean){
    for(const o of yerde('tahta')){
      const p=o.p!;if(p.kesikler.length>=(buyuk?2:1)||o.gecis<1)continue;
      const y=bicakYol.map(n=>cizimNoktasi(o,...n)),ic=y.map(n=>p.ic(...n));
      const a=ic.indexOf(true);if(a<0)continue;
      const z=ic.lastIndexOf(true),icBoy=Math.hypot(y[z][0]-y[a][0],y[z][1]-y[a][1]),disi=!ic[y.length-1],enAz=Math.min(p.en,p.boy);
      if(disi&&icBoy>enAz*.3||birakti&&icBoy>enAz*.45){kes(o,y.slice(Math.max(0,a-1),Math.min(y.length,z+2)));return true}
      if(birakti){suzulSars(o);return true}
    }
    return false;
  }
  function suzulSars(o:Oge){o.bas=1;tahtaSars=.6;efekt.vicik()}
  function kes(o:Oge,yol:Nokta[]){
    const p=o.p!,a=yol[0],z=yol[yol.length-1],l=Math.hypot(z[0]-a[0],z[1]-a[1])||1,ux=(z[0]-a[0])/l,uy=(z[1]-a[1])/l;
    // Çocuğun çizgisi: hep ileri giden en çok dokuz nokta.
    let sade:Nokta[]=[];let ileri=-1e9;const en=Math.max(l/8,14);
    for(const n of yol){const v=(n[0]-a[0])*ux+(n[1]-a[1])*uy;if(v>=ileri+en){sade.push(n);ileri=v}}
    if(sade.length<2)sade=[a,z];else sade[sade.length-1]=z;
    sade=sade.map((n,i)=>i&&i<sade.length-1?[(sade[i-1][0]+n[0]*2+sade[i+1][0])/4,(sade[i-1][1]+n[1]*2+sade[i+1][1])/4]:n);
    let c:[Parca,Parca]|undefined;
    for(let i=0;i<7&&!c;i++){
      const y=sade.map(n=>resimNoktasi(p,...n)),A=parcaKur(p.tur,[...p.kesikler,{yol:y,yan:0}],p.kok,BUYUT),B=parcaKur(p.tur,[...p.kesikler,{yol:y,yan:1}],p.kok,BUYUT),enAz=Math.max(p.oran*.3,buyuk?.2:.36);
      if(A&&B&&A.oran>enAz&&B.oran>enAz){c=[A,B];break}
      // Çok kenardan geçen çizgi ortaya doğru kayar; kırıntı kalmaz.
      const m=sade[Math.floor(sade.length/2)],s=-uy*m[0]+ux*m[1];sade=sade.map(n=>[n[0]+uy*s*.25,n[1]-ux*s*.25]);
    }
    if(!c){suzulSars(o);return}
    const s=tahtaOlcek(),[X,Y]=[o.x,o.y],aci=o.aci,yeniler=c.map((y,i)=>{
      const n=ogeKur('tahta',y),f:Nokta=[(y.cx-p.cx)*p.u,(y.cy-p.cy)*p.u],r=uygula(yerlestir(X,Y,aci),...f);
      n.x=r[0];n.y=r[1];n.aci=aci;n.m=yerlestir(L.tahta[0]+n.x*s,L.tahta[1]+n.y*s,aci,s);
      const yon=i?1:-1,nx=-uy*yon,ny=ux*yon,wx=nx*Math.cos(aci)-ny*Math.sin(aci),wy=nx*Math.sin(aci)+ny*Math.cos(aci),it=30+(y.oran<c![1-i].oran?22:4);
      n.x+=wx*it;n.y+=wy*it;const u=Math.hypot(n.x,n.y);if(u>150){n.x*=150/u;n.y*=150/u}
      // Küçük yarısı yana devrilir.
      if(y.oran<=c![1-i].oran+.01&&(i||y.oran<c![1].oran-.01))n.aci=aci+(wx>=0?.2:-.2);
      suzul(n,.38,18);return n;
    });
    kaldir(o);kesti=true;const [mx,my]=uygula(yeniler[0].m,0,0);cal('kes');tahtaSars=1;sicrat(p.tur,(mx+uygula(yeniler[1].m,0,0)[0])/2,my,9);
    if(!dizSoylendi&&!tabakta().length){dizSoylendi=true;soyle(on+'diz')}
    ipucuYaz();
  }

  // ---- Tabağa koyma ----
  function sigdir(o:Oge){
    for(let i=0;i<10;i++){let en=0,ex=0,ey=0;for(const n of o.p!.cevre){const [x,y]=uygula(yerMat(o),...n),r=Math.hypot(x,y);if(r>en){en=r;ex=x;ey=y}}if(en<=452)return;o.x-=ex/en*(en-450);o.y-=ey/en*(en-450)}
  }
  function ortala(){
    const l=tabakta();if(l.length<2)return;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    for(const o of l)for(const n of o.p!.cevre){const [x,y]=uygula(yerMat(o),...n);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    const dx=-(x0+x1)/2*.8,dy=-(y0+y1)/2*.8;if(Math.hypot(dx,dy)<14)return;
    for(const o of l){suzul(o,.4);o.x+=dx;o.y+=dy}
  }
  const govdesi=(l:Oge[])=>l.length?l[kur(uyeler(l)).govde]:undefined;
  /** Kesik yüzünü ya da sapını gövdeye çevirir. */
  function yuzunuCevir(o:Oge,g:Oge){
    const b=o.p!.bag;if(!b)return;const ist=Math.atan2(g.y-o.y,g.x-o.x),simdi=Math.atan2(b[1],b[0])+o.aci;
    // Yatay ve dikey konan parçalar tam hizalanır.
    const h=Math.round(ist/(Math.PI/4))*(Math.PI/4);o.aci+=Math.atan2(Math.sin(h-simdi),Math.cos(h-simdi));
  }
  function birlestir(o:Oge){
    if(o.p!.kesikler.length!==1||o.yuva)return;
    const orta=(a:Oge)=>{const p=a.p!,im=parcaKur(p.tur,[],p.kok,BUYUT)!;return {im,n:uygula(yerMat(a),(im.cx-p.cx)*p.u,(im.cy-p.cy)*p.u)}};
    for(const b of tabakta()){
      if(b===o||b.yuva||b.p!.kok!==o.p!.kok||b.p!.kesikler.length!==1||b.p!.kesikler[0].yan===o.p!.kesikler[0].yan)continue;
      const A=orta(o),B=orta(b),fark=Math.abs(Math.atan2(Math.sin(o.aci-b.aci),Math.cos(o.aci-b.aci)));
      if(fark>.55||Math.hypot(A.n[0]-B.n[0],A.n[1]-B.n[1])>105)continue;
      const y=ogeKur('tabak',A.im);[y.x,y.y]=B.n;y.aci=b.aci;y.m=durakMat(y);y.bas=1;for(const g of gozler())if(g.uye===o||g.uye===b){const w=uygula(yerMat(g.uye),g.x,g.y);g.uye=y;[g.x,g.y]=uygula(tersi(yerMat(y)),...w)}
      kaldir(o);kaldir(b);efekt.yapis();const [x,z]=uygula(y.m,0,0);sicrat(A.im.tur,x,z,5,.7);soyle(on+'yarim');return y;
    }
    return undefined;
  }
  function tabagaKoy(o:Oge,x:number,y:number,yay=0,tam=false){
    const l=tabakta().filter(a=>a!==o),yeni=o.yer!=='tabak',yuva=yuvasi(o,x,y,tam?60:135);o.yer='tabak';o.yuva=yuva;if(yuva){x=yuva.x;y=yuva.y;o.aci=yuvaAcisi(o.p!,yuva);tam=true}o.x=x;o.y=y;suzul(o,yay?.42:.26,yay);
    if(tam){/* Yeri hazır. */}
    else if(!l.length&&!buyuk){o.x=0;o.y=0}
    else if(l.length){
      const g=govdesi(l)!;
      if(buyuk){
        // Yeni gelen kesik parça yüzünü gövdeye döner; sonra çocuk dokunup istediği gibi çevirir.
        const ustunde=g.p!.ic(...uygula(tersi(yerMat(g)),o.x,o.y));if(yeni&&!ustunde)yuzunuCevir(o,g);
        // Öbür yanda eşi varsa karşısına tam denk gelir.
        const es=l.find(a=>a!==g&&a.p!.tur===o.p!.tur&&a.p!.kesikler.length===o.p!.kesikler.length&&Math.hypot(2*g.x-a.x-o.x,a.y-o.y)<95);
        if(es){o.x=2*g.x-es.x;o.y=es.y}
        else degdir({p:o.p!,get x(){return o.x},set x(v){o.x=v},get y(){return o.y},set y(v){o.y=v},aci:o.aci} as Uye,uyeler(l),110);
      }else{
        const u=()=>({p:o.p!,x:o.x,y:o.y,aci:o.aci}) as Uye;
        if(!g.p!.ic(...uygula(tersi(yerMat(g)),o.x,o.y))){yuzunuCevir(o,g);const a=u();degdir(a,uyeler(l));
          // İçbükey muzun yanında da arada boşluk kalmasın: parça biraz daha sokulur.
          for(let i=0;i<9&&temas(a,{p:g.p!,x:g.x,y:g.y,aci:g.aci}).binen<.2;i++){const m=Math.hypot(g.x-a.x,g.y-a.y)||1;a.x+=(g.x-a.x)/m*9;a.y+=(g.y-a.y)/m*9}
          o.x=a.x;o.y=a.y}
      }
    }
    sigdir(o);one(o);if(yuva)yuvaSirasi();efekt.yapis();
    const b=birlestir(o);if(b)b.yuva=yuvasi(b,b.x,b.y,135);if(!tabakta().some(a=>a.yuva))ortala();
    if(yeni&&tamam()&&!gozSoylendi){gozSoylendi=true;soyle(on+'goz')}
    dizildi();
  }
  /** Kelebekte iki yan eşit değilse dizi ağır yana yatar. */
  function agirlik(){
    if(t.istek!=='kelebek')return 0;const l=tabakta();
    if(l.every(o=>o.yuva)){let s=0,g=0;for(const o of l)if(Math.abs(o.x)>60){if(o.x<0)s+=o.p!.alan;else g+=o.p!.alan}
      // Yalnız ilk kanat konmuşken daha tartılacak bir şey yoktur.
      return l.length<2||Math.min(s,g)/Math.max(s,g,1)>.68?0:(g-s)/Math.max(s,g)}
    if(l.length<2||l.length===2&&l.every(o=>o.p!.kesikler.length&&o.p!.tur===l[0].p!.tur))return 0;const z=kur(uyeler(l),'kelebek'),top=z.sol+z.sag;
    return top?(z.sag-z.sol)/Math.max(z.sol,z.sag)*(Math.min(z.sol,z.sag)/Math.max(z.sol,z.sag)>.68?0:1):0;
  }
  function dizildi(){
    const a=agirlik();egimHedef=a*.2;
    if(a&&!esSoylendi&&asama==='hazirla'){const n=tabakta().length;sonra(1.3,()=>{if(asama==='hazirla'&&agirlik()&&tabakta().length===n&&!esSoylendi&&tut?.o?.yer!=='el'){esSoylendi=true;soyle(on+'es')}})}
    for(const g of gozler())if(g.uye&&g.uye.yer!=='tabak')gozuDus(g);
    ipucuYaz();yaz();
  }
  /** İstenen hayvanda bütün kullanılan meyveler: dokununca tahtaya değil doğrudan tabağa gider. */
  const butunler:Record<Istek,MeyveTuru[]>={kelebek:['muz'],balik:['karpuz','portakal'],tavsan:['yaprak','armut'],tirtil:['kivi','portakal','muz-dilim']};
  const butunGider=(o:Oge)=>!!t.istek&&tabakta().length>0&&(o.p!.tur==='yaprak'||o.p!.tur==='uzum'||butunler[t.istek].includes(o.p!.tur));
  /** Dizilişte boş kalan yerler, konma sırasıyla */
  function bosYuvalar(haric?:Oge):Yuva[]{
    if(!t.istek)return [];const l=tabakta();
    return ornekler[t.istek].sira.map(i=>yuvalar[i]).filter(n=>!l.some(o=>o!==haric&&o.yuva===n));
  }
  /** Parçanın bırakıldığı noktaya en yakın uygun boş yer */
  function yuvasi(o:Oge,x:number,y:number,uzak:number):Yuva|undefined{
    const kes=o.p!.kesikler.length;if(kes>1)return;let en=uzak,s:Yuva|undefined;
    for(const n of bosYuvalar(o)){if(n.tur!==o.p!.tur||(n.yuz!==undefined)!==(kes===1))continue;const u=Math.hypot(n.x-x,n.y-y);if(u<en){en=u;s=n}}
    return s;
  }
  /** Dizilişteki parçalar hep aynı sırayla üst üste durur: kanat arkada, gövde önde. */
  function yuvaSirasi(){for(const n of yuvalar){const o=tabakta().find(a=>a.yuva===n);if(o)one(o)}for(const g of gozler())govdeler.append(g.el)}
  /** Gözlerin sırası geldi mi? */
  const tamam=()=>{const n=tabakta().length;return !agirlik()&&(t.istek?!bosYuvalar().length||n>=5:n>=2)};
  /** Sıradaki işin sözü: arkadaşa ya da balona dokununca söylenir. */
  const siradakiSoz=()=>on+(asama==='yeme'?'acik':tamam()?'goz':yerde('tahta').some(o=>o.p!.kesikler.length)?'diz':t.istek??'basla');
  /** Dokununca parça dizilişteki yerine oturur; dizilişte yeri yoksa boş bir yan aranır. */
  function dokunupKoy(o:Oge){
    const kesik=o.p!.kesikler.length===1,g=govdesi(tabakta()),bak=(n:Yuva)=>{const b=uygula(yerlestir(0,0,o.aci),...o.p!.bag!);return b[0]*Math.cos(n.yuz!)+b[1]*Math.sin(n.yuz!)};
    const bos=bosYuvalar().filter(n=>n.tur===o.p!.tur&&(n.yuz!==undefined)===kesik);
    // Sol yarı sola, sağ yarı sağa gider: kesik yüzü zaten oraya bakan yer seçilir.
    if(bos.length){const n=kesik?bos.reduce((a,b)=>bak(b)>bak(a)+.01?b:a):bos[0];return tabagaKoy(o,n.x,n.y,70,true)}
    if(t.istek&&kesik){
      // Bütün isteyen yere gelen iki yarım orada yeniden bir bütün olur.
      const im=parcaKur(o.p!.tur,[],o.p!.kok,BUYUT)!,es=tabakta().find(a=>a.p!.kok===o.p!.kok&&a.p!.kesikler.length===1&&a.p!.kesikler[0].yan!==o.p!.kesikler[0].yan),yer=bosYuvalar().find(n=>n.tur===o.p!.tur);
      if(es&&!es.yuva||yer){
        const G=es&&!es.yuva?uygula(yerMat(es),(im.cx-es.p!.cx)*es.p!.u,(im.cy-es.p!.cy)*es.p!.u):[yer!.x,yer!.y];o.aci=es&&!es.yuva?es.aci:0;
        const n=uygula(yerlestir(G[0],G[1],o.aci),(o.p!.cx-im.cx)*o.p!.u,(o.p!.cy-im.cy)*o.p!.u);return tabagaKoy(o,n[0],n[1],70,true);
      }
    }
    tabagaKoy(o,...(g?bosYer(o):[0,0] as Nokta),70);
  }
  function bosYer(o:Oge):Nokta{
    const l=tabakta();if(!l.length)return [0,0];const g=govdesi(l)!,r=Math.max(g.p!.en,g.p!.boy)*.5+90;
    const denenecek:Nokta[]=t.istek==='tirtil'?[[1,0],[2,0],[-1,0],[-2,0]]:t.istek==='balik'?[[1,0],[-1,0],[0,1],[0,-1]]:[[-1,0],[1,0],[-.45,.9],[.45,.9],[0,-1],[0,1]];
    // Bir yanda eşi tek başına duruyorsa dokunulan yarım onun karşısına gider.
    if(o.p!.kesikler.length)for(const n of l){if(n===g||n.p!.tur!==o.p!.tur||n.p!.kesikler.length!==o.p!.kesikler.length||Math.abs(n.x-g.x)<90)continue;
      const x=2*g.x-n.x;if(!l.some(a=>a!==g&&Math.hypot(a.x-x,a.y-n.y)<120))return [x,n.y]}
    // Küçük çocuğun dokunduğu ikinci yarım eşine yapışıp kesiği yok etmez: altına ayak, üstüne şapka olur. İkisini birleştirmek isteyen sürükler.
    if(!buyuk&&o.p!.kesikler.length&&g.p!.kesikler.length&&g.p!.kok===o.p!.kok)for(const b of [1,-1])if(!l.some(n=>n!==g&&Math.hypot(n.x-g.x,n.y-g.y-b*r)<200))return [g.x,g.y+b*r];
    // Kesik yüzü gövdeye bakacak yan önce seçilir: sağ yarı sağa, sol yarı sola.
    const yuz=o.p!.kesikler.length?uygula(yerlestir(0,0,o.aci),...o.p!.bag!):undefined;let en=-1e9,s:Nokta=[0,0];
    denenecek.forEach(([a,b],i)=>{const x=g.x+a*r,y=g.y+b*r,u=Math.min(420,...l.filter(n=>n!==g).map(n=>Math.hypot(n.x-x,n.y-y)))-i*6-(yuz?(a*yuz[0]+b*yuz[1])/Math.hypot(a,b)*70:0);if(u>en){en=u;s=[x,y]}});return s;
  }
  function gozuTak(o:Oge,x:number,y:number){
    const l=tabakta();let u=[...l].reverse().find(a=>a.p!.ic(...uygula(tersi(yerMat(a)),x,y)));
    if(!u&&l.length){let en=1e9;for(const a of l){for(const n of a.p!.cevre){const w=uygula(yerMat(a),...n),s=Math.hypot(w[0]-x,w[1]-y);if(s<en){en=s;u=a;}}}
      if(u){const c=[u.x-x,u.y-y],b=Math.hypot(c[0],c[1])||1,k=Math.min(b,en+46);x+=c[0]/b*k;y+=c[1]/b*k}}
    if(!u)return false;
    const es=gozler().find(a=>a!==o);
    if(es?.uye){const w=uygula(yerMat(es.uye),es.x,es.y),s=Math.hypot(w[0]-x,w[1]-y);if(s<108){const a=s>8?Math.atan2(y-w[1],x-w[0]):0;x=w[0]+Math.cos(a)*108;y=w[1]+Math.sin(a)*108}}
    o.yer='tabak';o.uye=u;[o.x,o.y]=uygula(tersi(yerMat(u)),x,y);o.aci=0;govdeler.append(o.el);return true;
  }
  function gozKoy(o:Oge,x:number,y:number,yay=0){
    suzul(o,yay?.42:.22,yay);
    if(!gozuTak(o,x,y)){gozuDus(o);efekt.yanlis();return}
    efekt.yapis();if(gozler().length===2)sonra(.5,()=>canlandir(true));else{o.uye!.bas=.7;cal('gidik',.35)}
    yaz();ipucuYaz();
  }
  function gozuDus(o:Oge){o.uye=undefined;o.yer='tepsi';suzul(o,.45,40)}
  function gozYeri():Nokta{
    const l=tabakta(),n=gozler()[0];
    if(t.istek&&!bosYuvalar().length){const y=yuvaGoz;if(!n?.uye)return y[0];const w=uygula(yerMat(n.uye),n.x,n.y);return Math.hypot(w[0]-y[0][0],w[1]-y[0][1])<70?y[1]:y[0]}
    // Gözler başa konur: tırtılda uçtaki halkaya, balıkta kuyruğun önündeki yuvarlağa.
    const g=(t.istek==='tirtil'&&l.length>2?[...l].sort((a,b)=>a.x-b.x)[0]:t.istek==='balik'?l.find(a=>!a.p!.kesikler.length&&a.p!.tur!=='karpuz'):undefined)??govdesi(l)!;
    const ust=g.p!.tur==='armut'?-20:Math.min(70,g.p!.boy*.16);
    if(n?.uye){const w=uygula(yerMat(n.uye),n.x,n.y);const s=w[0]<=g.x?1:-1,ic=(x:number,y:number)=>l.some(a=>a.p!.ic(...uygula(tersi(yerMat(a)),x,y)));
      // Öbür göz yanına, aynı hizaya; orada meyve yoksa biraz aşağıya ya da yukarıya konur.
      for(const a of [0,.35,-.35,.7,-.7,1.1,-1.1])for(const v of [s,-s]){const x=w[0]+Math.cos(a)*v*118,y=w[1]+Math.sin(a)*118;if(ic(x,y))return [x,y]}
      return [w[0]+s*118,w[1]]}
    return [g.x-62,g.y-ust];
  }

  // ---- Canlanma ----
  function duzenle(){
    // Yenen parçadan sonra boşta kalan parça gövdeye doğru toplanır.
    const u=uyeler(uye),gozlu=gozler().map(o=>uye.indexOf(o.uye!));duzen=kur(u,t.istek,gozlu);
    for(const i of duzen.sira){if(i===duzen.govde)continue;const a=u[i];degdir(a,duzen.sira.slice(0,duzen.sira.indexOf(i)).map(j=>u[j]));uye[i].x=a.x;uye[i].y=a.y}
    duzen=kur(u,t.istek,gozlu);
  }
  function canlandir(yeni:boolean){
    if(asama!=='hazirla'||gozler().length<2||!tabakta().length)return;
    birakZorla();asama='canli';uye=tabakta();duzenle();egimHedef=0;
    const g=uye[duzen!.govde];hayvan=new Hayvan(duzen!);hayvan.x=g.x;hayvan.y=g.y;hayvan.git(g.x,g.y);
    for(const o of uye)suzul(o,.5);for(const o of ogeler)if(o.yer==='tepsi'||o.yer==='tahta')o.hat.className='mh-hat';
    eHedef=1;canliT=0;
    if(yeni){
      cal('uyan',.8);hayvan.silkin=1;pozAl('sasir',1.5);d.hatira=resmiAl();yaz();
      soyle(on+'canli',()=>{sozBitti=true});sozBitti=false;
      sonra(3.6,()=>{if(asama==='canli')karsila()});
    }else{sozBitti=true;sonra(1,acikti)}
    ipucuYaz();
  }
  let canliT=0,sozBitti=true;
  function resmiAl(){
    try{return topluResim(tabakta().map(o=>({p:o.p!,m:yerMat(o)})),gozler().map(o=>uygula(yerMat(o.uye!),o.x,o.y)),240).toDataURL('image/webp',.86)}catch{return null}
  }
  /** Arkadaş ne çıktığını görür: isteği olduysa sevinir, olmadıysa daha da çok güler. */
  function karsila(){
    const z=hayvan!.duzen,h=halSozu(z);
    if(t.istek&&istekOldu(z,t.istek)){pozAl('gul-0',2.4);efekt.dogru();soyle(on+t.istek+'_oldu')}
    else if(h){pozAl('gul-0',2.6);soyle(on+h)}
    else if(t.istek){pozAl('gul-0',2.6);soyle(on+'baska')}
    sonra(t.istek||h?3.2:1.2,kenardanBak);
  }
  function kenardanBak(){if(asama!=='canli'||kenar||W/H<1.05){sonra(1.6,acikti);return}kenar=1;kenarT=0}
  function acikti(){if(asama!=='canli'||kenar)return;asama='yeme';hayvan!.telas=.25;hayvan!.elde=false;soyle(on+'acik');pozAl('ac',1.1);ipucuYaz()}
  /** Tabağın arkasındaki hayvan ekranın kenarından ve geri düğmesinin üstünden taşmayacak kadar küçülür. */
  function bakisBoyu(){
    const z=hayvan!.duzen,yan=W/H>1.65,c=yan?1:.69;
    return Math.max(.38,Math.min((L.tabak[0]/q()-14-500*c)/(z.yariEn*(1+.75*c)),yan?(H*.74-L.tabak[1])/q()/z.alti:1));
  }
  function kenarAdimi(dt:number){
    const h=hayvan!;kenarT+=dt;h.elde=true;
    // Geniş ekranda soldan, iPad'de sol üst köşeden bakar: ikisinde de ekranda yer vardır.
    const ac=W/H>1.65?Math.PI:-2.33,yari=(Math.abs(Math.cos(ac))*duzen!.yariEn+Math.abs(Math.sin(ac))*Math.max(duzen!.ustu,duzen!.alti))*h.olcek,uzak=500+yari*.94,
      // Uzun kulaklı hayvan ekranın üstünden taşmasın diye biraz daha aşağıdan bakar.
      uy=sinir(Math.sin(ac),sinir(((16-L.tabak[1])/q()+(duzen!.ustu+(duzen!.yuruyus==='ziplar'?125:30))*h.olcek)/uzak,-1,.5),1),ux=-Math.sqrt(1-uy*uy),
      // Konduğu yerde ekranın sol kenarından taşmaz.
      dis=Math.min(uzak,(L.tabak[0]/q()-10-duzen!.yariEn*h.olcek)/-ux),sokul=Math.max(0,dis-uzak+yari*.56),yer=(x:number,y:number,k:number)=>{h.x+=(x-h.x)*(1-Math.exp(-dt*k));h.y+=(y-h.y)*(1-Math.exp(-dt*k))};
    const kavis=sinir(300-duzen!.ustu*h.olcek,25,150);
    if(kenar===1){yer(ux*250,uy*250,5);if(kenarT>.7){kenar=2;kenarT=0;bas=[h.x,h.y];cal('pir',.5)}}
    else if(kenar===2){const v=Math.min(1,kenarT/.55);h.x=bas[0]+(ux*dis-bas[0])*yumusak(v);h.y=bas[1]+(uy*dis-bas[1])*yumusak(v);ziplaY=Math.sin(v*Math.PI)*kavis;if(v===1){kenar=3;kenarT=0;katman.classList.add('altta')}}
    else if(kenar===3){const v=yumusak(Math.min(1,kenarT/.45));h.x=ux*(dis-v*sokul);h.y=uy*(dis-v*sokul);if(kenarT>.5&&kenarT-dt<=.5)cal('gidik',.4);if(kenarT>2){kenar=4;kenarT=0;bas=[h.x,h.y]}}
    else if(kenar===4){const v=yumusak(Math.min(1,kenarT/.3));h.x=bas[0]+(ux*dis-bas[0])*v;h.y=bas[1]+(uy*dis-bas[1])*v;if(kenarT>.32){kenar=5;kenarT=0;bas=[h.x,h.y];katman.classList.remove('altta')}}
    else if(kenar===5){const v=Math.min(1,kenarT/.6);h.x=bas[0]+(-120-bas[0])*yumusak(v);h.y=bas[1]*(1-yumusak(v));ziplaY=Math.sin(v*Math.PI)*kavis*1.2;if(v===1){kenar=0;ziplaY=0;h.ezik=.16;h.elde=false;h.git(120,30);efekt.yapis();sonra(1.6,acikti)}}
  }
  let bas:Nokta=[0,0],ziplaY=0;

  // ---- Gıdıklama ve yeme ----
  function gidikla(){
    if(!hayvan||kenar===2||kenar===5)return;hayvan.gidikla();gidikSayisi++;cal(gidikSayisi%2?'gidik':'gidik2',.75);
    if(poz==='bekle')pozAl('gul-0',.9);
    if(asama==='canli'&&gidikSayisi>=4&&sozBitti&&canliT>7)sonra(.9,acikti);
  }
  function yedir(o:Oge){
    if(asama!=='yeme'||o.yer==='gitti')return;
    if(o.goz!==undefined){if(uye.length)gidikla();else if(an-yalnizT>1.3)gozleriYedir();else{o.kirp=.3;cal('gidik2',.35)}return}
    const i=uye.indexOf(o);if(i<0)return;uye.splice(i,1);
    for(const g of gozler())if(g.uye===o){g.uye=undefined}
    lokma(o,()=>{
      yenen++;cal('isir',.9);cigneT=1.15;sonra(.22,()=>cal('cigne',.6));sicrat(o.p!.tur,...agiz(),5,.8);kaldir(o);
      if(yenen<=2&&uye.length)soyle(on+'ye_'+(yenen-1));yaz();
    });
    if(uye.length){
      duzenle();const h=hayvan!,g=uye[duzen!.govde];h.yeniDuzen(duzen!);h.telas=Math.min(1,.45+yenen*.14);h.gidik=.7;h.git(-Math.sign(h.x||1)*190,-h.y*.6);cal(yenen%2?'gidik2':'gidik',.6);
      for(const a of uye)suzul(a,.45,16);
      gozler().forEach((a,n)=>{if(!a.uye){a.uye=g;const iki=gozler().filter(b=>b.uye===g&&b!==a)[0],s=iki?(iki.x>0?-1:1):(n?1:-1);a.x=s*54;a.y=-g.p!.boy*.1;const e=Math.cos(-g.aci),f=Math.sin(-g.aci),X=a.x,Y=a.y;a.x=e*X-f*Y;a.y=f*X+e*Y;suzul(a,.5,70);govdeler.append(a.el)}});
    }else{
      const [x,y]=[hayvan!.x,hayvan!.y];hayvan=undefined;yalnizT=an;
      gozler().forEach((a,n)=>{a.uye=undefined;a.x=x*.35+(n?140:-140);a.y=y*.3;a.aci=0;suzul(a,.6,90)});
      sonra(1.5,()=>{if(asama==='yeme')soyle(on+'gozler')});
    }
    ipucuYaz();yaz();
  }
  /** Parça ya da göz havada süzülüp ağza girer. */
  const lokmalar:{o:Oge;bas:Mat;t:number;son:()=>void}[]=[];
  function lokma(o:Oge,son:()=>void,gecik=0){o.yer='el';o.uye=undefined;ust.append(o.hat,o.el);o.golge.style.visibility='hidden';o.hat.className='mh-hat';lokmalar.push({o,bas:o.m,t:-gecik,son});pozAl('ac',.75+gecik);cigneT=0;efekt.ucus()}
  function lokmaCiz(dt:number){
    for(let i=lokmalar.length-1;i>=0;i--){const n=lokmalar[i];n.t+=dt;const v=sinir(n.t/.52,0,1),w=yumusak(v),[ax,ay]=agiz(),b=n.bas,s=1-.62*w*w;
      const yay=Math.sin(v*Math.PI)*H*.16;
      n.o.m=[b[0]*s,b[1]*s,b[2]*s,b[3]*s,b[4]+(ax-b[4])*w,b[5]+(ay-b[5])*w-yay];
      if(v===1){lokmalar.splice(i,1);n.son()}}
  }
  let yalnizT=0;
  function gozleriYedir(){
    asama='son';const g=gozler();ipucuYaz();
    g.forEach((o,i)=>sonra(i*.75,()=>lokma(o,()=>{
      kaldir(o);cal('yut',.9);
      if(i===g.length-1){pozAl('bekle');sonra(.55,hicKir)}
    })));
  }
  function hicKir(){
    pozAl('hik',.42);hikT=0;soyle(on+'hik');
    sonra(.5,()=>pozAl('sasir',.75));sonra(1.35,()=>{pozAl('hik',.4);hikT=0;cal('yut',.5)});sonra(1.85,()=>{pozAl('gul-0',2.6);sallan=1});
    tamamla(k,'meyve-hayvan');d.tabak=[];d.gozler=[];d.canli=false;d.tur=(d.tur+1)%1000;kaydet();efekt.yildiz(1);
    sonra(3.8,()=>{kayHedef=1});sonra(4.4,()=>{turKur();e=1;eHedef=0;kay=1;kayHedef=0;soyle(on+(t.istek??'basla'))});
  }

  // ---- Parmak ----
  interface Tutus {id:number;x:number;y:number;X:number;Y:number;o?:Oge;kayma:Nokta;suruk:boolean;kaynak:Yer;eski:[number,number,number];bicak:boolean;hedef?:'arkadas'|'balon'}
  let tut:Tutus|undefined;
  const nokta=(ev:PointerEvent):Nokta=>{const r=kok.getBoundingClientRect();return [(ev.clientX-r.left)*W/(r.width||1),(ev.clientY-r.top)*H/(r.height||1)]};
  function vur(x:number,y:number){
    const l=[...govdeler.children].map(el=>ogeler.find(o=>o.el===el)).filter((o):o is Oge=>!!o).reverse();
    const degdi=(o:Oge,a:number,b:number)=>{const [u,v]=uygula(tersi(o.m),a,b);return o.p?o.p.ic(u,v):Math.hypot(u,v)<GOZ/2};
    // Yemek sırasında göze dokunan parmak, altındaki parçayı seçer; örtülen parça kalmaz.
    const sec=(o:Oge,a:number,b:number)=>o.goz!==undefined&&asama==='yeme'&&uye.length?l.find(n=>n.p&&degdi(n,a,b))??o.uye??o:o;
    for(const o of l)if(degdi(o,x,y))return sec(o,x,y);
    // Kaçışan hayvanı minik parmak da yakalar: dokunma payı o sırada daha geniştir.
    for(const r of hayvan?[10,20,28,40,54]:[10,20,28])for(let i=0;i<10;i++){const a=i*Math.PI/5,X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;for(const o of l)if(degdi(o,X,Y))return sec(o,X,Y)}
    // Tepsinin her gözü bütünüyle dokunulur.
    if(asama==='hazirla')for(const o of yerde('tepsi')){const [a,b,c]=yuva(o.goz===undefined?o.x:yuvaSay()-1);if(Math.abs(x-a)<c*.6&&Math.abs(y-b)<c*.6)return o}
    // Son iki göz kalınca tabağın her yeri onları yedirir.
    if(asama==='yeme'&&!uye.length&&Math.hypot(x-L.tabak[0],y-L.tabak[1])<L.tabak[2]/2)return gozler().sort((a,b)=>Math.hypot(a.m[4]-x,a.m[5]-y)-Math.hypot(b.m[4]-x,b.m[5]-y))[0];
    return undefined;
  }
  function tabakNoktasi(x:number,y:number){return uygula(tersi(tabakMat()),x,y)}
  function dokun(o:Oge){
    if(asama==='canli')return gidikla();
    if(asama==='yeme')return yedir(o);
    if(asama!=='hazirla')return;
    if(o.goz!==undefined){
      if(o.yer==='tabak'){o.kirp=.35;cal('gidik',.35);return}
      if(!tabakta().length){o.bas=1;o.kirp=.3;efekt.vicik();return}
      gozKoy(o,...gozYeri(),60);return;
    }
    if(o.yer==='tepsi'){
      if(butunGider(o)){if(dolu())tasti(o);else{tepsidenAl(o);dokunupKoy(o)}}
      else if(!yerde('tahta').length)tahtayaKoy(o);
      else if(yerde('tahta').length===1&&!yerde('tahta')[0].p!.kesikler.length){const b=yerde('tahta')[0],n=o.x;tahtayaKoy(o,false);b.yer='tepsi';b.x=n;b.aci=0;suzul(b,.42,50);ipucuYaz()}
      else if(dolu())tasti(o);else{tepsidenAl(o);dokunupKoy(o)}
    }else if(o.yer==='tahta'){if(!o.p!.kesikler.length)suzulSars(o);else if(dolu())tasti(o);else dokunupKoy(o)}
    else if(o.yer==='tabak'){suzul(o,.24);o.aci+=Math.PI/4;o.aci=Math.atan2(Math.sin(o.aci),Math.cos(o.aci));o.yuva=undefined;sigdir(o);o.bas=.5;efekt.secim();birlestir(o);dizildi()}
  }
  const dolu=()=>tabakta().length>=t.enCok;
  function tasti(o:Oge){o.bas=1;suzul(o,.4,46);efekt.yanlis();for(const g of ogeler)if(g.goz!==undefined)g.bas=1;if(!buyuk)gozAtlar()}
  /** Tepside sabırsızlanan göz tabağa kendisi atlar. */
  function gozAtlar(){const g=ogeler.find(o=>o.goz!==undefined&&o.yer==='tepsi');if(!g||asama!=='hazirla'||tut?.o===g||!tabakta().length)return;gozSabri=0;cal('pir',.4);gozKoy(g,...gozYeri(),80)}
  let gozSabri=0;
  // Dizilişte bir tane daha isteniyorsa aynısı hemen yeniden gelir; ötekiler sıranın sonuna geçer.
  function tepsidenAl(o:Oge){const tur=o.p!.tur;if(bosYuvalar().filter(n=>n.tur===tur&&n.yuz===undefined).length>1)kuyruk.unshift(tur);else kuyruk.push(o.p!.tur);o.yer='el';sonra(.35,()=>{if(asama==='hazirla'){tepsiyiDoldur();ipucuYaz()}})}
  function tahtayaKoy(o:Oge,doldur=true){if(doldur)tepsidenAl(o);o.yer='tahta';o.x=o.y=0;o.aci=0;suzul(o,.42,60);one(o);efekt.ucus();sonra(.4,()=>{tahtaSars=.7;efekt.yapis()});ipucuYaz()}
  kok.onpointerdown=ev=>{
    if(tut||ev.button!==0||bitti)return;sesiAc();ev.preventDefault();const [x,y]=nokta(ev),o=vur(x,y);
    try{kok.setPointerCapture(ev.pointerId)}catch{/* Parmak kalkmış. */}
    const [kx,ky,kh]=L.kisi,arkadas=!o&&Math.abs(x-kx)<kh*.36&&y>ky-kh*.92,b=!o&&t.istek&&asama==='hazirla'&&Math.abs(x-L.balon[0])<L.balon[2]*.5&&Math.abs(y-L.balon[1])<L.balon[2]*.36;
    // Tahtadaki bütün meyvede parmak bıçaktır; boş yerden başlayıp parçayı geçen çizgi de keser.
    const bicakMi=asama==='hazirla'&&!arkadas&&!b&&(!o||o.yer==='tahta'&&!o.p!.kesikler.length);
    tut={id:ev.pointerId,x,y,X:x,Y:y,o:bicakMi?undefined:o,kayma:o?[o.m[4]-x,o.m[5]-y]:[0,0],suruk:false,kaynak:o?.yer??'gitti',eski:o?[o.x,o.y,o.aci]:[0,0,0],bicak:bicakMi,hedef:b?'balon':arkadas?'arkadas':undefined};
    bicakYol=[[x,y]];if(tut.o){tut.o.bas=1;tut.o.hat.className='mh-hat yanik'}
  };
  kok.onpointermove=ev=>{
    if(!tut||ev.pointerId!==tut.id)return;const liste=ev.getCoalescedEvents?.()??[],hepsi=liste.length?liste:[ev];
    for(const n of hepsi){const [x,y]=nokta(n);tut.X=x;tut.Y=y;
      if(tut.bicak){const s=bicakYol[bicakYol.length-1],u=Math.hypot(x-s[0],y-s[1]);if(u<2)continue;const say=Math.ceil(u/7);for(let i=1;i<=say;i++)bicakYol.push([s[0]+(x-s[0])*i/say,s[1]+(y-s[1])*i/say])}}
    if(!tut.suruk&&Math.hypot(tut.X-tut.x,tut.Y-tut.y)>9){tut.suruk=true;if(tut.o)kaldirEle(tut.o)}
    if(tut.bicak&&tut.suruk&&kesmeyiDene(false)){tut.bicak=false;tut.o=undefined}
  };
  function kaldirEle(o:Oge){
    if(asama==='canli'){gidikla();tut!.o=undefined;return}
    if(asama==='son'||asama==='yeme'&&o.goz!==undefined&&uye.length){if(asama==='yeme')gidikla();tut!.o=undefined;return}
    if(asama==='yeme'){tut!.kaynak='tabak';ele(o);return}
    if(o.goz===undefined&&(o.yer==='tepsi'||o.yer==='tahta')&&dolu()){tasti(o);tut!.o=undefined;return}
    if(o.yer==='tepsi'&&o.goz===undefined)tepsidenAl(o);
    if(o.goz!==undefined&&o.yer==='tabak')o.uye=undefined;
    ele(o);
  }
  function ele(o:Oge){o.yer='el';o.yuva=undefined;suzul(o,.16);for(const g of gozler())if(g.uye===o)ust.append(g.el);ust.append(o.hat,o.el);for(const g of gozler())if(g.uye===o)ust.append(g.el);efekt.secim();ipucuYaz()}
  const eldeYer=(n:Tutus):Nokta=>[n.X+n.kayma[0]*.35,n.Y+n.kayma[1]*.35-H*.02];
  function birakEl(o:Oge){hatlar.append(o.hat);govdeler.append(o.el);for(const g of gozler())if(g.uye===o)govdeler.append(g.el);o.hat.className='mh-hat'}
  function birakZorla(){if(tut?.o&&tut.o.yer==='el'){const o=tut.o,n=tut.kaynak;tut=undefined;birakEl(o);o.yer=n==='gitti'||n==='el'?'tabak':n;if(n==='tepsi'&&o.p)kaldir(o)}else tut=undefined}
  function bitir(ev:PointerEvent,iptal=false){
    if(!tut||ev.pointerId!==tut.id)return;const h=tut;tut=undefined;
    if(h.bicak){if(!iptal&&h.suruk){bicakYol.push([h.X,h.Y]);kesmeyiDene(true)}else if(!iptal){const b=yerde('tahta').find(o=>!o.p!.kesikler.length);if(b&&Math.hypot(h.x-L.tahta[0],h.y-L.tahta[1])<L.tahta[2]/2)suzulSars(b);else efekt.dokunma()}return}
    if(h.hedef&&!h.suruk){if(h.hedef==='balon'){balonVur=1;soyle(on+t.istek!)}else{pozAl('gul-0',.8);sallan=.7;if(asama==='hazirla'||asama==='yeme'&&uye.length)soyle(siradakiSoz())}return}
    const o=h.o;if(!o)return;o.hat.className='mh-hat';
    if(!h.suruk||iptal&&o.yer!=='el'){dokun(o);ipucuYaz();return}
    if(o.yer!=='el')return;
    // Bırakılan yer parmağın yeridir; hızlı çekilen parçanın çizimi geriden geliyor olabilir.
    birakEl(o);const [x,y]=eldeYer(h);
    if(asama==='yeme'){
      const [kx,ky,kh]=L.kisi;o.yer='tabak';
      if(!iptal&&(o.goz!==undefined&&!uye.length||Math.abs(h.X-kx)<kh*.48&&h.Y>ky-kh||Math.abs(x-kx)<kh*.42&&y>ky-kh)){yedir(o)}
      else{suzul(o,.4,40);if(o.goz===undefined)gidikla();pozAl('sasir',.7)}
      ipucuYaz();return;
    }
    const [tx,ty]=tabakNoktasi(x,y),icinde=!iptal&&Math.hypot(tx,ty)<570;
    if(o.goz!==undefined){if(icinde&&tabakta().length)gozKoy(o,tx,ty);else gozuDus(o);dizildi();return}
    if(icinde){o.yer=h.kaynak;tabagaKoy(o,tx,ty);return}
    if(h.kaynak==='tabak'){
      // Tabaktan çıkarılan parça tahtada yer varsa orada bekler.
      const say=yerde('tahta');for(const g of gozler())if(g.uye===o)gozuDus(g);
      if(say.length<3&&say.every(a=>a.p!.kesikler.length)&&o.p!.kesikler.length){o.yer='tahta';const s=tahtaOlcek();o.x=sinir((x-L.tahta[0])/s,-120,120);o.y=sinir((y-L.tahta[1])/s,-120,120);suzul(o,.35,24)}
      else{[o.x,o.y,o.aci]=h.eski;if(Math.hypot(x-L.tepsi[0],y-L.tepsi[1])<Math.max(L.tepsi[2],L.tepsi[3])*.5){efekt.pof();kaldir(o)}else{o.yer='tabak';suzul(o,.35,24)}}
      dizildi();return;
    }
    if(h.kaynak==='tahta'){o.yer='tahta';[o.x,o.y,o.aci]=h.eski;const s=tahtaOlcek(),bx=(x-L.tahta[0])/s,by=(y-L.tahta[1])/s;if(Math.hypot(bx,by)<250){const r=Math.hypot(bx,by)||1,k=Math.min(1,150/r);o.x=bx*k;o.y=by*k}suzul(o,.3,20)}
    else{const n=yerde('tahta');if(!n.length){o.yer='tahta';o.x=o.y=o.aci=0;suzul(o,.38,30);efekt.yapis()}else{efekt.pof();kaldir(o)}}
    ipucuYaz();
  }
  kok.onpointerup=ev=>bitir(ev);kok.onpointercancel=ev=>bitir(ev,true);

  // ---- Sıradaki dokunulacak yer ----
  function ipucuYaz(){
    kok.dataset.asama=asama;const l=tabakta(),bekleyen=yerde('tahta'),but=bekleyen.find(o=>!o.p!.kesikler.length),yeter=tamam();
    let yanan:Oge[]=[],is='',varis:HTMLElement|undefined=tabak;
    if(asama==='hazirla'){
      if(yeter||dolu()){yanan=ogeler.filter(o=>o.goz!==undefined&&o.yer==='tepsi');is='tasi';varis=govdesi(l)?.el}
      else if(but){yanan=[but];is='kes'}
      else if(bekleyen.length){yanan=bekleyen;is='tasi'}
      else{
        yanan=yerde('tepsi').filter(o=>o.p);is='dokun';
        // İstenen hayvanın eksik parçası önce parlar.
        const eksik=bosYuvalar().map(n=>n.tur);if(eksik.length){const puan=(o:Oge)=>{const i=eksik.indexOf(o.p!.tur);return i<0?9:i};yanan.sort((a,b)=>puan(a)-puan(b))}
      }
    }else if(asama==='canli'){yanan=[...uye];is='dokun'}
    else if(asama==='yeme'){yanan=uye.length?[...uye].sort((a,b)=>+(a===uye[duzen!.govde])-+(b===uye[duzen!.govde])):gozler();is='yedir';varis=kisi}
    ogeler.forEach(o=>{const n=yanan.indexOf(o),el=tut?.o===o;if(!el){o.hat.className=n<0?'mh-hat':'mh-hat sira';o.hat.style.setProperty('--n',String(n%4))}delete o.el.dataset.ipucu});
    delete tabak.dataset.varis;delete kisi.dataset.varis;for(const o of ogeler)delete o.el.dataset.varisi;
    if(yanan[0]){yanan[0].el.dataset.ipucu=is;if(is==='tasi'||is==='yedir')varis?.setAttribute('data-varisi','')}
    if(varis!==tabak||is!=='tasi')tabak.removeAttribute('data-varisi');if(is!=='yedir')kisi.removeAttribute('data-varisi');
  }

  // ---- Her kare ----
  const kar=(a:Mat,b:Mat,v:number)=>a.map((n,i)=>n+(b[i]-n)*v) as Mat;
  function ciz(o:Oge,dt:number,hedef:Mat,yukari=0){
    let m=hedef;
    if(o.gecis<1&&o.once){o.gecis=Math.min(1,o.gecis+dt/o.gecisSure);const v=yumusak(o.gecis);m=kar(o.once,hedef,v);
      // Dönerek yer değiştiren parça ezilmesin diye boyu korunur.
      const b=Math.hypot(m[0],m[1]),i=Math.hypot(o.once[0],o.once[1])*(1-v)+Math.hypot(hedef[0],hedef[1])*v;if(b>.001&&!hayvan){m[0]*=i/b;m[1]*=i/b;m[2]*=i/b;m[3]*=i/b}
      m[5]-=Math.sin(v*Math.PI)*o.yay*q()*2;yukari+=Math.sin(v*Math.PI)*o.yay*q()*2}
    o.m=m;o.bas=Math.max(0,o.bas-dt*3.2);
    const el=tut?.o===o,buy=(el?1.07:1)+Math.sin(o.bas*Math.PI)*.09,g=buy===1?m:carp(m,[buy,0,0,buy,0,0]),yaz=(e:HTMLElement,n:Mat)=>{e.style.transform='matrix('+n.map(a=>a.toFixed(4)).join(',')+')'};
    yaz(o.el,g);yaz(o.hat,g);
    const kal=q()*(el?26:9)+yukari*.35;yaz(o.golge,[g[0],g[1],g[2],g[3],g[4]+kal*.45,g[5]+kal+yukari*.65]);
    if(o.bebek)gozCiz(o,dt);
  }
  function gozCiz(o:Oge,dt:number){
    // Göz bebeği: parmağa, arkadaşa ya da gittiği yöne bakar; tek kalan göz eşini arar.
    const [x,y]=[o.m[4],o.m[5]];let hx=0,hy=0;const es=ogeler.find(a=>a.goz===1-o.goz!);
    if(tut&&(tut.suruk||asama!=='hazirla')){hx=tut.X-x;hy=tut.Y-y}
    else if(o.yer==='tabak'&&!hayvan&&asama==='hazirla'&&es?.yer==='tepsi'){const v=Math.floor(an/1.1)%3;hx=v===2?1:es.m[4]-x;hy=v===2?-1:es.m[5]-y;if(v===1){hx*=-1;hy*=.4}}
    else if(kenar>=3){hx=L.kisi[0]-x;hy=-H*.1}
    else if(hayvan){const uz=es?Math.hypot(es.m[4]-x,es.m[5]-y):0;
      // Birbirinden uzağa konan gözler şaşı bakar.
      if(es&&uz>q()*250&&Math.floor(an/2.2)%2){hx=es.m[4]-x;hy=es.m[5]-y}else{hx=hayvan.vx+(asama==='yeme'?0:Math.sin(an*.8)*40);hy=hayvan.vy+Math.cos(an*1.1)*30}}
    else if(asama==='yeme'){hx=Math.floor(an/1.3)%2?L.kisi[0]-x:es?es.m[4]-x:0;hy=hx?0:-1}
    else{hx=Math.sin(an*.7+1)*60;hy=Math.cos(an*.53)*40}
    const u=Math.hypot(hx,hy)||1,r=GOZ*.085*Math.min(1,u/30);o.bakis[0]+=(hx/u*r-o.bakis[0])*(1-Math.exp(-dt*11));o.bakis[1]+=(hy/u*r-o.bakis[1])*(1-Math.exp(-dt*11));
    const a=-Math.atan2(o.m[1],o.m[0]),c=Math.cos(a),s=Math.sin(a);o.bebek!.style.transform='translate('+(c*o.bakis[0]-s*o.bakis[1])+'px,'+(s*o.bakis[0]+c*o.bakis[1])+'px)';
    o.kirp=Math.max(0,o.kirp-dt);const ritim=hayvan||o.yer==='tabak'?2.7:4.3,z=an%ritim;
    const kapali=o.kirp>0||z<.13||hayvan&&hayvan.gidik>.12&&hayvan.gidik<.8||asama==='yeme'&&!hayvan&&(an+o.goz!*.45)%1.5<.16;
    o.kapali!.style.visibility=kapali?'visible':'hidden';
  }
  function kareCiz(z:number){
    if(bitti)return;kare=requestAnimationFrame(kareCiz);
    if(kok.clientWidth!==W||kok.clientHeight!==H)olc();
    const dt=Math.min(.045,Math.max(.001,(z-sonKare)/1000));sonKare=z;an+=dt;
    const hazir=isler.filter(i=>i.z<=an);if(hazir.length){isler=isler.filter(i=>i.z>an);for(const i of hazir)i.fn()}
    tahtaSars*=Math.exp(-dt*7);if(e!==eHedef)e=eHedef>e?Math.min(1,e+dt/.85):Math.max(0,e-dt/.7);
    yerlestirEsya();egim+=(egimHedef-egim)*(1-Math.exp(-dt*5));
    if(hayvan){
      canliT+=dt;if(kenar)kenarAdimi(dt);
      const [kx,ky]=tabakNoktasi(L.kisi[0],L.kisi[1]-L.kisi[2]*.5),u=Math.hypot(kx,ky)||1,yatay=hayvan.duzen.yuruyus==='yuzer'?hayvan.duzen.yariEn:hayvan.duzen.enlik/2,sigar=sinir(330/Math.max(yatay,(hayvan.duzen.ustu+hayvan.duzen.alti)/2),.6,1.3),istenen=kenar?Math.min(.8,sigar*.85,bakisBoyu()):sigar;
      hayvan.olcek+=(istenen-hayvan.olcek)*(1-Math.exp(-dt*(kenar?5:2.5)));
      const eldeki=tut?.o&&tut.o.yer==='el';
      const z=hayvan.duzen,ol=hayvan.olcek;
      hayvan.adim(dt,{enlik:Math.max(50,(z.yuruyus==='yuzer'?440:415)-z.yariEn*ol),boyluk:Math.max(36,400-(z.ustu+z.alti)/2*ol),orta:(z.ustu-z.alti)/2*ol,kacis:asama==='yeme'?[-kx/u,-ky/u]:undefined});
      if(kenar!==2&&kenar!==5)ziplaY=0;
      const m=hayvan.matris(),g=uye[hayvan.duzen.govde],P=hayvan.pozlar(uyeler(uye)),T=tabakMat();
      if(!kenar)hayvan.tabaktaTut(uye.flatMap((o,i)=>{const n=carp(m,carp(P[i],yerlestir(o.x-g.x,o.y-g.y,o.aci)));n[5]+=hayvan!.yukari;return o.p!.cevre.map(([x,y])=>uygula(n,x,y))}),462,dt);
      T[5]-=ziplaY*q();
      const yuk=(hayvan.yukari+ziplaY)*q();
      uye.forEach((o,i)=>{if(eldeki&&tut!.o===o)return;ciz(o,dt,carp(T,carp(m,carp(P[i],yerlestir(o.x-g.x,o.y-g.y,o.aci)))),yuk)});
    }
    for(const o of [...ogeler]){
      if(tut?.o===o&&o.yer==='el'){const s=q(),aci=o.aci+(tut.kaynak==='tabak'?egim:0);ciz(o,dt,yerlestir(...eldeYer(tut),aci,s));continue}
      if(lokmalar.some(n=>n.o===o)){ciz(o,dt,o.m);continue}
      if(o.yer==='el'||hayvan&&o.p&&uye.includes(o)||o.goz!==undefined)continue;
      ciz(o,dt,durakMat(o));
    }
    lokmaCiz(dt);
    for(const o of ogeler)if(o.goz!==undefined&&o.yer!=='el')ciz(o,dt,durakMat(o),hayvan&&o.uye?(hayvan.yukari+ziplaY)*q():0);
    // Bıçak çocuk keserken parmağının altındadır. Çocuk beklerken bir el meyveyi nasıl keseceğini gösterir.
    const acik=!!tut?.bicak&&tut.suruk,but=asama==='hazirla'&&!tut&&yerde('tahta').find(o=>!o.p!.kesikler.length&&o.gecis>=1);
    bosta=but?bosta+dt:0;const g=but?bosta-(kesti?4:1.1):-1,d1=g>=0?g%3.4:9,goster=d1<1.5;
    if(but&&!kesti&&bosta>11&&!hatirlatti){hatirlatti=true;soyle(siradakiSoz())}
    bicakG+=((acik||goster?1:0)-bicakG)*(1-Math.exp(-dt*(acik?26:12)));if(acik)elG=0;else elG+=((goster?1:0)-elG)*(1-Math.exp(-dt*12));
    bicak.style.opacity=String(bicakG<.02?0:bicakG);kesenEl.style.opacity=String(elG<.02?0:elG);
    if(goster){const v=yumusak(sinir((d1-.25)/1,0,1)),b=L.tahta[2];bicakYer=[L.tahta[0]+b*(.05-.1*v),L.tahta[1]+b*(-.3+.62*v)]}else if(acik)bicakYer=[tut!.X,tut!.Y];
    if(goster||acik){const bh=L.tahta[2]*.62,eb=L.tahta[2]*.4,[x,y]=bicakYer;bicak.style.width=bh/3+'px';bicak.style.height=bh+'px';bicak.style.transform='translate('+(x-bh*.1)+'px,'+(y-bh*.08)+'px) rotate(-24deg)';
      kesenEl.style.width=kesenEl.style.height=eb+'px';kesenEl.style.transform='translate('+(x-eb*.44)+'px,'+(y-eb*.03)+'px)'}
    // Tek kalan göz eşini arar; çocuk koymazsa eşi yanına kendisi koşar.
    if(asama==='hazirla'&&gozler().length===1){if(!tut)gozSabri+=dt;if(gozSabri>(buyuk?9:4.5))gozAtlar()}else gozSabri=0;
    kisiCiz(dt);damlaCiz(dt);
  }
  Promise.all([cizimleriYukle(),...[...kok.querySelectorAll('img')].map(im=>im.decode().catch(()=>{}))]).then(()=>{if(bitti)return;olc();turKur();sonKare=performance.now();kok.dataset.hazir='evet';kare=requestAnimationFrame(kareCiz)}).catch(()=>{});
  return ()=>{bitti=true;cancelAnimationFrame(kare);isler=[];if(kok.dataset.hazir)yaz()};
}
