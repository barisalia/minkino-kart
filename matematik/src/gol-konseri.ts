import { resimGoster } from './coz';
import './gol-konseri.css';
import { cevir } from '../../src/dil';
import { durum } from '../../src/engine/ilerleme';
import { golSesi } from './gol-ses';
import { eslikVurusu, beklenen, boy, ekle, minonunSirasi, oyuncular, partiOku, yanitla, yeniParti, type Solist, type Vurus } from './gol-ritim';
import type { Grup } from './muzikli-domino-mantik';
import domino from '../../assets/matematik/muzikli-domino/dugme.webp';
import zil from '../../assets/matematik/muzikli-domino/masa-cani.webp';
import geri from '../../assets/ortak/dugme/geri-al.webp';
import kapat from '../../assets/ortak/dugme/kapat.webp';
import yeniden from '../../assets/ortak/dugme/yeniden-dene.webp';
import yildiz from '../../assets/ingilizce/ui/yildiz.webp';
import pirpirResmi from '../../assets/macera-ates/ates-0.webp';
import nota from '../../assets/alfabe/kelime/nota.webp';

const gol=import.meta.glob<string>('../../assets/matematik/gol-konseri/*.webp',{eager:true,import:'default',query:'?url'});
const mino=import.meta.glob<string>('../../assets/matematik/muzikli-domino/mino-*.webp',{eager:true,import:'default',query:'?url'});
export const golResmi=(id:string)=>gol['../../assets/matematik/gol-konseri/'+id+'.webp'];
function resim(yol:string,cls=''){
  const img=new Image();img.className=cls;img.draggable=false;img.alt='';img.src=yol;return img;
}
function kutu(cls:string){
  const e=document.createElement('div');e.className=cls;return e;
}
function dugme(cls:string,ad:string,fn:()=>void){
  const b=document.createElement('button');
  b.type='button';b.className=cls;b.setAttribute('aria-label',ad);
  b.onclick=()=>{if(b.isConnected)fn();};return b;
}
const isim=(k:Solist)=>k==='kurbaga'?cevir('Kurbağa','Frog'):k==='ordek'?cevir('Ördek','Duck'):cevir('Baykuş','Owl');
export const golAnahtar=(g:Grup)=>'minkino-gol-konseri-v1-'+g;
export function partiYukle(grup:Grup){
  try{return partiOku(localStorage.getItem(golAnahtar(grup)),grup);}catch{return yeniParti();}
}

