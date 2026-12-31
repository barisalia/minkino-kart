import {h,TEST_MODU} from '../../src/ui/dom';
import {konus,sus} from '../../src/audio/konusma';
import {cevir} from '../../src/dil';
import sozler from './durum-replikleri.json';
import {efekt} from '../../src/audio/efekt';
import {dugme,ikon} from './gorsel';
import {hareket,jest,merkez,salla,yerindenGel,zaman,type Nokta} from './hareket';
import {hareketRehberi} from './rehber';
import {misafirResmi} from './misafir';
import type {SiparisMisafiri} from './restoran-karakterleri';
import {diziliKat,durumIc,durumResmi,durumSrc,durumTabagi,kesikler,ruloKareleri,ruloParcasi} from './durum-gorseli';
import {durumIstegi,durumOku,icAdi,icler,yeniDurum,type Durum,type DurumIci} from './durum-tarifi';
const sesler=import.meta.glob<string>('../../assets/sef/durum/*.mp3',{eager:true,query:'?url',import:'default'});
/** İngilizce kayıt eski Türkçe cümleyle aranır; ilk sözün Türkçesi kısaldı, anahtarı `diz-ingilizce` olarak durur. */
export const durumRehberi=(adim:Durum['evre'])=>konus(cevir(sesler['../../assets/sef/durum/'+adim+'.mp3'], sozler[adim==='diz'?'diz-ingilizce':adim]));
interface Ayar {misafir:SiparisMisafiri;taslak?:Durum;sesli:()=>boolean;istegiDinle:()=>void;kaydet:(t:Durum)=>void;teslim:(t:Durum)=>void;geri:()=>void}
/** Kavisli uçuş: başlangıç farkından yerine, tepeden aşarak. `dayanak` öğenin kendi `translate` değeridir. */
function yay(dx:number,dy:number,tepe:number,dayanak='-50%'):Keyframe[]{
  return Array.from({length:13},(_,k)=>{
    const q=k/12;
    return {offset:q*.76,translate:'calc('+dayanak+' + '+dx*(1-q)+'px) calc('+dayanak+' + '+(dy*(1-q)-tepe*4*q*(1-q))+'px)'};
  });
}
const bekle=(ms:number)=>new Promise<void>(r=>setTimeout(r,zaman(ms)));
export function durumTezgahi(id:string,a:Ayar){
  const t=durumOku(a.taslak)??yeniDurum(),hedef=durumIstegi(id);
  const sahne=h('section.dr-tezgah',{'aria-label':'Rulo Dürüm tezgâhı'});
  const geri=dugme('Tepsiye dön','dr-geri',ikon('geri'));
  const istenen=new Map(hedef.map(tur=>[tur,h('span.dr-istek',{},durumIc(tur))]));
  const fis=dugme('Dürüm siparişini dinle','dr-fis',misafirResmi(a.misafir,'istek'),...istenen.values());
  const anlat=dugme('Bu adımı dinle','dr-dinle',ikon('hoparlor'));
  const is=h('div.dr-is');
  const oku=()=>{if(a.sesli())void durumRehberi(t.evre);};
  geri.onclick=()=>{sus();rehber.kapat();hazir.length=0;a.geri();};fis.onclick=a.istegiDinle;anlat.onclick=oku;
  sahne.append(durumResmi('sahneler/tahta','dr-fon'),is,geri,fis,anlat);
  let mesgul=false;
  // Sonraki adımların resimleri şimdiden çözülür: kesme ve tabak ilk açılışta takılmasın.
  const hazir=[...ruloKareleri,...['durum/dilim-sarmal','durum/servis-tabagi','durum/bicak','durum/kesit-domates','durum/kesit-marul','durum/kesit-peynir','durum/kesit-salatalik'].map(durumSrc)].map(src=>{const im=new Image();im.src=src;void im.decode().catch(()=>{});return im;});
  const kondu=(tur:DurumIci)=>t.katlar.some(k=>k.tur===tur);
  const tamam=()=>hedef.every(kondu);
  function yaz(){a.kaydet(t);}
  function gec(evre:Durum['evre'],rulo?:HTMLElement|DOMRect){t.evre=evre;yaz();ciz(rulo);oku();}
  function ses(fn:()=>void){if(a.sesli())fn();}
  /** Lavaşa konan malzeme fişte onaylanır; müşteri de buna sevinir. */
  function fisiIsaretle(){
    for(const [tur,yer] of istenen)if(kondu(tur)&&!yer.dataset.var){yer.dataset.var='true';yer.append(h('i',{},ikon('onay')));}
  }
  function konum(el:HTMLElement,n:Nokta){
    const r=el.getBoundingClientRect();
    return {x:(n.x-r.left)*100/r.width,y:(n.y-r.top)*100/r.height};
  }
  /** Bekleyen çocuğa tek hedefi gösterir. */
  const rehber=hareketRehberi(sahne,()=>{
    const q=(s:string)=>is.querySelector<HTMLElement>(s);
    if(t.evre==='diz'){
      const b=q('[data-tur="'+(hedef.find(tur=>!kondu(tur))??'')+'"].dr-raf-gozu'),l=q('.dr-lavas');
      return b&&l?[merkez(b),merkez(l)]:[];
    }
    if(t.evre==='sar'){
      const rulo=q('.dr-kenar'),z=q('.dr-sarma');if(!rulo||!z)return [];
      const r=z.getBoundingClientRect(),bas=merkez(rulo);return [bas,{x:bas.x,y:r.y+r.height*.1}];
    }
    if(t.evre==='kes'){
      const c=q('.dr-kesim-cizgisi');if(!c)return [];
      const r=c.getBoundingClientRect();return [.05,.95].map(y=>({x:r.x+r.width/2,y:r.y+r.height*y}));
    }
    const z=q('.dr-sun');return z?[merkez(z)]:[];
  },()=>!mesgul);
  function diz(){
    const lavas=h('div.dr-lavas',{role:'img','aria-label':'Lavaş'},durumResmi('durum/lavas','dr-hamur'),...t.katlar.map(diziliKat));
    const raf=h('div.dr-raf',{role:'group','aria-label':'Dürüm içleri'});
    is.append(lavas,raf);
    let ucan=0;
    /** Sırayla parlayanlar içinde siparişteki sıradaki malzeme en uzun yanar; ötekiler ardından birer kez göz kırpar. */
    const cagir=()=>{
      const sirada=hedef.find(tur=>!kondu(tur));let j=0;
      for(const b of raf.children as HTMLCollectionOf<HTMLElement>){
        b.toggleAttribute('data-sirada',b.dataset.tur===sirada);
        if(!b.dataset.kondu&&b.dataset.tur!==sirada)b.style.setProperty('--dr-gecikme',3.4+.65*j+++'s');
      }
      requestAnimationFrame(()=>{for(const a of raf.getAnimations({subtree:true}))if(a instanceof CSSAnimation)a.startTime=document.timeline.currentTime;});
    };
    const yaylan=()=>void hareket(lavas,[{scale:'1'},{scale:'1.035 .965'},{scale:'.985 1.015'},{scale:'1'}],280);
    /** İçler tamam: raf aşağı iner, aynı lavaş sarılmaya hazır kalır. */
    const bitti=async()=>{
      if(mesgul)return;mesgul=true;raf.dataset.bitti='1';
      await bekle(420);
      await hareket(raf,[{translate:'0 0'},{translate:'0 -6%',offset:.25},{translate:'0 135%'}],340);
      mesgul=false;
      if(sahne.isConnected&&t.evre==='diz')gec('sar');
    };
    // Lavaşa dokunmak "oldu" demektir: eksik malzemeyle de sarılır.
    lavas.onclick=()=>{if(!ucan&&t.katlar.length)void bitti();};
    // Bir dokunuş, malzemeyi üç dilime de yetecek bir sıra hâlinde serer.
    const koy=(tur:DurumIci,b:HTMLElement,elden?:Nokta)=>{
      if(mesgul)return;
      const nereden=elden??merkez(b);
      if(kondu(tur)){salla(b);return;}
      // İstenmeyen malzeme de lavaşa serilir, sıraların arasına; müşterinin fişi yalnız kıpırdar.
      const istenir=hedef.includes(tur),yanlis=new Set(t.katlar.filter(k=>!hedef.includes(k.tur)).map(k=>k.tur)).size;
      const sira=istenir?hedef.indexOf(tur):yanlis,y=(istenir?30:40)+20*sira;
      if(!istenir)void hareket(fis,[{rotate:'0deg'},{rotate:'-5deg'},{rotate:'5deg'},{rotate:'-3deg'},{rotate:'0deg'}],480);
      const yeni=[26,50,74].map(x=>({tur,x,y}));
      t.katlar.push(...yeni);yaz();b.dataset.kondu='1';fisiIsaretle();cagir();
      ucan++;
      const inenler=yeni.map(async(k,i)=>{
        const el=diziliKat(k);lavas.append(el);
        const n=merkez(el),buyuk=(b.querySelector('img')!.getBoundingClientRect().width/el.offsetWidth)||1;
        const kareler=yay(nereden.x-n.x,nereden.y-n.y,sahne.clientHeight*.13);
        const ek:Keyframe[]=kareler.map((f,j)=>({...f,scale:String(buyuk+(1-buyuk)*j/12)}));
        const an={duration:zaman(470),delay:zaman(i*85),fill:'backwards' as const};
        setTimeout(()=>{if(!el.isConnected)return;ses(()=>efekt.nota(sira*2+i));if(i===1)yaylan();},zaman(i*85+360));
        await el.animate([...ek,{offset:.84,scale:'1.2 .8',translate:'-50% -50%'},{offset:.93,scale:'.94 1.07',translate:'-50% -50%'},{offset:1,scale:'1',translate:'-50% -50%'}],an).finished.catch(()=>{});
      });
      void Promise.all(inenler).then(()=>{ucan--;if(!ucan&&tamam()&&sahne.isConnected&&t.evre==='diz')void bitti();});
      rehber.planla();
    };
    for(const tur of icler){
      const b=dugme(icAdi[tur]+' koy','dr-raf-gozu',durumIc(tur));b.dataset.tur=tur;
      if(kondu(tur))b.dataset.kondu='1';
      let elde:HTMLImageElement|undefined;
      const temizle=()=>{elde?.remove();elde=undefined;delete b.dataset.elde;};
      jest(b,{tasi:(n,ilk)=>{
        if(b.dataset.kondu||Math.hypot(n.x-ilk.x,n.y-ilk.y)<5)return;
        if(!elde){elde=durumIc(tur);elde.classList.add('dr-elde');elde.style.width=b.querySelector('img')!.getBoundingClientRect().width+'px';document.body.append(elde);b.dataset.elde='1';}
        elde.style.left=n.x+'px';elde.style.top=n.y+'px';
      },birak:(n,_ilk,tik)=>{const tasindi=!!elde;temizle();const p=konum(lavas,n);if(tik)koy(tur,b);else if(Math.hypot((p.x-50)/55,(p.y-50)/55)<=1)koy(tur,b,tasindi?n:undefined);},iptal:temizle,klavye:()=>koy(tur,b)});
      raf.append(b);
    }
    cagir();
    if(tamam())void bitti();
  }
  function sar(){
    const katlar=t.katlar.map(k=>({k,el:diziliKat(k)}));
    const acik=h('span.dr-acik',{},durumResmi('durum/lavas','dr-hamur'),...katlar.map(x=>x.el));
    const resim=durumResmi('durum/rulo'),rulo=h('span.dr-kenar',{},resim);
    const zemin=dugme('Lavaşın kenarını yukarı doğru sar','dr-sarma',acik,rulo);
    is.append(zemin);
    const kareler=ruloKareleri.map(src=>new URL(src,location.href).href);
    let bas=t.sarma,varis=t.sarma,elde=false,kendi=false,kare=0,once=0;
    /** Rulo lavaşın önünde ilerler: eni, üst kenarına değen lavaşın eni kadardır; açık kısım rulonun altından başlar. */
    const boya=()=>{
      const s=t.sarma,on=88-76*s,boy=13+10.4*Math.sqrt(s),tur=s*1.9,dik=Math.max(0,on-boy*.3-50),en=2*Math.sqrt(2500-dik*dik)*1.026;
      // Sarıldıkça hepsi biraz aşağı kayar: biten rulo fişe değmeden tahtanın üstünde kalır.
      const kay=17*s;
      acik.style.clipPath='inset(-5% -5% '+(100-on)+'% -5%)';acik.style.translate='0 '+kay+'%';
      Object.assign(rulo.style,{width:en+'%',height:boy+'%',top:on+kay+'%',scale:'1 '+(1+.045*Math.sin(tur*4*Math.PI))});
      if(kareler.length>1){const src=kareler[Math.floor(tur*kareler.length)%kareler.length];if(resim.src!==src)resim.src=src;}
      rulo.toggleAttribute('data-bekler',!elde&&!kendi&&s<.96);
      for(const {k,el} of katlar)if(!el.dataset.sarildi&&on-boy/2<k.y+9){
        el.dataset.sarildi='1';
        if(k.x===50&&s>bas){ses(efekt.dagit);}
        void hareket(el,[{translate:'-50% -50%',scale:'1'},{translate:'-50% -78%',scale:'1.06 .9'},{translate:'-50% -50%',scale:'1 .85'}],260);
      }
      zemin.setAttribute('aria-description','Yüzde '+Math.round(s*100)+' sarıldı');
    };
    const bitir=async()=>{
      if(mesgul)return;mesgul=true;t.sarma=1;acik.style.visibility='hidden';ses(efekt.pof);
      await hareket(rulo,[{translate:'-50% -50%',scale:'1'},{translate:'-50% -50%',scale:'1.05 .84'},{translate:'-50% -72%',scale:'.97 1.08'},{translate:'-50% -50%',scale:'1'}],300);
      mesgul=false;
      if(sahne.isConnected&&t.evre==='sar')gec('kes',rulo.getBoundingClientRect());
    };
    // Rulo parmağı yumuşakça izler; dokununca kendiliğinden sonuna kadar döner.
    const yuru=(an:number)=>{
      kare=0;if(!zemin.isConnected||mesgul)return;
      const gecen=Math.min(50,an-(once||an-16)),fark=varis-t.sarma;once=an;
      if(TEST_MODU||Math.abs(fark)<.003)t.sarma=varis;
      else t.sarma+=kendi?Math.min(fark,gecen/zaman(1000)):fark*(1-Math.exp(-gecen/50));
      boya();
      if(t.sarma>=1)void bitir();else if(t.sarma!==varis)kare=requestAnimationFrame(yuru);else once=0;
    };
    const yonel=(s:number)=>{varis=Math.max(t.sarma,Math.min(1,s));kare||=requestAnimationFrame(yuru);};
    const ilerlet=(n:Nokta,ilk:Nokta)=>{if(elde&&!mesgul)yonel(bas+Math.max(0,ilk.y-n.y)/(zemin.clientHeight*.62));};
    const sonunaSar=()=>{if(mesgul)return;kendi=true;yonel(1);};
    jest(zemin,{basla:()=>{if(kendi)return;bas=t.sarma;elde=true;boya();},tasi:ilerlet,
      birak:(n,ilk,tik)=>{ilerlet(n,ilk);elde=false;if(tik||varis>=.8)sonunaSar();else{yaz();boya();}},
      iptal:()=>{elde=false;boya();},klavye:sonunaSar});
    boya();
  }
  function kes(eski?:DOMRect){
    const grup=h('span.dr-parcalar',{},...([0,1,2] as const).map(i=>ruloParcasi(t,i)));
    const cizgi=h('i.sef-cizgi.sef-dik.sef-sirada.dr-kesim-cizgisi',{'aria-hidden':'true'}),bicak=durumResmi('durum/bicak','dr-bicak');
    const zemin=dugme('1. kesikten bıçağı aşağı sür','dr-kes',grup,cizgi,bicak);
    is.append(zemin);
    /** İlk parça ayrılınca kalan rulo sağa kayar; ikinci kesik de onunla gelir. */
    const kesikYeri=()=>t.kesimler.length?kesikler[1]+3.5:kesikler[0];
    const yerles=()=>{
      grup.dataset.kesik=String(t.kesimler.length);
      cizgi.style.left=bicak.style.left=kesikYeri()+'%';bicak.style.top=UST+'%';
      zemin.setAttribute('aria-label',(t.kesimler.length+1)+'. kesikten bıçağı aşağı sür');
    };
    const UST=27;let ilerleme=UST;
    const bas=(y:number)=>{ilerleme=y;bicak.style.top=y+'%';grup.style.scale='1 '+(1-.06*Math.max(0,Math.min(1,(y-34)/36)));};
    const birak=()=>{delete zemin.dataset.kesiliyor;bas(UST);};
    // Bıçak hep kesik çizgidedir; dokunmak da aşağı sürmek de aynı kesiği bitirir.
    const kesildi=async()=>{
      if(mesgul)return;mesgul=true;
      zemin.dataset.kesiliyor='true';
      const y=ilerleme;
      await hareket(bicak,y>UST+8?[{top:y+'%'},{top:'76%'}]:[{top:y+'%',rotate:'0deg'},{top:UST-9+'%',rotate:'-12deg',offset:.45},{top:'76%',rotate:'0deg'}],y>UST+8?110:330);
      if(!sahne.isConnected)return;
      bicak.style.top='76%';grup.style.scale='';
      t.kesimler.push(kesikler[t.kesimler.length]);yaz();ses(efekt.yapis);
      const son=t.kesimler.length===2;
      grup.dataset.kesik=String(t.kesimler.length);
      const parcalar=[...grup.children];
      const ziplayan=son?parcalar.slice(1):parcalar.slice(0,2);
      ziplayan.forEach((p,i)=>void hareket(p,[{rotate:'0deg'},{rotate:(i?3:-3)+'deg',offset:.35},{rotate:(i?-1:1)+'deg',offset:.7},{rotate:'0deg'}],360));
      await bekle(son?360:170);
      if(!sahne.isConnected)return;
      if(son){
        await hareket(bicak,[{top:'76%',opacity:1},{top:'-45%',opacity:1}],240);
        mesgul=false;if(sahne.isConnected)gec('sun',grup);return;
      }
      delete zemin.dataset.kesiliyor;yerles();ilerleme=UST;mesgul=false;rehber.planla();
    };
    let tutuldu=0,giris:Animation|undefined;
    /** Çocuk rulo yerine oturmadan dokunursa beklemez: giriş biter, bıçak eline gelir. */
    const yerineOtur=()=>{for(const g of [...grup.getAnimations(),giris])g?.finish();giris=undefined;};
    jest(zemin,{basla:n=>{if(mesgul)return;yerineOtur();tutuldu=konum(zemin,n).y;zemin.dataset.kesiliyor='true';},
      tasi:n=>{if(!mesgul)bas(Math.max(UST-6,Math.min(80,UST+Math.max(0,konum(zemin,n).y-Math.max(UST,tutuldu))*1.15)));},
      birak:(_n,_ilk,tik)=>{if(mesgul)return;if(tik||ilerleme>=50)void kesildi();else birak();},iptal:()=>{if(!mesgul)birak();},klavye:()=>{yerineOtur();void kesildi();}});
    yerles();
    if(eski){
      // Az önce sarılan rulo yukarıdan tahtanın ortasına yuvarlanır, bıçak ardından gelir.
      void yerindenGel(grup,eski,440,true);
      giris=bicak.animate([{top:'-45%',opacity:0},{top:'-45%',opacity:1,offset:.5},{top:UST+5+'%',offset:.88},{top:UST+'%'}],{duration:zaman(720),easing:'ease-out'});
    }
  }
  function sun(rulo?:HTMLElement){
    const tabak=durumTabagi(t);
    const ver=dugme('Üç dürüm dilimini tepsiye koy','dr-sun',tabak);
    is.append(ver);
    const teslim=async()=>{
      if(mesgul||ver.disabled)return;mesgul=true;ver.disabled=true;sus();rehber.kapat();ses(efekt.tink);
      await hareket(ver,[{translate:'0 0',scale:'1'},{translate:'0 -7%',scale:'1.05',offset:.4},{translate:'0 150%',scale:'.92'}],380);
      a.teslim(t);
    };
    jest(ver,{birak:(_n,_ilk,tik)=>{if(tik)void teslim();},klavye:()=>void teslim()});
    if(rulo&&zaman(100)===100)void tabagaDiz(rulo,ver,tabak); // sakin hareket isteyende dilimler doğrudan tabaktadır
  }
  /** Tabak yandan kayar; kesilen parçalar sırayla zıplar, havada yüzünü döner, tabaktaki yerine konar. */
  async function tabagaDiz(rulo:HTMLElement,ver:HTMLElement,tabak:HTMLElement){
    mesgul=true;
    const havada=h('div.dr-ucus',{},rulo);is.append(havada);
    const dilimler=[...tabak.querySelectorAll<HTMLElement>('.dr-kesit')],parcalar=[...rulo.children] as HTMLElement[];
    const g=rulo.getBoundingClientRect(),orta=parcalar.map((_,i)=>({x:g.x+g.width*([16.5,50,83.5][i]+[-8,0,8][i])/100,y:g.y+g.height/2}));
    const varis=dilimler.map(merkez),boy=sahne.clientHeight;
    for(const d of dilimler)d.style.visibility='hidden';
    const tabakGelir=hareket(ver,[{translate:'150% 0'},{translate:'-3% 0',offset:.8},{translate:'0 0'}],520);
    await Promise.all([tabakGelir,...parcalar.map(async(p,i)=>{
      await bekle(200+i*150);
      const v=varis[i],o=orta[i],tepe={x:(o.x+v.x)/2,y:Math.min(o.y,v.y)-boy*.2};
      const yerinde=getComputedStyle(p).translate;
      ses(efekt.firt);
      await p.animate([{translate:yerinde,scale:'1',rotate:'0deg'},{translate:yerinde,scale:'1.06 .86',offset:.25},
        {translate:'calc('+[-8,0,8][i]+'% + '+(tepe.x-o.x)+'px) '+(tepe.y-o.y)+'px',scale:'.62 1.04',rotate:'-12deg'}],{duration:300,easing:'cubic-bezier(.3,.6,.5,1)',fill:'forwards'}).finished.catch(()=>{});
      p.style.visibility='hidden';
      const d=dilimler[i];d.style.visibility='';
      const son=getComputedStyle(d).rotate;
      await d.animate([{translate:(tepe.x-v.x)+'px '+(tepe.y-v.y)+'px',scale:'.72 1',rotate:'-30deg'},
        {translate:'0 0',scale:'1',rotate:son,offset:.68,easing:'ease-out'},{translate:'0 4%',scale:'1.14 .86',rotate:son,offset:.8},{translate:'0 0',scale:'.96 1.05',rotate:son,offset:.91},{translate:'0 0',scale:'1',rotate:son}],
        {duration:400,easing:'cubic-bezier(.5,0,.8,.6)'}).finished.catch(()=>{});
      ses(()=>efekt.nota(4+i));
    })]);
    havada.remove();
    if(ver.isConnected)void hareket(tabak,[{scale:'1'},{scale:'1.04 .96'},{scale:'1'}],240);
    mesgul=false;rehber.planla();
  }
  function ciz(rulo?:HTMLElement|DOMRect){
    sahne.dataset.evre=t.evre;is.replaceChildren();fisiIsaretle();
    if(t.evre==='diz')diz();else if(t.evre==='sar')sar();
    else if(t.evre==='kes')kes(rulo instanceof DOMRect?rulo:undefined);else sun(rulo instanceof HTMLElement?rulo:undefined);
    rehber.planla();
  }
  ciz();return sahne;
}
