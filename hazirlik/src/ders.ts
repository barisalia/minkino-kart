import './ders.css';
import { cizmeyiBagla, kagittakiIzler, ip, balon, boyalar } from './defter';
import { simge } from './cizim';
import minoSakin from '../../assets/hazirlik/etkinlik/mino-0.webp';
import minoMutlu from '../../assets/hazirlik/etkinlik/mino-1.webp';
import zipSakin from '../../assets/hazirlik/etkinlik/zipzip-0.webp';
import zipMutlu from '../../assets/hazirlik/etkinlik/zipzip-1.webp';
import { sirayaParlat } from './parlat';
import { okul } from './okul-cizim';
import type { Sabah } from './model';
import { dersSorusu, dersTahtasi, ekranFonu, etkinligiAc, ogretmenSanati } from './sinif-etkinligi';
import { yaziBaslangici } from './ders-programi';
import { efekt } from '../../src/audio/ses';
const assets=import.meta.glob<string>('../../assets/hazirlik/ders/*.webp',{eager:true,query:'?url',import:'default'});
const resim=(k:string)=>assets['../../assets/hazirlik/ders/'+k+'.webp'];
export const dersFonu=resim('derslik');
const defter=okul('defter'),masa=okul('sira');
const poz=(k:string)=>'<span class="ders-poz">'+[0,1,2].map(i=>'<img draggable="false" alt="" class="kare k'+i+'" src="'+resim(k+'-'+i)+'">').join('')+'</span>';
const ogrenci=(k:string,yer:string)=>'<div class="ogrenci '+yer+'">'+poz(k)+'<span class="sira">'+masa+'</span></div>';
const sofraPozu={mino:[minoSakin,minoMutlu],zipzip:[zipSakin,zipMutlu]};
export function okulArkadaslari(alan:HTMLElement) {
  const grup=document.createElement('div');
  grup.className='sinif-arkadaslari sofrada';
  grup.setAttribute('aria-hidden','true');
  grup.innerHTML=(['mino','zipzip'] as const).map(k=>'<div class="ogrenci arka-'+k+'"><span class="ders-poz">'+[0,1,0].map((p,i)=>'<img draggable="false" alt="" class="kare k'+i+'" src="'+sofraPozu[k][p]+'">').join('')+'</span></div>').join('');
  alan.append(grup);
}
const ornek=(tam:boolean)=>'<svg class="tahta-cizimi" viewBox="108 20 145 244" aria-hidden="true"><g fill="none" stroke="#fff3ce" stroke-width="6" stroke-linecap="round"><path pathLength="1" class="tebesir" d="'+ip+'"/>'+(tam?'<path class="tebesir ikinci" pathLength="1" d="'+balon+'"/>':'')+'</g></svg>';
const silgi=simge('silgi');
const dugme=(id:string,isim:string,ikon:string,cls='')=>'<button type="button" class="'+cls+'" data-ders="'+id+'" aria-label="'+isim+'">'+ikon+'</button>';
interface Isler { okulaDon?:()=>void; sesiDurdur:()=>void; ilerle:(s:Sabah['sahne'])=>void; ses:(id:string,son?:()=>void)=>void; kaydet:()=>void; bastan:()=>void; dokun:()=>void }
export function dersGoster(alan:HTMLElement,s:Sabah,is:Isler) {
  const zil=s.sahne==='ders-zili',atolye=s.sahne==='etkinlik';
  const yaziDaveti=zil&&s.ders.tur===yaziBaslangici;
  const giris=s.sahne==='ders'||zil, bitti=s.sahne==='resim', cizgi=s.sahne==='cizgi';
  const bolum=document.createElement('div');
  bolum.className='ders-sahnesi '+(giris?'ders-giris':'ders-calisma')+(bitti?' ders-bitti':'');
  bolum.style.setProperty('--dekor-kare','url("'+resim('derslik-kare')+'")');
  if(zil&&ekranFonu('zil-kare'))bolum.style.setProperty('--dekor-kare','url("'+ekranFonu('zil-kare')+'")');
  const hoca=dugme('ogretmen','Ceren Öğretmen’i dinle',(atolye&&ogretmenSanati(s.ders))||poz('ceren'),'ders-ceren');
  const kinoPoz=poz('kino-'+(s.renk||'yesil'))+'<span class="sira">'+masa+'</span>';
  const kinoSirasi=giris?dugme('ac','Kino’nun sırasındaki defteri aç',kinoPoz,'ogrenci sira-kino'):
    bitti?dugme('kino','Kino’yu dinle',kinoPoz,'ogrenci sira-kino'):'<div class="ogrenci sira-kino">'+kinoPoz+'</div>';
  const arkadas=(k:string,ad:string)=>atolye?dugme(k,ad+' ile derse katıl',poz(k)+'<span class="sira">'+masa+'</span>','ogrenci sira-'+k):ogrenci(k,'sira-'+k);
  const sinif='<div class="ders-dekor"><div class="ders-oda" style="--dekor-genis:url(&quot;'+((zil&&ekranFonu('zil'))||dersFonu)+'&quot;)">'+
    (atolye||zil?dersTahtasi(s.ders):ornek(!cizgi))+hoca+arkadas('mino','Mino')+arkadas('zipzip','Zıpzıp')+kinoSirasi+'</div></div>';
  sirayaParlat(bolum,'.defter-ac:not(.sergi-davet),.sergi-davet-kitabi,.pastel,.et-nesne,.et-sayilan,.et-zar,.at-nesne,.et-kalem,.bando-calgi,.sergi-nesne-karti,.sergi-tepsi,.sergi-pay,.sergi-kalem-al,.sergi-kart-el',1500,600);
  if(atolye){
    bolum.classList.add('sinif-etkinligi');bolum.innerHTML=sinif;alan.append(bolum);
    bolum.addEventListener('ders-degisti',()=>is.ilerle('etkinlik'),{once:true});
    etkinligiAc(bolum,s,{...is,nota:n=>efekt.nota(n)});
    return;
  }
  const kilavuz=bitti?'':'<path d="'+(cizgi?ip:balon)+'" fill="none" stroke="#b7bbb1" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 10"/><circle cx="180" cy="145" r="7" fill="#76b8a4" stroke="#395b51" stroke-width="1.4"/>';
  const sayfa='<svg class="ders-kagit" viewBox="0 0 360 285" role="img" aria-label="Kino’nun çizim defteri">'+kilavuz+
    '<g class="murekkep">'+kagittakiIzler(s.izler)+'</g><g class="yeni-iz" fill="none" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"></g></svg>';
  const secenekler=boyalar.map((_,i)=>dugme('boya-'+i,['Mercan boya','Turkuaz boya','Mor boya'][i],okul('kalem-'+i),'pastel')).join('');
  const boyalik='<div class="boyalar">'+secenekler+dugme('sil','Son çizgiyi sil',silgi,'ders-silgi')+'</div>';
  const calisma='<div class="ders-masa"><div class="ders-defter">'+okul('kagit-tomari','ders-kagit-zemin')+sayfa+'</div>'+
    (bitti?'<div class="ders-sonu">'+dugme('tekrar','Yeni bir balon çiz',simge('yenile'))+dugme('derse-devam','Ceren Öğretmen ile saymaya başla',simge('ileri'))+'</div>':boyalik)+'</div>';
  const davet=yaziDaveti?'<span class="sergi-davet-kitabi"><img class="sergi-acik-kitap" src="'+ekranFonu('sergi-davet-defteri')+'" alt="">'+dersTahtasi(s.ders)+'<i class="sergi-davet-oku">'+simge('ileri')+'</i></span>':
    '<span class="kucuk-kitap">'+(zil?simge('ileri'):defter)+'</span><span class="masa-kitabi">'+(zil?dersTahtasi(s.ders)+'<i class="zil-ileri">'+simge('ileri')+'</i>':defter)+'</span>';
  bolum.innerHTML=sinif+(giris?dugme('ac',zil?'Ceren Öğretmen ile derse başla':'Kino’nun defterini aç',davet,'defter-ac'+(zil?' et-zil':'')+(yaziDaveti?' sergi-davet':'')):calisma);
  alan.append(bolum);
  function secimiGoster(){bolum.querySelectorAll<HTMLButtonElement>('.pastel').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s.boya)))}
  secimiGoster();
  function uygula(b:HTMLButtonElement){
    is.dokun();const id=b.dataset.ders!;
    if(id==='ogretmen')is.ses(zil||bitti?dersSorusu(s):giris?'ders':s.sahne);
    else if(id==='kino')is.ses('balon');
    else if(id==='ac')is.ilerle(zil?'etkinlik':'cizgi');
    else if(id==='derse-devam')is.ilerle('etkinlik');
    else if(id==='bastan')is.bastan();
    else if(id==='tekrar'){s.izler=[];is.ilerle('cizgi')}
    else if(id==='sil'){
      const son=s.izler.at(-1);if(son?.asama===s.sahne){s.izler.pop();bolum.querySelector('.murekkep')!.innerHTML=kagittakiIzler(s.izler);is.kaydet()}
    }else if(id.startsWith('boya-')){s.boya=Number(id.slice(-1));secimiGoster();is.kaydet()}
  }
  const dugmeyiBul=(e:Event)=>(e.target as Element).closest<HTMLButtonElement>('button[data-ders]');
  let basili:{id:number;dugme:HTMLButtonElement;x:number;y:number}|undefined;
  let sonDokunus:{dugme:HTMLButtonElement;an:number}|undefined;
  bolum.onpointerdown=e=>{
    const dugme=dugmeyiBul(e);
    if(e.pointerType==='mouse'||!dugme||basili)return;
    basili={id:e.pointerId,dugme,x:e.clientX,y:e.clientY};
    dugme.setPointerCapture(e.pointerId);
  };
  bolum.onpointerup=e=>{
    if(!basili||e.pointerId!==basili.id)return;
    const {dugme,x,y}=basili;basili=undefined;
    if(Math.hypot(e.clientX-x,e.clientY-y)>20)return;
    sonDokunus={dugme,an:performance.now()};uygula(dugme);
  };
  bolum.onpointercancel=e=>{if(basili?.id===e.pointerId)basili=undefined};
  bolum.onclick=e=>{
    const dugme=dugmeyiBul(e);if(!dugme)return;
    if(e.detail && sonDokunus?.dugme===dugme && performance.now()-sonDokunus.an<650)return;
    uygula(dugme);
  };
  if(s.sahne==='cizgi'||s.sahne==='yuvarlak'){
    const kagit=bolum.querySelector<SVGSVGElement>('.ders-kagit')!;
    kagit.addEventListener('pointerdown',is.dokun);
    cizmeyiBagla(kagit,s.sahne,s.izler,()=>s.boya,is.kaydet,()=>is.ilerle(cizgi?'yuvarlak':'resim'));
  }
}
