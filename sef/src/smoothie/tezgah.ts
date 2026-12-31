import {h} from '../../../src/ui/dom';
import {arkaPlanDinle} from '../../../src/kabuk/yon';
import {efekt} from '../../../src/audio/efekt';
import {konus,sus} from '../../../src/audio/konusma';
import {sutEkle} from './sut';
import {surahiKonumu} from './egim';
import {ingilizce} from '../../../src/dil';
import {dugme} from '../gorsel';
import {jest,merkez,zaman} from '../hareket';
import {hareketRehberi} from '../rehber';
import {misafirResmi} from '../misafir';
import type {SiparisMisafiri} from '../restoran-karakterleri';
import {sesIzni} from '../ses-izni';
import {bardagaDokmeSesi,blenderSesi,tezgahiSustur} from '../mutfak-ses';
import {arac,bardakDolumu,dilim,siparisBardagi,smoothieBardagi,buzIsareti} from './gorsel';
import {meyveAdi,renkAdi,smoothieRengi,tezgahRenkleri,type BardakIstegi,type Meyve,type MeyveCifti,type SmoothieKaydi} from './tarif';
import './tezgah.css';
const kayitlar=import.meta.glob<string>('../../../assets/sef/smoothie/*.mp3',{eager:true,query:'?url',import:'default'});
const smoothieSozleri: Record<string,string> = {
  meyve: 'Choose two ingredients and put them in the pitcher.',
  kapak: 'Put the lid on the pitcher.',
  karistir: 'Hold the orange button down.',
  dok: 'Fill the glass to the line.',
  servis: 'Put your drink on the tray.',
  'buz-sec': 'Choose with or without ice. Put your drink on the tray.',
  'kivam-sec': 'Keep holding the button for a smoother drink.',
  'numune-rafi': 'Pick one of your mixes or try two new fruits.',
  'yarim-dok': 'Fill the glass halfway.',
};
export function smoothieRepligi(ad:string){return ingilizce()?smoothieSozleri[ad]:kayitlar['../../../assets/sef/smoothie/'+ad+'.mp3'];}

// A short tap places an item, while a drag must land on the open pitcher.
function tasi(kaynak:HTMLButtonElement,hedef:HTMLElement,yerlestir:()=>void){
  let ilkX=0,ilkY=0,tutulan:number|undefined;
  const temizle=()=>{
    kaynak.style.removeProperty('transform');kaynak.classList.remove('sm-tasiniyor');
    hedef.classList.remove('sm-hedef');tutulan=undefined;
  };
  kaynak.onpointerdown=e=>{
    if(tutulan!==undefined||!e.isPrimary||e.button!==0)return;
    tutulan=e.pointerId;kaynak.setPointerCapture(e.pointerId);
    ilkX=e.clientX;ilkY=e.clientY;kaynak.classList.add('sm-tasiniyor');hedef.classList.add('sm-hedef');
  };
  kaynak.onpointermove=e=>{
    if(e.pointerId===tutulan)kaynak.style.transform='translate('+(e.clientX-ilkX)+'px,'+(e.clientY-ilkY)+'px)';
  };
  kaynak.onpointerup=e=>{
    if(e.pointerId!==tutulan)return;
    const r=hedef.getBoundingClientRect();
    const tutturdu=e.clientX>=r.left-8&&e.clientX<=r.right+8&&e.clientY>=r.top-14&&e.clientY<=r.bottom+8;
    temizle();
    if(tutturdu||Math.hypot(e.clientX-ilkX,e.clientY-ilkY)<8)yerlestir();
  };
  kaynak.onpointercancel=kaynak.onlostpointercapture=e=>{if(e.pointerId===tutulan)temizle();};
  kaynak.onclick=e=>{if(e.detail===0)yerlestir();};
}

