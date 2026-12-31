import { simge } from './cizim';
import { CIZIM } from '../../src/ui/ortak-dugme';
import { okul,okulUrl } from './okul-cizim';
import { sirayaParlat } from './parlat';
import { konular,type Konu } from './pano-resmi';
import { en,boy,palet,bosPano,resimAtolyesi,ucuBirlestir,panoGalerisi,panoyaAs,resminKopyasi,type PanoKaydi,type Arac,type Hamle,type Nokta } from './pano-resmi';
const kalem=okulUrl('kalem-siyah');
import firca from '../../assets/hazirlik/etkinlik/kalemlik-1.webp';
import kova from '../../assets/giysin/ikon/kova.webp';
import masaFonu from '../../assets/hazirlik/ders-ekranlari/senlik-masa.webp';
import panoFonu from '../../assets/hazirlik/ders-ekranlari/senlik-pano.webp';
import './pano.css';

export function panoSozu(d:PanoKaydi){
  if(d.konu!=='balon'){
    if(d.durum==='kazandi')return 'pano_resim_as';
    if(d.durum==='diger')return 'pano_resim_diger';
    return 'pano_'+d.konu+(d.durum==='inceleme'?'_bak':'');
  }
  return d.durum==='inceleme'?'pano_'+d.eksik:d.durum==='kazandi'?'pano_kazandi':d.durum==='diger'?'pano_diger':'pano_basla';
}
const kosullar=['balon-sekil','balon-boya','balon'].map(ad=>okul(ad));
// Astra'nın örnek resimleri; -cizgi: aynı resmin yalnız siyah konturu
const ornekler:Record<Konu,string>={balon:'balon',tirtil:'tirtil',isik:'trafik-isigi'};
const adlar={balon:'Balon şenliği',tirtil:'Minik tırtıl',isik:'Trafik ışığı'};
export function panoTahtasi(konu:Konu='balon'){
  return '<figure class="pano-ornek">'+okul('resim-kagidi','pano-ornek-kagit')+'<img class="pano-ornek-resim" draggable="false" alt="'+adlar[konu]+' örneği" src="'+okulUrl(ornekler[konu])+'"></figure>';
}
const renkAdlari=['Mercan','Güneş sarısı','Yeşil','Mavi','Mor'];
const raptiye=okul('raptiye','pano-raptiye');
const gorsel=(adres:string)=>'<img alt="" draggable="false" src="'+adres+'">';
const tus=(id:string,ad:string,ic:string,stil='')=>'<button type="button" data-pano="'+id+'" aria-label="'+ad+'" class="'+stil+'">'+ic+'</button>';
const tablo='<canvas class="pano-tuval" role="img" aria-label="Balon şenliği resmi"></canvas>';
const rehber=(konu:Konu)=>'<img class="pano-kilavuz" alt="" draggable="false" src="'+okulUrl(ornekler[konu]+'-cizgi')+'">';

/* Ceren Öğretmen'in çizişi: kalem izin üstünden geçtikçe örnek resmin konturu, sonra boyası açılır.
   Ölçüler 700 birimlik örnek resme göredir. */
