import elResmi from '../../assets/ortak/dugme/el.webp?url';
import {efekt} from '../../src/audio/ses';
import type {Sabah} from './model';
import {buketAdedi,type Kose,type KresKaydi} from './kres-kaydi';
import {siparisler} from './kres-servis';
import {ritimler} from './okul-gunu';
import {parkurSirasi} from './yelken-parkuru';
import './yol-eli.css';

/** Sıradaki doğru yer: dokun, bir yere taşı, üstünde ovala ya da döndür. */
type Adim={el:Element;varis?:Element|null;hareket?:'ovala'|'dondur';izle?:boolean};
const BEKLEME=3500;

// Her gün başka bir köşeden başlanır; iki köşe bitince gün sonu zili gösterilir.
const sinifSirasi:[string,Kose][]=[['boya','boyahane'],['meyve','meyve-hayvan'],['lavabo','lavabo'],['mino','paylas'],['saksi','bahce'],['hali','cember']];
const oyunSirasi:[string,Kose][]=[['blok','blok'],['su','su-masasi'],['kolye','kolye'],['oyku','oyku'],['kagit','kagit'],['muzik','muzik']];
export function siradakiKose(oda:'anasinifi'|'oyun-odasi',k:KresKaydi):string{
  if(k.biten.length>=2)return oda==='anasinifi'?'zil':'sola';
  const sira=oda==='anasinifi'?sinifSirasi:oyunSirasi;
  const bas=(k.gun-1)%sira.length,donen=[...sira.slice(bas),...sira.slice(0,bas)];
  return (donen.find(([,kose])=>!k.biten.includes(kose))??donen[0])[0];
}