// Aynı sahnede beste, dinleyip bulma, Mino'yu taklit ve birlikte çalma.
export function golKonseri(kok:HTMLElement,grup:Grup,sesiAc:()=>void,masayaDon:()=>void,oyku?:()=>void){
  const kat=kutu('gk-sahne'),ses=golSesi();
  const sakin=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let p=partiYukle(grup),duzen=-1,yanlis=0,sonAn=0;
  let durak=false,kapandi=false,caliyor=false;
  const sayi=boy(grup);
  const saatler=new Set<number>(),pozlar=new Map<HTMLElement,number>();
  const baslik=document.createElement('h1');
  baslik.setAttribute('aria-live','polite');
  const ip=kutu('gk-ip');
  const sazlar=kutu('gk-sazlar');
  const kaptan=dugme('gk-kaptan',cevir('Mino’nun zilini çal','Ring Mino’s bell'),ziliCal);
  const rehber=resim(yildiz,'gk-rehber');
  let vurusAni=0,vurusNo=-1;
  kat.append(rehber);
  const tuslar=kutu('gk-tuslar');
  const fenerler:HTMLButtonElement[]=[];
  const solistler=new Map<Solist,HTMLButtonElement>();
  const seyir=Array.from({length:6},(_,i)=>resim(mino['../../assets/matematik/muzikli-domino/mino-dinler-'+i+'.webp']));
  const vurus=Array.from({length:6},(_,i)=>resim(mino['../../assets/matematik/muzikli-domino/mino-vurus-'+i+'.webp']));
  const kedi=kutu('gk-kedi');
  const minoZil=resim(zil,'gk-zil');
  kedi.append(...seyir,...vurus);
  kaptan.append(kedi,minoZil,resim(golResmi('kayik'),'gk-kayik'));
  kat.append(baslik,ip,kaptan,sazlar,tuslar);
  kok.style.backgroundImage='none';kok.append(kat);

  function sonra(ms:number,fn:()=>void){
    const id=window.setTimeout(()=>{saatler.delete(id);if(!durak&&!kapandi)fn();},ms);
    saatler.add(id);
  }
  function poz(el:HTMLElement,i:number){
    if(pozlar.get(el)===i)return;
    const onceki=pozlar.get(el);
    if(onceki!==undefined)el.children[onceki]?.classList.remove('gk-poz');
    el.children[i].classList.add('gk-poz');pozlar.set(el,i);
  }
  function kaydet(){
    try{localStorage.setItem(golAnahtar(grup),JSON.stringify(p));}catch{ /* Açık tur korunur. */ }
  }
  function gorselIpucu(){return grup==='minik'||!durum.i.ayarlar.efekt||!durum.i.ayarlar.seviye||yanlis>0;}
  const gecerli=(el:HTMLElement)=>{
    const adim=String(Number(el.dataset.hareket||0)+1);el.dataset.hareket=adim;
    return ()=>el.dataset.hareket===adim;
  };
  function dalga(el:HTMLElement){
    if(sakin)return;
    const d=kutu('gk-dalga');el.append(d);
    const a=d.animate([{scale:'.65',opacity:1},{scale:'1.27',opacity:0}],{duration:550,easing:'ease-out'});
    a.onfinish=()=>d.remove();
  }
  function ucus(el:HTMLElement,n=2){
    if(sakin)return;
    for(let i=0;i<n;i++){
      const e=resim(nota,'gk-nota'),yon=i%2?-1:1;
      el.append(e);
      e.style.left=(i%2?13:74)+'%';
      const x=yon*(44+Math.floor(i/2)*36);
      const a=e.animate([
        {transform:'translate(0,0) rotate(-9deg)',opacity:0},
        {transform:'translate('+x*.48+'%,-38%) rotate(8deg)',opacity:1,offset:.24},
        {transform:'translate('+x+'%,-136%) rotate(16deg)',opacity:0},
      ],{duration:630,delay:i*39,easing:'ease-out',fill:'backwards'});
      a.onfinish=()=>e.remove();
    }
  }
  function hayvan(kim:Solist,neseli=false){
    const b=solistler.get(kim)!;
    const kare=b.querySelector<HTMLElement>('.gk-oyuncu')!;
    const suruyor=gecerli(kare);
    if(!sakin){poz(kare,1);dalga(b);ucus(b,neseli?3:1);}
    else poz(kare,2);
    const sira=neseli?[[85,2],[220,3],[345,1],[435,0]]:[[85,2],[220,1],[310,0]];
    for(const [ms,j] of sira)sonra(ms,()=>{if(suruyor()&&(!sakin||j===0))poz(kare,j);});
  }
  function minoCal(){
    const devam=gecerli(kedi);
    poz(kedi,sakin?9:7);
    for(const [ms,j] of [[82,8],[165,9],[253,10],[346,11],[465,0]])sonra(ms,()=>{
      if(!devam())return;
      if(j===9&&!sakin)minoZil.animate([{translate:'0 0'},{translate:'0 6%'},{translate:'0 0'}],{duration:115});
      if(!sakin||j===0)poz(kedi,j);
    });
  }
  function kirp(){
    if(kapandi||durak||sakin)return;
    const suruyor=gecerli(kedi);
    for(const [ms,j] of [[0,1],[125,2],[238,3],[370,4],[514,5],[650,0]])
      sonra(ms,()=>{if(!caliyor&&suruyor())poz(kedi,j);});
  }
  let bekleyen=0;
  const kirpSaati=window.setInterval(()=>{
    if(durak||sakin||caliyor||tasima)return;
    if(pozlar.get(kedi)===0)kirp();
    if(p.dizi.length===0){
      const b=solistler.get(oyuncular[bekleyen++%oyuncular.length])!;
      const el=b.querySelector<HTMLElement>('.gk-oyuncu')!;
      const devam=gecerli(el);poz(el,1);dalga(b);
      sonra(260,()=>{if(devam())poz(el,0);});
    }
  },3600);
  function temizle(){
    birak();for(const t of saatler)clearTimeout(t);
    saatler.clear();ses.dur();caliyor=false;
    for(const el of pozlar.keys()){gecerli(el);poz(el,0);}
    for(const b of fenerler)b.classList.remove('gk-vurgu','gk-eslik');
    rehber.getAnimations().forEach(a=>a.cancel());
    vurusNo=-1;
    kat.querySelectorAll('.gk-nota,.gk-dalga,.gk-yildiz').forEach(x=>x.remove());
    kat.classList.remove('gk-caliyor');kaptan.classList.remove('gk-sahne-sesi');
  }
  function kutla(){
    ses.bitir();for(const k of oyuncular)hayvan(k,true);
    if(sakin)return;
    for(let i=0;i<12;i++){
      const y=document.createElement('i');y.className='gk-yildiz';kat.append(y);
      y.style.left=(19+6*i)+'%';y.style.top=(40+(i%3)*4)+'%';
      y.style.backgroundColor=['#ffda42','#fffaf0','#ff839f'][i%3];
      const x=(i-6)*35;
      const a=y.animate([{translate:'0 0',opacity:0},{translate:x*.6+'% -'+(280+i%4*110)+'%',opacity:1,offset:.43},{translate:x+'% 100%',opacity:0}],
        {duration:870,delay:i*28,fill:'backwards'});
      a.onfinish=()=>y.remove();
    }
  }
  function kart(tema:string,etiket:string,simge:string,fn:()=>void){
    const b=dugme('gk-tus '+tema,etiket,fn);
    const y=document.createElement('span');y.textContent=etiket;
    b.append(resim(simge),y);tuslar.append(b);return b;
  }
  const tas=kart('gk-tas','Domino',domino,masayaDon);
  tas.setAttribute('aria-label',cevir('Domino masası','Domino table'));
  const kutuTus=kart('gk-kutu','',golResmi('kutu'),merkez);
  const yuva=kutu('gk-oynat');
  yuva.append(kutuTus.firstElementChild!);kutuTus.prepend(yuva);
  const sag=kart('gk-geri','',geri,geriAl);
  function tusYaz(b:HTMLButtonElement,yazi:string,yol:string){
    const img=b.querySelector('img')!;
    if(img.getAttribute('src')!==yol)resimGoster(img,yol);
    b.lastElementChild!.textContent=yazi;b.setAttribute('aria-label',yazi);
  }
  if(oyku)kart('pp-geri',cevir('Pırpır','Firefly'),pirpirResmi,oyku);
  // Dokunma ilk seçenek. Sürükleyerek bir solisti doğrudan dolu bir fenere de bırakabilirsin.
  let tasima:{id:number;x:number;y:number;el:HTMLButtonElement;iz?:HTMLImageElement}|undefined;
  function birak(){
    const is=tasima;
    tasima=undefined;
    is?.iz?.remove();
    fenerler.forEach(f=>f.classList.remove('gk-hedef'));
    if(is?.el.hasPointerCapture(is.id))is.el.releasePointerCapture(is.id);
  }
  function hedef(x:number,y:number){
    return fenerler.findIndex((f,i)=>{
      const r=f.getBoundingClientRect();
      return i<=p.dizi.length && x>=r.left && x<=r.right && y>=r.top-8 && y<=r.bottom+10;
    });
  }
  function tasinabilir(el:HTMLButtonElement,k:Solist){
    let yut=false;
    el.addEventListener('click',e=>{
      if(!yut)return;
      yut=false;e.preventDefault();e.stopImmediatePropagation();
    },true);
    el.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary||tasima||durak||kapandi||caliyor||beklenen(p)>=0)return;
      yut=false;tasima={id:e.pointerId,x:e.clientX,y:e.clientY,el};
      el.setPointerCapture(e.pointerId);
    };
    el.onpointermove=e=>{
      const is=tasima;
      if(!is||is.id!==e.pointerId||is.el!==el)return;
      if(!is.iz){
        if(Math.hypot(e.clientX-is.x,e.clientY-is.y)<10)return;
        is.iz=resim(golResmi(k+'-3'),'gk-tasinan');
        kat.append(is.iz);
      }
      const r=kat.getBoundingClientRect();
      is.iz.style.left=(e.clientX-r.left)+'px';is.iz.style.top=(e.clientY-r.top)+'px';
      const s=hedef(e.clientX,e.clientY);
      fenerler.forEach((f,i)=>f.classList.toggle('gk-hedef',s===i));
    };
    el.onpointerup=e=>{
      if(tasima?.id!==e.pointerId||tasima.el!==el)return;
      const suruklendi=!!tasima.iz;birak();
      if(!suruklendi)return;
      yut=true;window.setTimeout(()=>{yut=false;},0);
      const s=hedef(e.clientX,e.clientY);
      if(s<0||beklenen(p)>=0||caliyor)return;
      duzen=s<p.dizi.length?s:-1;dokun(k);
    };
    el.onpointercancel=el.onlostpointercapture=e=>{if(tasima?.id===e.pointerId)birak();};
  }
  for(const kim of oyuncular){
    const b=dugme('gk-saz gk-'+kim,isim(kim),()=>dokun(kim));
    b.dataset.ses=kim;tasinabilir(b,kim);
    const el=kutu('gk-oyuncu');
    for(let i=0;i<4;i++)el.append(resim(golResmi(kim+'-'+i)));
    b.append(resim(golResmi('yaprak'),'gk-yaprak'),el);
    poz(el,0);solistler.set(kim,b);sazlar.append(b);
  }
  for(let i=0;i<sayi;i++){
    const f=dugme('gk-fener','',()=>fenerSec(i));
    const yuz=document.createElement('span');
    f.append(resim(golResmi('fener'),'gk-kabuk'),resim(yildiz,'gk-rozet'),yuz);
    fenerler.push(f);ip.append(f);
  }
  function ciz(yazi?:string,butun=false){
    kat.dataset.asama=p.asama;
    const bul=p.asama==='bul',taklit=p.asama==='taklit',tam=p.asama==='konser',bos=p.dizi.length===0;
    const hedef=beklenen(p);
    baslik.textContent=yazi??(duzen>=0?cevir('Yeni sesi seç','Pick a new sound'):
      bul?cevir('Kim saklandı?','Who is hiding?'):
      taklit?cevir('Mino gibi çal','Copy Mino'):
      tam?cevir('Bir fener seç','Pick a lantern'):
      bos?cevir('İlk sesi seç','Pick a sound'):cevir('Sırada kim var?','Who’s next?'));
    const renk=!butun&&hedef>=0&&gorselIpucu()&&!caliyor?p.dizi[hedef].ses:undefined;
    solistler.forEach((el,k)=>el.classList.toggle('gk-ipucu',renk===k));
    fenerler.forEach((f,i)=>{
      const v=p.dizi[i];
      const sakli=!butun&&bul&&i===p.eksik||taklit&&i>=p.dogru;
      const secili=i===(duzen>=0?duzen:hedef>=0?hedef:p.dizi.length);
      f.classList.toggle('gk-secili',secili);
      const yuz=f.lastElementChild!;
      const simge=!v?'bos':sakli?'sakli':v.ses;
      if(f.dataset.resim!==simge){
        yuz.replaceChildren();f.dataset.resim=simge;
        if(v&&!sakli)yuz.append(resim(golResmi(v.ses+'-0')));
        else yuz.textContent=sakli?'?':'';
      }
      f.disabled=!v;
      f.setAttribute('aria-pressed',String(duzen===i));
      f.setAttribute('aria-label',cevir((i+1)+'. fener', 'Lantern '+(i+1))+(v?' · '+(sakli?cevir('Dinle','Listen'):isim(v.ses)):''));
    });
    const ad=caliyor?cevir('Durdur','Stop'):bos?cevir('Mino çalsın','Mino plays'):tam?cevir('Konser','Concert'):cevir('Dinle','Listen');
    tusYaz(kutuTus,ad,golResmi('kutu'));
    const sil=!tam&&!taklit&&!bos;
    sag.hidden=bos;
    tusYaz(sag,duzen>=0?cevir('Vazgeç','Cancel'):sil?cevir('Geri al','Undo'):cevir('Yeni ezgi','New tune'),duzen>=0?kapat:sil?geri:yeniden);
  }
  function vurgula(i:number){
    fenerler.forEach((el,j)=>el.classList.toggle('gk-vurgu',j===i));
  }
  function vurusGoster(i:number){
    vurusAni=performance.now();vurusNo=i;
    if(sakin||i===sayi-1)return;
    const kap=kat.getBoundingClientRect();
    const konum=(n:number)=>{
      const r=fenerler[n].getBoundingClientRect();
      return (r.x+r.width*.5-kap.x)/kap.width*100;
    };
    const a=konum(i),b=konum(i+1);
    rehber.getAnimations().forEach(h=>h.cancel());
    rehber.animate([
      {left:a+'%',top:'31%',opacity:0,rotate:'-15deg'},
      {left:(a*.75+b*.25)+'%',top:'34%',opacity:1,rotate:'0deg',offset:.25},
      {left:(a+b)*.5+'%',top:'34.5%',opacity:1,rotate:'15deg',offset:.5},
      {left:(a*.25+b*.75)+'%',top:'34%',opacity:1,rotate:'30deg',offset:.75},
      {left:b+'%',top:'31%',opacity:0,rotate:'45deg'}
    ],{duration:p.dizi[i+1].ara});
  }
  function birlikte(){
    if(!caliyor||p.asama!=='konser')return;
    const i=eslikVurusu(performance.now(),vurusAni,vurusNo,p.dizi,grup);
    if(i<0||fenerler[i].classList.contains('gk-eslik'))return;
    fenerler[i].classList.add('gk-eslik');
    if(!sakin)fenerler[i].querySelector('.gk-rozet')!.animate([
      {scale:'.36',rotate:'-18deg'},{scale:'1.26',rotate:'8deg',offset:.58},{scale:'1',rotate:'0deg'}
    ],{duration:320});
  }
  function ziliCal(){
    if(durak||kapandi)return;
    sesiAc();ses.zil();minoCal();dalga(kaptan);ucus(kaptan,1);birlikte();
  }
  function cal(v:Vurus,i:number,orkestra=false){
    vurgula(i);hayvan(v.ses,orkestra);ses.soyle(v.ses);
    if(orkestra){minoCal();ses.ritim(i);if(caliyor&&p.asama==='konser')vurusGoster(i);}
  }
  function soruyuTekrarla(){
    const hedef=beklenen(p);
    if(hedef<0)return;
    const v=p.dizi[hedef];ses.soyle(v.ses);vurgula(hedef);
    if(gorselIpucu())hayvan(v.ses);
    sonra(420,()=>vurgula(-1));
  }
  function oynat(){
    temizle();sonAn=0;duzen=-1;
    if(!p.dizi.length){
      p=minonunSirasi(grup,p.tur);kaydet();
    }
    const taklit=p.asama==='taklit',tam=p.asama==='konser';
    caliyor=true;kat.classList.add('gk-caliyor');
    ciz(tam?cevir('Hep birlikte!','All together!'):cevir('Dinle','Listen'));
    const basla=taklit?p.dogru:0;
    let zaman=0;
    for(let i=basla;i<p.dizi.length;i++){
      if(i>basla)zaman+=p.dizi[i].ara;
      if(i===basla)cal(p.dizi[i],i,tam||taklit);
      else sonra(zaman,()=>cal(p.dizi[i],i,tam||taklit));
    }
    if(tam){
      // İkinci turda eşlik sürer, çocuk dilediği an üzerine çalabilir.
      zaman+=700;
      for(let i=0;i<p.dizi.length;i++){
        if(i)zaman+=p.dizi[i].ara;
        sonra(zaman,()=>{
          if(!i)ciz(cevir('Sen de çal!','Play along!'));
          cal(p.dizi[i],i,true);
          ses.armoni(p.dizi[i].ses,i);
        });
      }
    }
    sonra(zaman+520,()=>{
      caliyor=false;kat.classList.remove('gk-caliyor');vurgula(-1);
      if(tam)kutla();
      ciz();
      if(p.asama==='bul')sonra(235,soruyuTekrarla);
    });
  }
  function merkez(){
    if(durak||kapandi)return;
    sesiAc();
    if(caliyor){temizle();ciz();return;}
    oynat();
  }
  function geriAl(){
    if(durak||kapandi)return;
    temizle();sonAn=yanlis=0;
    if(duzen>=0)duzen=-1;
    else if(p.asama==='yaz'||p.asama==='bul'){
      p={...yeniParti(p.tur),dizi:p.dizi.slice(0,-1)};
    }else p=yeniParti(p.tur+1);
    kaydet();ciz();
  }
  function fenerSec(i:number){
    if(durak||kapandi||!p.dizi[i])return;
    sesiAc();temizle();sonAn=0;
    if(p.asama==='taklit'||p.asama==='bul'){
      ciz();
      if(i===beklenen(p)){soruyuTekrarla();return;}
      if(p.asama==='taklit'&&i>=p.dogru){oynat();return;}
    }else duzen=duzen===i?-1:i;
    cal(p.dizi[i],i);ciz();sonra(390,()=>vurgula(-1));
  }
  function dokun(k:Solist){
    if(durak||kapandi)return;
    sesiAc();
    const an=performance.now();
    if(caliyor&&p.asama==='konser'){
      hayvan(k,true);ses.soyle(k);ses.vurgu(k);birlikte();
      kaptan.classList.add('gk-sahne-sesi');sonra(235,()=>kaptan.classList.remove('gk-sahne-sesi'));
      return;
    }
    temizle();
    if(duzen>=0){
      const i=duzen;duzen=-1;sonAn=0;
      p.dizi[i]={...p.dizi[i],ses:k};kaydet();cal(p.dizi[i],i,true);
      ciz();sonra(405,()=>vurgula(-1));return;
    }
    if(p.asama==='yaz'){
      p=ekle(p,grup,k,sonAn?an-sonAn:560);sonAn=an;yanlis=0;
      const i=p.dizi.length-1;kaydet();cal(p.dizi[i],i);
      if(p.asama==='bul'){
        ciz(cevir('Senin ezgin','Your tune'),true);
        sonra(550,oynat);
      }else{
        ciz();
        sonra(360,()=>{if(!caliyor&&duzen<0&&p.dizi.length===i+1)vurgula(-1);});
      }
      return;
    }
    if(p.asama==='konser'){
      hayvan(k,true);ses.soyle(k);ses.ritim(oyuncular.indexOf(k));ciz();return;
    }
    const i=beklenen(p);
    const q=yanitla(p,k);
    if(q===p){
      yanlis++;hayvan(k);ses.soyle(k);
      ciz(cevir('Bir daha dinle','Listen again'));
      sonra(490,()=>{ciz();soruyuTekrarla();});return;
    }
    p=q;yanlis=0;
    kaydet();cal(p.dizi[i],i);ciz();
    if(q.asama==='konser'){
      ciz(cevir('Konser başlıyor!','Showtime!'));sonra(480,oynat);
    }else sonra(370,()=>vurgula(-1));
  }
  poz(kedi,0);ciz();
  // Arka plan CSS üzerinden geliyor. Nilüferleri önce düz mavi yüzeyde göstermeyelim.
  const acilis=[resim(golResmi('gol')),resim(geri),resim(kapat),resim(yeniden),...kat.querySelectorAll('img')];
  kat.style.visibility='hidden';
  function goster(){
    window.clearTimeout(bekci);
    if(!kapandi)kat.style.visibility='';
  }
  const bekci=window.setTimeout(goster,1250);
  void Promise.allSettled(acilis.map(im=>im.decode())).then(goster);
  return {
    ipucu(){
      if(kapandi||durak)return;
      sesiAc();
      if(beklenen(p)>=0){temizle();yanlis++;ciz();soruyuTekrarla();}
      else if(p.dizi.length)oynat();
      else {temizle();ciz(cevir('Birini seç','Pick one'));oyuncular.forEach((k,i)=>sonra(510*i,()=>{hayvan(k);ses.soyle(k);}));}
    },
    duraklat(bekle:boolean){
      durak=bekle;sonAn=0;
      if(bekle){temizle();kat.classList.add('gk-dur');}
      else {kat.classList.remove('gk-dur');ciz();}
    },
    kapat(){kapandi=true;window.clearTimeout(bekci);window.clearInterval(kirpSaati);temizle();kat.remove();}
  };
}