const BOY={tam:88,yarim:52} as const;
export function smoothieIstasyonu(alan:HTMLElement,s:SmoothieKaydi,istek:MeyveCifti,kaydet:()=>void,bitir:()=>void,sesli:()=>boolean,buzIstegi:boolean|undefined,bardakIstegi:BardakIstegi|undefined,misafir:SiparisMisafiri){
  const tezgah=h('section.sm-tezgah',{'aria-label':'Meyve karışımı tezgâhı'});
  const eksikler=()=>{const kalan=[...istek];for(const m of s.meyveler){const i=kalan.indexOf(m);if(i>=0)kalan.splice(i,1);}return kalan;};
  if(s.evre==='meyve'&&s.meyveler.length===2)s.evre='kapak';
  const fis=h('div.sm-fis',{role:'img','aria-label':'Müşterinin istediği içecek: '+renkAdi(istek)},misafirResmi(misafir,'istek'),siparisBardagi(istek,bardakIstegi));
  const fisMeyveleri=istek.map(m=>{const el=dilim(m);fis.append(el);return el;});
  if(buzIstegi)fis.append(buzIsareti(true));
  const istasyon=h('div.sm-alan');
  const duyuru=h('span.sm-duyuru',{'role':'status'});
  alan.append(tezgah);tezgah.append(fis,istasyon,duyuru);
  let etkin=true,mesgul=false,kare=0;
  let arkada=false, araVer:(()=>void)|undefined;
  const gorunurluk=()=>{if(document.hidden||arkada)araVer?.();};
  document.addEventListener('visibilitychange',gorunurluk);
  const arkaPlaniBirak=arkaPlanDinle(v=>{arkada=v;gorunurluk();});
  const ses=(fn:()=>void)=>{if(sesli()&&sesIzni('efekt'))fn();};
  const sonra=(ms:number,is:()=>void)=>window.setTimeout(()=>{if(etkin&&tezgah.isConnected)is();},zaman(ms));
  /** Bekleyen çocuğa tek hedefi gösterir. */
  const isaret=hareketRehberi(tezgah,()=>{
    const q=(x:string)=>tezgah.querySelector<HTMLElement>(x),sur=q('.sm-surahi');
    if(s.evre==='meyve'){const b=q('.sm-meyve[data-meyve="'+(eksikler()[0]??'')+'"]');return b&&sur?[merkez(b),merkez(sur)]:[];}
    if(s.evre==='kapak'){const b=q('.sm-kapak');if(!b||!sur)return [];const r=sur.getBoundingClientRect();return [merkez(b),{x:r.x+r.width*.45,y:r.y}];}
    const b=q('.sm-motor-tusu,.sm-dok-tusu')??q(buzIstegi===false?'.sm-servis-bardagi':'.sm-buz-sec');return b?[merkez(b)]:[];
  },()=>etkin&&!mesgul,()=>{
    const ad=s.evre==='dok'&&bardakIstegi?.yarim?'yarim-dok':s.evre;
    if(s.evre!=='servis'&&sesli()&&sesIzni('konusma'))void konus(smoothieRepligi(ad));
  });
  function asama(e:SmoothieKaydi['evre']){s.evre=e;kaydet();ciz();}
  function ciz(yeni?:Meyve){
    cancelAnimationFrame(kare);
    istasyon.replaceChildren();tezgah.dataset.evre=s.evre;
    const kalan=eksikler();
    fisMeyveleri.forEach((el,i)=>{el.dataset.kondu=String(!kalan.includes(istek[i])||(istek[0]===istek[1]&&i===0&&kalan.length<2));});
    const komut={meyve:'Siparişteki iki malzemeyi sürahiye koy.',kapak:'Kapağı sürahiye tak.',karistir:'Turuncu düğmeye bas.',dok:'Sürahiye dokun, bardağı doldur.',servis:'İçecek hazır.'};
    duyuru.textContent=komut[s.evre];
    const makina=h('div.sm-makina');
    const motor=arac('motor','sm-motor'),kap=arac('kapak','sm-takili-kapak');
    const surahi=h('div.sm-surahi',{},arac('surahi','sm-cam'));
    const ic=h('div.sm-surahi-ici',{},h('i.sm-icecek'));
    const icMeyve=h('div.sm-dilimler');
    s.meyveler.forEach((m,i)=>{
      if(m==='sut')return;
      const parca=dilim(m);parca.className='sm-parca';parca.dataset.sira=String(i);if(m===yeni&&i===s.meyveler.length-1)parca.classList.add('sm-yeni');icMeyve.append(parca);
    });
    tezgah.style.setProperty('--sm-renk',smoothieRengi(s.meyveler));
    surahi.append(ic,icMeyve);
    if(s.evre==='karistir')surahi.append(kap);
    makina.append(motor,surahi);istasyon.append(makina);
    function miktarlar(){
      const sut=s.meyveler.filter(m=>m==='sut').length*18;
      const secim=s.evre==='meyve'||s.evre==='kapak';
      const surahiDolumu=secim?sut:s.evre==='karistir'?sut+(60-sut)*s.karisim/100:60;
      ic.style.setProperty('--sm-renk',secim||(s.evre==='karistir'&&sut&&s.karisim<10)?'#fffefa':smoothieRengi(s.meyveler));
      ic.style.setProperty('--sm-dolu',surahiDolumu*(1-s.bardak/100)+'%');
      icMeyve.style.setProperty('--sm-parca-oran',String(Math.max(0,1-s.karisim/80)));
      icMeyve.hidden=s.karisim>=80;
    }
    miktarlar();
    isaret.planla();
    if(s.evre==='meyve'){
      const sepet=h('div.sm-sepet',{'role':'group','aria-label':'Meyve seçenekleri'});
      for(const m of tezgahRenkleri){
        const b=dugme(meyveAdi[m]+(m==='sut'?' ekle':' dilimini sürahiye koy'),'sm-meyve',dilim(m));
        b.dataset.meyve=m;sepet.append(b);
        tasi(b,surahi,()=>{
          if(mesgul||s.evre!=='meyve')return;
          s.meyveler.push(m);kaydet();ses(()=>efekt.pof());ciz(m);
          if(s.meyveler.length===2){mesgul=true;sonra(m==='sut'?1250:650,()=>{mesgul=false;asama('kapak');});}
        });
      }
      istasyon.append(sepet);
      if(yeni==='sut')sutEkle(surahi,ic,s.meyveler.filter(m=>m==='sut').length);
      return;
    }
    if(s.evre==='kapak'){
      const kapat=dugme('Kapağı sürahiye tak','sm-kapak',arac('kapak'));
      tasi(kapat,surahi,()=>{if(s.evre==='kapak'){ses(()=>efekt.yapis());asama('karistir');}});istasyon.append(kapat);
      return;
    }
    const cam=smoothieBardagi(s.meyveler,s.bardak,'sm-servis-bardagi',s.buzlu,s.karisim);
    if(s.evre!=='karistir')istasyon.append(cam);
    if(s.evre==='servis'){
      const sun=()=>{if(mesgul)return;mesgul=true;ses(()=>efekt.dogru());sonra(1000,()=>{isaret.kapat();bitir();});};
      // Buz çocuğun kararıdır: küpü bardağa atar ya da bardağa dokunup buzsuz sunar.
      if(buzIstegi!==undefined&&!s.buzlu){
        const buz=dugme('Bardağa buz küpü ekle','sm-buz-sec',arac('buz'));
        tasi(buz,cam,()=>{if(s.buzlu||mesgul)return;s.buzlu=true;kaydet();ses(()=>efekt.nota(7));ciz();});
        const buzsuz=()=>{if(mesgul)return;s.buzlu=false;kaydet();sun();};
        cam.setAttribute('role','button');cam.setAttribute('aria-label','Buzsuz servis et');cam.tabIndex=0;cam.style.cursor='pointer';cam.style.pointerEvents='auto';
        cam.onclick=buzsuz;cam.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();buzsuz();}};
        istasyon.append(buz);
      }else sun();
      return;
    }
    // Tek dokunuş istenen kıvamda ve çizgide kendiliğinden durur. İkinci dokunuş erken durdurur,
    // parmağını hiç kaldırmayan çocuk ise çizgiyi geçer; az da fazla da bardakta görünür.
    const dok=s.evre==='dok';
    const kumanda=dugme(dok?'Sürahiden bardağa dök':'Blender düğmesine bas',dok?'sm-dok-tusu':'sm-motor-tusu');
    makina.append(kumanda);
    const akim=h('i.sm-akis',{'aria-hidden':true});akim.hidden=true;
    if(dok)istasyon.append(akim);
    const eg=dok?surahiKonumu(surahi,ic,akim):undefined;
    const ilk=dok?s.bardak:s.karisim,son=dok?(bardakIstegi?.yarim?BOY.yarim:BOY.tam):bardakIstegi?.kivam==='taneli'?62:100;
    eg?.(ilk,0,false);
    let calisiyor=false,tutuluyor=false,durdur=false,basildi=0;
    const enAz=dok?35:45;
    const calistir=()=>{
      if(calisiyor){if(performance.now()-basildi>150)durdur=true;return;}
      if(mesgul)return;
      calisiyor=true;basildi=performance.now();
      mesgul=true;tezgah.classList.add('sm-calisiyor');ses(()=>efekt.secim());
      const egme=dok?zaman(260):0,sure=zaman(dok?1900:2300);
      let onceki:number|undefined=basildi,gecen=0;
      // Arka planda parmak bırakma olayı gelmeyebilir. Dönüşte tek dokunuş gibi hedefte dur.
      araVer=()=>{onceki=undefined;tutuluyor=false;tezgahiSustur();};
      let sonSes=-1000,uzadi=false;
      const adim=(an:number)=>{
        if(!etkin||!kumanda.isConnected)return;
        if(document.hidden||arkada){kare=requestAnimationFrame(adim);return;}
        // Bazı WebView'lar gizlenme olayı vermeden kareleri askıya alır.
        if(onceki!==undefined && an-onceki>300)araVer?.();
        if(onceki!==undefined)gecen+=Math.max(0,an-onceki);
        onceki=an;
        const egim=dok?Math.min(1,gecen/egme):0,ulasilan=Math.min(100,ilk+Math.max(20,son-ilk)*Math.max(0,gecen-egme)/sure);
        const bitti=ulasilan>=100||(durdur?ulasilan>=enAz:!tutuluyor&&ulasilan>=son);
        // Tek dokunuş tam çizgide biter; uzun basış bırakıldığı yerde.
        const yuzde=bitti&&!uzadi?Math.max(ilk,Math.min(ulasilan,son)):ulasilan;
        if(ulasilan>son&&tutuluyor)uzadi=true;
        if(dok){s.bardak=yuzde;bardakDolumu(cam,yuzde);eg!(yuzde,Math.max(0,egim),egim===1&&!bitti);}else s.karisim=yuzde;
        miktarlar();
        if(egim===1||!dok)if(!bitti&&an-sonSes>510){ses(dok?()=>bardagaDokmeSesi(yuzde>50):blenderSesi);sonSes=an;}
        if(!bitti){kare=requestAnimationFrame(adim);return;}
        calisiyor=false;araVer=undefined;tezgah.classList.remove('sm-calisiyor');tezgahiSustur();
        if(dok)eg!(yuzde,0,false);
        kaydet();ses(()=>dok?efekt.tink():efekt.eslesti());
        sonra(dok?350:600,()=>{mesgul=false;asama(dok?'servis':'dok');});
      };
      kare=requestAnimationFrame(adim);
    };
    jest(kumanda,{basla:()=>{tutuluyor=!calisiyor;calistir();},birak:()=>{tutuluyor=false;},iptal:()=>{tutuluyor=false;},klavye:calistir});
  }
  ciz();
  return ()=>{etkin=false;document.removeEventListener('visibilitychange',gorunurluk);arkaPlaniBirak();isaret.kapat();cancelAnimationFrame(kare);tezgahiSustur();sus();};
}