interface Adim { tur:'cizgi'|'boya'; noktalar:Nokta[]; en:number }
const halka=(x:number,y:number,rx:number,ry:number):Nokta[]=>Array.from({length:49},(_,i)=>[x+rx*Math.sin(i*Math.PI/24),y-ry*Math.cos(i*Math.PI/24)]);
function adimlar(konu:Konu):Adim[]{
  const a:Adim[]=[];
  const cizgi=(noktalar:Nokta[],en=40)=>a.push({tur:'cizgi',noktalar,en});
  const boya=(x:number,y:number,r:number)=>a.push({tur:'boya',noktalar:[[x,y]],en:r});
  if(konu==='balon')for(const [x,y,rx,ry,ip] of [[208,234,140,170,1],[499,172,126,152,0]]){
    cizgi(halka(x,y,rx,ry));boya(x,y+20,232);
    cizgi(ip?[[x,y+178],[x+2,y+196],[199,470],[214,520],[232,570],[222,625],[210,672]]:[[x,y+160],[x+1,y+178],[490,400],[502,445],[519,500],[508,565],[485,627]],58);
  }
  if(konu==='tirtil'){
    for(const [x,y,r] of [[133,398,104],[318,376,110],[537,349,130]]){cizgi(halka(x,y,r,r),46);boya(x,y,r+22)}
    cizgi([[530,215],[515,180],[487,160]],60);cizgi([[562,215],[575,180],[597,150]],60);cizgi([[580,310],[584,314]],60);cizgi([[600,350],[610,372],[640,370],[650,345]],36);
    for(const [x,y] of [[120,515],[307,500],[505,485]])cizgi([[x,y-12],[x,y+32],[x+48,y+36]],52);
  }
  if(konu==='isik'){
    cizgi([[350,18],[430,20],[454,45],[454,545],[430,592],[270,592],[246,565],[246,45],[270,20],[350,18]],44);
    cizgi([[330,592],[332,680],[372,680],[372,592]],44);
    for(const y of [130,304,477])cizgi(halka(350,y,78,78),30);
    boya(350,350,440);
  }
  return a;
}
interface Baglar { sesiDurdur:()=>void; konus:(ad:string)=>void; kaydet:()=>void; dokun:()=>void; eve:()=>void; deftere?:()=>void; devam?:()=>void }
export function panoyuAc(masa:HTMLElement,d:PanoKaydi,is:Baglar){
  let atelier:ReturnType<typeof resimAtolyesi>,aktif:{id:number;h:Hamle}|null=null;
  // panoAcik: çizerken panoya bakılıyor; yeniAsildi: az önce asılan resim (asılma hareketi); buyuk: büyütülen resim
  let panoAcik=false,yeniAsildi=false,buyuk:number|null=null;
  masa.dataset.tur='pano';masa.classList.add('pano-atolye');
  const tahta=masa.parentElement?.querySelector<HTMLElement>('.et-tahta');
  function tahtayiBagla(){
    if(!tahta)return;
    const ornek=tahta.querySelector<HTMLElement>('.pano-ornek');
    if(!ornek)return;
    const dugme=document.createElement('button');dugme.className='pano-ornek-ac';
    dugme.type='button';dugme.setAttribute('aria-label','Ceren Öğretmen çizerek göstersin');
    dugme.onclick=()=>{if(!aktif&&!masa.querySelector('.pano-gosterim')){is.dokun();ornekDersi()}};
    ornek.append(dugme);
  }
  function ornekDersi(){
    const kat=document.createElement('div');kat.className='pano-gosterim';
    kat.setAttribute('role','dialog');kat.setAttribute('aria-label','Ceren Öğretmen’in çizimi');
    kat.innerHTML='<div class="pano-calisma"><div class="pano-kagit"><canvas class="pano-tuval"></canvas><img class="pano-ornek-kalem" alt="" src="'+kalem+'"></div></div><div class="pano-son">'+tus('ornek-tekrar','Örneği tekrar izle',simge('yenile'))+tus('ornek-kapat','Kendi kâğıdıma dön',gorsel(kalem))+'</div>';
    masa.append(kat);
    const tuval=kat.querySelector('canvas')!,kalemUcu=kat.querySelector<HTMLElement>('.pano-ornek-kalem')!;
    tuval.width=1080;tuval.height=720;
    const ctx=tuval.getContext('2d')!,SOL=190,UST=10;
    const katman=()=>{const c=document.createElement('canvas');c.width=c.height=700;return c.getContext('2d')!};
    const izler={cizgi:katman(),boya:katman()},ara=katman(),isler=adimlar(d.konu);
    const tam=new Image(),kontur=new Image();tam.src=okulUrl(ornekler[d.konu]);kontur.src=okulUrl(ornekler[d.konu]+'-cizgi');
    let kare=0,kapandi=false;
    const kapat=()=>{kapandi=true;cancelAnimationFrame(kare);is.sesiDurdur();kat.remove();tahta?.querySelector<HTMLButtonElement>('button')?.focus()};
    function izSur(a:Adim,oran:number){
      const c=izler[a.tur];c.lineCap=c.lineJoin='round';c.lineWidth=a.en;
      const n=Math.max(1,Math.ceil(oran*(a.noktalar.length-1)));
      c.beginPath();
      if(a.tur==='boya'){c.arc(a.noktalar[0][0],a.noktalar[0][1],a.en*oran,0,Math.PI*2);c.fill();return a.noktalar[0]}
      c.moveTo(...a.noktalar[0]);for(let i=1;i<=n;i++)c.lineTo(...a.noktalar[i]);c.stroke();return a.noktalar[n];
    }
    function bas(){
      ctx.clearRect(0,0,tuval.width,tuval.height);
      for(const [ad,resim] of [['boya',tam],['cizgi',kontur]] as const){
        ara.globalCompositeOperation='source-over';ara.clearRect(0,0,700,700);ara.drawImage(izler[ad].canvas,0,0);
        ara.globalCompositeOperation='source-in';ara.drawImage(resim,0,0,700,700);
        ctx.drawImage(ara.canvas,SOL,UST,700,700);
      }
    }
    async function oynat(){
      cancelAnimationFrame(kare);izler.cizgi.clearRect(0,0,700,700);izler.boya.clearRect(0,0,700,700);is.konus(d.konu==='balon'?'pano_ciz':'pano_'+d.konu);
      await Promise.all([tam.decode(),kontur.decode()]).catch(()=>{});if(kapandi)return;
      const bitir=()=>{ctx.clearRect(0,0,tuval.width,tuval.height);ctx.drawImage(tam,SOL,UST,700,700);kalemUcu.hidden=true};
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){bitir();return}
      cancelAnimationFrame(kare);bas();
      let i=0,baslangic=performance.now();
      function ilerle(t:number){
        if(!kat.isConnected)return;
        const a=isler[i],sure=a.tur==='boya'?460:Math.min(1050,260+a.noktalar.length*16);
        const oran=Math.min(1,Math.max(0,(t-baslangic)/sure)),[x,y]=izSur(a,oran);
        kalemUcu.hidden=a.tur==='boya';kalemUcu.style.left=(SOL+x)/tuval.width*100+'%';kalemUcu.style.top=(UST+y)/tuval.height*100+'%';
        bas();
        if(oran===1){i++;baslangic=t;if(i===isler.length){bitir();return}}
        kare=requestAnimationFrame(ilerle);
      }
      kare=requestAnimationFrame(ilerle);
    }
    kat.onpointerdown=kat.onpointerup=e=>e.stopPropagation();
    kat.onclick=e=>{e.stopPropagation();const id=(e.target as Element).closest('button')?.dataset.pano;if(id==='ornek-kapat')kapat();if(id==='ornek-tekrar')oynat()};
    kat.onkeydown=e=>{if(e.key==='Escape')kapat()};
    kat.querySelector<HTMLButtonElement>('[data-pano=ornek-kapat]')!.focus();oynat();
  }
  tahtayiBagla();
  const secici=(key:string)=>masa.querySelector<HTMLButtonElement>('[data-pano="'+key+'"]')!;
  function araclariGoster(){
    for(const b of masa.querySelectorAll<HTMLButtonElement>('[data-pano]')){
      const ad=b.dataset.pano!;
      if(['kalem','firca','kova'].includes(ad))b.setAttribute('aria-pressed',String(ad===d.arac));
      if(ad.startsWith('renk-'))b.setAttribute('aria-pressed',String(Number(ad.slice(5))===d.renk));
    }
    secici('geri').disabled=!d.hamleler.length;
    secici('rehber').setAttribute('aria-pressed',String(d.rehber));
    masa.dataset.rehber=String(d.rehber);
  }
  function degistir(durum:PanoKaydi['durum']){
    d.durum=durum;is.kaydet();goster();is.konus(panoSozu(d));
  }
  function cizimiBagla(c:HTMLCanvasElement){
    const nokta=(e:PointerEvent):Nokta=>{
      const r=c.getBoundingClientRect();
      return [Math.max(0,Math.min(en-1,Math.round((e.clientX-r.left)*en/r.width))),Math.max(0,Math.min(boy-1,Math.round((e.clientY-r.top)*boy/r.height)))];
    };
    const al=(e:PointerEvent)=>{
      if(!aktif||aktif.id!==e.pointerId)return;
      const pts=aktif.h.noktalar,p=nokta(e),son=pts[pts.length-1];
      if(Math.hypot(son[0]-p[0],son[1]-p[1])>=2){
        if(pts.length>=595)aktif.h.noktalar=pts.filter((_,i)=>!(i%2));
        aktif.h.noktalar.push(p);
      }
    };
    c.onpointerdown=e=>{
      if(aktif||e.button!==0)return;e.preventDefault();is.dokun();
      if(d.hamleler.length>=180){is.konus('pano_dolu');return}
      const h:Hamle={arac:d.arac,renk:d.renk,noktalar:[nokta(e)]};
      if(d.arac==='firca')h.sinirli=true;
      aktif={id:e.pointerId,h};c.setPointerCapture(e.pointerId);if(h.arac!=='kova')atelier.goster(h);
    };
    c.onpointermove=e=>{
      if(!aktif||aktif.id!==e.pointerId||aktif.h.arac==='kova')return;
      for(const p of e.getCoalescedEvents?.()??[])al(p);
      al(e);atelier.goster(aktif.h);
    };
    c.onpointerup=e=>{
      if(!aktif||aktif.id!==e.pointerId)return;
      const h=aktif.h;if(h.arac!=='kova')al(e);aktif=null;
      ucuBirlestir(h,d.hamleler);
      const sonuc=atelier.uygula(h);
      if(sonuc){d.hamleler.push(h);is.kaydet()}else if(sonuc===false)is.konus(d.konu==='balon'?'pano_acik':'pano_alan');
      atelier.goster();araclariGoster();
    };
    c.onpointercancel=c.onlostpointercapture=e=>{if(aktif?.id===e.pointerId){aktif=null;atelier.goster()}};
  }
  function goster(){
    const galeri=panoGalerisi(),duvar=(d.durum==='kazandi'||panoAcik)&&galeri.length>0;
    const pano=d.durum==='kazandi'||d.durum==='diger'||duvar,cizim=d.durum==='cizim'&&!duvar;
    if(buyuk!==null&&!galeri[buyuk])buyuk=null;
    masa.dataset.durum=d.durum;masa.style.backgroundImage='url("'+(pano?panoFonu:masaFonu)+'")';
    const araclar=tus('kalem','Çizgi kalemi',gorsel(kalem))+tus('firca','Boya fırçası',gorsel(firca))+tus('kova','İçini doldur',gorsel(kova));
    const renkler=palet.map((_,i)=>tus('renk-'+i,renkAdlari[i]+' boya',okul('boya-kutu-'+i),'pano-renk')).join('');
    const sira=d.eksik==='sekil'?0:d.eksik==='ip'?2:1;
    const kontrol=d.durum==='inceleme'?'<div class="pano-inceleme" role="img" aria-label="Öğretmenin gösterdiği eksik adım">'+(d.konu==='balon'?kosullar.map((ikon,i)=>'<span class="'+(i===sira?'bak':i<sira?'tam':'')+'">'+ikon+'</span>').join(''):'<span class="bak">'+okul(ornekler[d.konu])+'</span>')+'</div>':'';
    const sonuc=panoAcik&&duvar?tus('ciz','Çizimime dön',gorsel(kalem))+tus('ev','Ana menüye dön',simge('ev')):d.durum==='inceleme'?tus('onar','Çizimime dön',gorsel(kalem))+tus('gec','Bu hâliyle bitir, panoyu gör',simge('ileri')):
      (is.devam&&d.durum==='kazandi'?tus('devam','Sınıfı toplamaya geç',simge('ileri')):'')+(is.deftere?tus('defter','Ders defterime dön',simge('geri')):'')+tus('yenile',d.durum==='diger'?'Resmimi tamamla':'Yeni resim çiz',d.durum==='diger'?gorsel(kalem):simge('yenile'))+tus('ev','Ana menüye dön',simge('ev'));
    masa.dataset.duvar=String(duvar);
    const asili=(r:{resim:string},i:number)=>tus('resim-'+i,i===buyuk?'Panoya geri as':'Asılı resim '+(i+1)+', büyüt','<img alt="" draggable="false" src="'+r.resim+'">'+raptiye+'','pano-asili'+(i===0&&yeniAsildi?' yeni':'')+(i===buyuk?' tek':''));
    const sutun=galeri.length<2?1:galeri.length<5?2:3,satir=Math.ceil(galeri.length/sutun);
    const alan=duvar?'<div class="pano-calisma"><div class="pano-duvar" style="--s:'+(buyuk===null?sutun:1)+';--r:'+(buyuk===null?satir:1)+'">'+(buyuk===null?galeri.map(asili).join(''):asili(galeri[buyuk],buyuk))+'</div></div>':
      '<div class="pano-calisma"><div class="pano-kagit">'+tablo.replace('Balon şenliği',adlar[d.konu])+(d.durum==='diger'?'<img class="pano-ogretmen" alt="" src="'+okulUrl(ornekler[d.konu])+'">':'')+(cizim?rehber(d.konu):'')+(pano?''+raptiye+'':'')+'</div></div>';
    masa.innerHTML=alan+
      (cizim?'<div class="pano-alet">'+araclar+'</div><div class="pano-araclar"><div class="pano-palet">'+tus('geri','Son işlemi geri al',simge('geri-al'))+renkler+tus('rehber','Çizim yardımını aç veya kapat',CIZIM.ipucu)+'</div>'+tus('goster','Resmi Ceren Öğretmen’e göster',simge('ileri'),'pano-teslim')+'</div>':
      '<div class="pano-panel">'+kontrol+'<div class="pano-son">'+(d.durum==='inceleme'?tus('dinle','Öğretmenin önerisini tekrar dinle',simge('ses')):'')+sonuc+'</div></div>');
    yeniAsildi=false;
    // en büyük kâğıdı veren sütun sayısı (yatay telefonda 3×2, tablette 2×3 gibi)
    const duvarEl=masa.querySelector<HTMLElement>('.pano-duvar');
    if(duvarEl&&buyuk===null){
      const W=duvarEl.clientWidth,H=duvarEl.clientHeight,n=galeri.length;let eniyi=0;
      for(let s=1;s<=n;s++){const r=Math.ceil(n/s),g=Math.min(W/s-W*.02,(H/r-H*.03)*1.5);if(g>eniyi*1.04){eniyi=g;duvarEl.style.setProperty('--s',String(s));duvarEl.style.setProperty('--r',String(r))}}
    }
    const c=masa.querySelector('canvas');if(!c)return;
    atelier=resimAtolyesi(c);atelier.yukle(d.durum==='diger'?[]:d.hamleler);
    if(cizim){araclariGoster();cizimiBagla(c)}
  }
  let basilan:HTMLButtonElement|null=null,baslangic:Nokta=[0,0];
  const sec=(ev:Event)=>(ev.target as Element).closest<HTMLButtonElement>('[data-pano]');
  masa.onpointerdown=ev=>{basilan=sec(ev);baslangic=[ev.clientX,ev.clientY]};
  masa.onpointercancel=()=>{basilan=null};
  masa.onpointerup=ev=>{
    if(ev.pointerType==='mouse')return;
    const b=sec(ev),ayni=b===basilan;basilan=null;
    if(b&&ayni&&Math.hypot(ev.clientX-baslangic[0],ev.clientY-baslangic[1])<18)uygula(b);
  };
  masa.onclick=ev=>{
    const b=sec(ev),ayni=b===basilan;basilan=null;
    if(b&&(!ev.detail||ayni))uygula(b);
  };
  function uygula(b:HTMLButtonElement){
    if(b.disabled||aktif)return;
    is.dokun();const id=b.dataset.pano!;
    if(id==='ev'){is.eve();return}
    if(id==='pano'){panoAcik=true;buyuk=null;goster();return}
    if(id==='ciz'){panoAcik=false;buyuk=null;goster();return}
    if(id.startsWith('resim-')){const i=Number(id.slice(6));buyuk=buyuk===i?null:i;goster();return}
    if(id==='defter'){is.deftere?.();return}
    if(id==='devam'){is.devam?.();return}
    if(id==='onar'||id==='yenile'){
      const oneri=panoSozu(d);
      if(d.durum==='kazandi'){
        const konu=konular[(konular.indexOf(d.konu)+1)%konular.length],taslaklar=d.taslaklar;
        Object.assign(d,bosPano(),{konu,taslaklar,hamleler:taslaklar[konu]??[]});delete taslaklar[konu];
        const tahta=masa.parentElement?.querySelector('.et-tahta');if(tahta){tahta.innerHTML=panoTahtasi(konu);tahtayiBagla()}
      }
      d.durum='cizim';panoAcik=false;buyuk=null;is.kaydet();goster();is.konus(id==='onar'?oneri:panoSozu(d));return;
    }
    if(id==='gec'){degistir('diger');return}
    if(id==='dinle'){is.konus(panoSozu(d));return}
    if(id==='goster'){
      const eksik=atelier.degerlendir(d.konu);if(eksik)d.eksik=eksik;
      else{panoyaAs(resminKopyasi(masa.querySelector('canvas')!));yeniAsildi=true;buyuk=null}
      degistir(eksik?'inceleme':'kazandi');return;
    }
    if(id==='geri'){d.hamleler.pop();atelier.yukle(d.hamleler)}
    else if(id==='rehber'){d.rehber=!d.rehber;if(d.rehber)is.konus(d.konu==='balon'?'pano_ciz':panoSozu(d))}
    else if(id.startsWith('renk-')){d.renk=Number(id.slice(5));if(d.arac==='kalem')d.arac='firca'}
    else {d.arac=id as Arac;if(id==='kova')is.konus(d.konu==='balon'?'pano_boya':'pano_alan')}
    is.kaydet();araclariGoster();
  }
  goster();
  sirayaParlat(masa,'[data-pano]:not(:disabled)');
}