export function yolEli(kok:HTMLElement,sahne:HTMLElement,kayit:()=>Sabah,mesgul:()=>boolean,yonerge:()=>void){
  const el=document.createElement('span');el.className='yol-eli';el.setAttribute('aria-hidden','true');el.hidden=true;
  el.innerHTML='<img alt="" draggable="false" src="'+elResmi+'">';kok.append(el);
  let son=performance.now(),soylendigi='',oynuyor:Animation|undefined,gosterilen='';
  const azHareket=matchMedia('(prefers-reduced-motion: reduce)');

  const gorunur=(e:Element|null|undefined):e is Element=>{
    if(!e||!e.isConnected||(e as HTMLButtonElement).disabled||e.closest('[hidden],[inert]'))return false;
    const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&getComputedStyle(e).visibility!=='hidden';
  };
  const q=(s:string)=>[...sahne.querySelectorAll(s)].find(gorunur);
  const kres=(id:string)=>q('[data-kres="'+id+'"]');
  const tek=(id:string):Adim|undefined=>{const e=kres(id);return e&&{el:e}};
  /** Taşınan ilk parça ve gideceği yer */
  const tasinan=(bas=''):Adim|undefined=>{
    const e=q('.kres-tasinir'+(bas?'[data-kres^="'+bas+'"]':'')) as HTMLElement|undefined;
    if(!e)return;
    const varis=(e.dataset.varis??'').split(' ').map(kres).find(Boolean);
    // Parça seçiliyse sıradaki dokunuş yerinedir.
    return e.classList.contains('kres-secili')&&varis?{el:varis}:{el:e,varis};
  };
  const ilk=(...secici:string[]):Adim|undefined=>{for(const s of secici){const e=q(s);if(e)return {el:e}}};

  function sinif(s:Sabah):Adim|undefined{
    const k=s.kres,n=s.sahne;
    switch(n){
      case 'okul-kapisi':return tek('okula-gir');
      case 'anasinifi':case 'oyun-odasi':return tek(siradakiKose(n,k));
      case 'lavabo':switch(k.elYikama){
        case 0:return tek('musluk');
        case 1:case 4:{const e=kres('patiler');return e&&{el:e,varis:kres('akan-su')}}
        case 2:return tek('sabun');
        case 3:{const e=kres(k.ovma<8?'patiler':'musluk');return e&&{el:e,hareket:k.ovma<8?'ovala':undefined}}
        case 5:return tek('havlu');
        default:return tek('done');
      }
      case 'cember':return tasinan()??ilk('[data-kres^="git-"]');
      case 'paylas':{
        const liste=siparisler(k.gun);
        for(const i of [0,1]){
          if(k.servis[i])continue;
          const kim=i?'zipzip':'mino',t=k.tabaklar[i],{meyve,adet}=liste[i];
          const yanlis=t.findIndex(m=>m!==meyve);
          if(yanlis>=0)return tek('lokma-'+i+'-'+yanlis);
          if(t.length>adet)return tek('lokma-'+i+'-'+(t.length-1));
          if(t.length===adet)return tek('arkadas-'+kim);
          const e=kres('sepet-'+meyve),tabak=kres('tabak-'+kim);
          return e&&(e.classList.contains('kres-secili')&&tabak?{el:tabak}:{el:e,varis:tabak});
        }
        return tek('sinifa');
      }
      case 'toplan':return tasinan()??tek('vedaya');
      case 'bahce':return tasinan()??tek('pencere');
      case 'boyahane':{
        if(k.boyandi)return tek('panoya');
        const t=tasinan();if(t)return t;
        if(k.boyalar.length===2&&k.donus<12){const e=kres('kase');return e&&{el:e,hareket:'dondur'}}
        if(k.izler.length>=3)return tek('panoya');
        const e=kres('kagit-resim');return e&&{el:e,hareket:'ovala'};
      }
      case 'blok':{
        const t=tasinan();if(t)return t;
        const kol=kres('kopru-kolu');
        if(k.araba.length===4&&!k.tekneKuruluyor)return k.arabaSuruldu?tek('park'):!k.kopruIndi&&k.surusKonumu>0&&kol?{el:kol}:tek('sur');
        return tek('yelken-ac');
      }
      case 'su-masasi':{
        if(k.tahminNesnesi&&!k.gemiTahmin)return tek('tahmin-'+(k.tahminNesnesi==='tas'?'dip':'ust'));
        return k.biten.includes('su-masasi')&&k.suda.length>1?tek('geri'):k.tahminNesnesi?tasinan('deney-'+k.tahminNesnesi):tasinan();
      }
      case 'kagit':return tasinan()??(k.damga===null?tek('damga-0'):tek(k.biten.includes('su-masasi')?'geri':'suya'));
      case 'oyku':return k.limanKitabi?ilk('.liman-bul','[data-kres="son-fener"]','[data-kres="kitabi-kaldir"]')
        :tek('cevir')??tek('oyku-karti-'+k.oykuDizi.length)??tek('kitabi-kaldir');
      // Boş kâğıtta çizme hareketi, çizgi varsa "panoya as".
      case 'kendi-resmim':{
        if(k.serbestResim.hamleler.length)return ilk('.oz-as');
        const e=q('.oz-cerceve canvas');return e&&{el:e,hareket:'ovala'};
      }
      case 'golet':{
        const g=k.golet;
        if(g.yuvada)return ilk('[data-golet="bitir"]');
        return (g.arkadaslar.length===3?ilk(g.tur===1&&!g.kopruAcik?'[data-golet="kopru"]':'[data-golet="yuva"]'):undefined)??ilk('[data-golet^="yavru-"]:not(.takipte)');
      }
      case 'yelken-parkuru':{
        if(k.parkur.adim===4)return ilk('[data-parkur="bitir"]');
        return k.parkur.adim===3?ilk('[data-parkur="liman"]'):ilk('[data-parkur="duba-'+parkurSirasi(k.parkur)+'"]');
      }
      case 'ev-yolu':return tek('ev-zili')??tek('yolda-kino');
      case 'veda':return tasinan()??tek('yeni-gun')??ilk('[data-kres^="hatirla-"]','[data-kres="ev-dans-panoya"]','[data-kres="ev-siir-panoya"]','[data-kres^="ev-goster-"]','[data-kres="anne"]');
      case 'cicekci':{
        const b=k.buket,adet=buketAdedi(b.tur);
        if(b.asama==='topla')return b.cicekler.length<adet?ilk('.buket-vazo'):b.cicekler.length>adet?ilk('.buket-geri'):ilk('.buket-islem');
        if(b.asama==='say')return ilk('.buket-etiket[data-adet="'+adet+'"]');
        return b.asama==='ver'?ilk('.buket-son'):ilk('.buket-sinifa');
      }
      case 'meyve-hayvan':{
        // Kesmeyi oyunun kendi bıçağı gösterir. Yeni canlanan hayvan çocuğu kendisi oyalar; el yalnız yedirirken onu izler.
        const cizimi=(s:string)=>q('.meyve-hayvan '+s+'>:is(canvas,img)')??q('.meyve-hayvan img'+s);
        const is=(sahne.querySelector('.meyve-hayvan [data-ipucu]') as HTMLElement|null)?.dataset.ipucu,e=cizimi('[data-ipucu]');
        if(!e||is==='kes'||e.closest('[data-asama=canli]'))return;
        return is==='tasi'?{el:e,varis:cizimi('[data-varisi]')}:{el:e,izle:true};
      }
      // Sahnede el, o an yanan tuşu gösterir.
      case 'gosteri':return ilk('.gosteri-ip','.gosteri-baslat','.gosteri-pedler .sira-sende','.gosteri-pedler .hareket-ipucu','.gosteri-alkis button','.gosteri-eve','.gosteri-kart');
    }
  }
  function ev(s:Sabah):Adim|undefined{
    const eylem=(key:string)=>q('button[data-action="'+key+'"]');
    const git=(key:string):Adim|undefined=>{
      const e=eylem(key) as HTMLElement|undefined;
      return e&&{el:e,varis:e.dataset.varis?q('[data-id="'+e.dataset.varis+'"]'):undefined};
    };
    switch(s.sahne){
      case 'oda':{
        const p=s.pabuclar;
        if(p){
          if(p.sol==='sag')return git('pabuc-sag');
          if(p.sag==='sol')return git('pabuc-sol');
          return git('pabuc-sol')??git('pabuc-sag');
        }
        return s.renk?git('mutfaga'):git('yesil');
      }
      case 'mutfak':return s.ic.length<3?git(['marul','domates','peynir'].find(i=>!s.ic.includes(i as never))!):git('ekmek');
      case 'matara':return git('matara-kapat')??ilk('.su-istasyonu');
      case 'kutu':return git('paket')??git('elma')??git('kapak');
      case 'canta':return s.yolda?ilk('[data-yol=bahce]:enabled'):git('ordek-cikar')??git('cantaya')??git('cebe')??git('cantayi-kapat');
      case 'aski':return git('as')??git('beslenme');
      case 'sofra':return git('pecete-ser')??git('ac')??git('servis')??git('meyve-servis')??ilk('.su-istasyonu')??git('ye');
      case 'muzik':{
        if(s.calinan>=ritimler.length)return git('oyun-odasina');
        return git('cal-'+ritimler[s.calinan][sahne.querySelectorAll('.okul-ritim .tamam').length]);
      }
      case 'kolye':{
        if(s.kolyeKimde)return git('oyun-odasina');
        if(s.kolye.length>=6)return git('ver-mino');
        const n=s.kolye.length;
        return git('diz-'+(s.kres.kolyeAyna&&n>=3?s.kolye[5-n]:n));
      }
    }
    const e=q('button[data-action]:not([data-action="geri-al"])') as HTMLElement|undefined;
    return e&&git(e.dataset.action!);
  }
  const bul=()=>{const s=kayit();return q('section.kres')?sinif(s):ev(s)};

  function gizle(){oynuyor?.cancel();oynuyor=undefined;el.hidden=true;gosterilen='';delete el.dataset.hedef}
  function goster({el:e,varis,hareket,izle}:Adim){
    const r=e.getBoundingClientRect(),k=kok.getBoundingClientRect();
    const x=r.left+r.width/2-k.left,y=r.top+r.height/2-k.top;
    const boy=Math.min(r.width,r.height);
    const yer=(X:number,Y:number)=>'translate('+X.toFixed(1)+'px,'+Y.toFixed(1)+'px)';
    const ad=(e as HTMLElement).dataset?.kres??(e as HTMLElement).dataset?.action??e.getAttribute('aria-label')??'yer';
    const v=varis?.getBoundingClientRect(),vx=v?v.left+v.width/2-k.left:0,vy=v?v.top+v.height/2-k.top:0;
    const imza=[ad,hareket,x.toFixed(),y.toFixed(),vx.toFixed(),vy.toFixed()].join();
    if(imza===gosterilen&&!el.hidden)return;
    oynuyor?.cancel();gosterilen=imza;el.hidden=false;el.dataset.hedef=ad;el.style.transform=yer(x,y);
    el.classList.toggle('yol-eli-basar',!varis&&!hareket);el.classList.toggle('yol-eli-izler',!!izle);
    if(azHareket.matches||!varis&&!hareket)return;
    let yol:[number,number][];
    if(v)yol=[[x,y],[x,y],[vx,vy],[vx,vy]];
    else if(hareket==='dondur')yol=Array.from({length:13},(_,i)=>[x+Math.cos(i*Math.PI/6)*boy*.3,y+Math.sin(i*Math.PI/6)*boy*.22]);
    else yol=[[x-boy*.26,y],[x+boy*.26,y+boy*.06],[x-boy*.26,y+boy*.1],[x+boy*.26,y+boy*.14],[x-boy*.26,y]];
    const kareler:Keyframe[]=yol.map(([X,Y])=>({transform:yer(X,Y),opacity:1}));
    if(v){kareler[1].offset=.2;kareler[2].offset=.75;kareler[3].offset=.9;kareler.push({transform:yer(...yol[3]),opacity:0,offset:1})}
    oynuyor=el.animate(kareler,{duration:v?1900:1700,iterations:Infinity,easing:v?'ease-in-out':'linear'});
  }
  function bak(){
    if(performance.now()-son<BEKLEME)return;
    if(document.hidden||mesgul()||sahne.inert||document.querySelector('dialog[open]')||sahne.querySelector('section.kres')?.matches('[inert]')){gizle();return}
    const a=bul();
    if(!a){gizle();return}
    // Aynı işte uzun duran çocuk yönergeyi bir kez daha duyar.
    const is=kayit().sahne;
    if(el.hidden&&soylendigi!==is&&performance.now()-son>BEKLEME+1500){soylendigi=is;yonerge()}
    goster(a);
  }
  const saat=window.setInterval(bak,250);
  let basili=0,cizim=0,yol:{x:number;y:number}|undefined;
  const dinle={capture:true};
  document.addEventListener('pointerdown',e=>{
    basili++;son=Infinity;gizle();
    // Boş yere dokunan çocuk da ses duyar; el hemen doğru yeri gösterir.
    const bos=sahne.contains(e.target as Node)&&!(e.target as Element).closest('button,[role=button],.kres-cizilebilir,svg[tabindex],.kres-kase');
    if(bos)efekt.dokunma();
    bosDokunus=bos;
    yol=(e.target as Element).closest?.('[data-varis]')?{x:e.clientX,y:e.clientY}:undefined;
  },dinle);
  let bosDokunus=false;
  const birak=()=>{basili=Math.max(0,basili-1);if(!basili)son=performance.now()-(bosDokunus?BEKLEME-350:0)};
  document.addEventListener('pointerup',e=>{
    birak();
    // Yerini bulmayan parça geri döner: bir ses ve hemen el.
    const once=cizim;
    if(yol&&Math.hypot(e.clientX-yol.x,e.clientY-yol.y)>24)window.setTimeout(()=>{
      if(once===cizim&&!mesgul()&&!basili){efekt.yanlis();son=performance.now()-BEKLEME}
    },130);
    yol=undefined;
  },dinle);
  document.addEventListener('pointercancel',birak,dinle);
  document.addEventListener('keydown',()=>{son=performance.now();gizle()},dinle);
  return {yenilendi(){cizim++;gizle();if(!basili)son=Math.max(son,performance.now()-(bosDokunus?BEKLEME:0))},kapat(){clearInterval(saat);el.remove()}};
}
