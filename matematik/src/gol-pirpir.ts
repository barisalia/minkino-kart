import { resimGoster } from './coz';
import './gol-pirpir.css';
import { cevir } from '../../src/dil';
import { durum } from '../../src/engine/ilerleme';
import { golResmi } from './gol-konseri';
import { oyuncular, type Solist } from './gol-ritim';
import { golDoga } from './gol-doga';
import { golUcus } from './gol-ucus';
import { golAnlati } from './gol-anlati';
import { ilkYol, ilerle, yolAnahtari, yolKur, yolOku } from './gol-yol';
import type { Grup } from './muzikli-domino-mantik';
import zil from '../../assets/matematik/muzikli-domino/masa-cani.webp';
import yenidenResmi from '../../assets/ortak/dugme/yeniden-dene.webp';
import { salla } from './bekleyen-el';
import yorgan from '../../assets/matematik/pirpir/yorgan.webp';
import uyanik from '../../assets/macera-ates/ates-0.webp';
import uyku from '../../assets/macera-ates/ates-4.webp';
import yildiz from '../../assets/ingilizce/ui/yildiz.webp';
import parmak from '../../assets/ingilizce/ui/el.webp';
import kiyi from '../../assets/matematik/pirpir/kiyi.webp';
import odaFon from '../../assets/matematik/pirpir/oda.webp';

const mino=import.meta.glob<string>('../../assets/matematik/muzikli-domino/mino-*.webp',{eager:true,query:'?url',import:'default'});
const tr=cevir;
const ad=(k:Solist)=>k==='kurbaga'?tr('Kurbağa','Frog'):k==='ordek'?tr('Ördek','Duck'):tr('Baykuş','Owl');
function kutu(cls:string) {
  const el=document.createElement('div');el.className=cls;return el;
}
function cizim(src:string,cls='') {
  const el=new Image();el.src=src;el.alt='';el.draggable=false;el.className=cls;return el;
}
function tus(cls:string,etiket:string,fn:(e:MouseEvent)=>void) {
  const el=document.createElement('button');
  el.type='button';el.className=cls;el.setAttribute('aria-label',etiket);
  el.onclick=e=>{if(el.isConnected)fn(e);};return el;
}
export function pirpir(kok:HTMLElement,grup:Grup,sesiAc:()=>void,yeniKopru:()=>void){
  const anahtar=yolAnahtari(grup);
  let y=ilkYol();
  try{y=yolOku(localStorage.getItem(anahtar),grup);}catch{ /* Oturumda oynanır. */ }
  let rota=yolKur(grup,y.tur);
  const sakin=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sahne=kutu('gk-sahne pp');
  const doga=golDoga(),ses=golAnlati();
  const baslik=document.createElement('h1');baslik.setAttribute('aria-live','polite');
  const dis=kutu('pp-dis'), ic=kutu('pp-ic');
  const ip=kutu('pp-ip'), isiklar=kutu('pp-isiklar');
  const grupEl=kutu('gk-sazlar'), alt=kutu('gk-tuslar');
  const yeniden=tus('pp-yeni',tr('Yeni oyun','Play again'),tekrarOyna);
  yeniden.append(cizim(yenidenResmi));alt.append(yeniden);
  const kaptan=tus('gk-kaptan',tr('Mino’nun zilini çal','Ring Mino’s bell'),zileBas);
  const kedi=kutu('gk-kedi');
  const kediPoz=[...Array.from({length:6},(_,i)=>'dinler-'+i),...Array.from({length:6},(_,i)=>'vurus-'+i)];
  kedi.append(...kediPoz.map(s=>cizim(mino['../../assets/matematik/muzikli-domino/mino-'+s+'.webp'])));
  kaptan.append(kedi,cizim(zil,'gk-zil'),cizim(golResmi('kayik'),'gk-kayik'));
  const kapi=tus('pp-kapi',tr('Pırpır’ın evi','Firefly’s home'),zileBas);
  const piri=tus('pp-istek',tr('Pırpır ile yeniden dinle','Listen again with Firefly'),ipucu);
  const perde=kutu('pp-perde');
  const okuyucu=kutu('pp-ritim');
  const dokunEl=cizim(parmak,'pp-dokun');
  const kivilcim=cizim(yildiz,'pp-kivilcim');
  const yolIzi=kutu('pp-yol');
  yolIzi.append(kivilcim);
  for(const el of [okuyucu,dokunEl,yolIzi])el.setAttribute('aria-hidden','true');
  const hedef=kutu('pp-yastik');
  const yavru=cizim(uyanik,'pp-yavru');
  const anne=cizim(uyku,'pp-anne');
  const ortu=tus('pp-yorgan',tr('Yorganı Pırpır’ın üstüne çek','Tuck Firefly in'),e=>{if(!e.detail)ort();});
  ortu.append(cizim(yorgan));
  const fon=cizim(odaFon,'pp-fon');
  const gece=kutu('pp-gece');
  ic.append(fon,gece,hedef,yavru,anne,ortu);
  dis.append(ip,kapi,kaptan,grupEl,okuyucu,piri,yolIzi);
  sahne.append(dis,ic,isiklar,baslik,alt,dokunEl,perde);
  kok.style.backgroundImage='none';kok.append(sahne);
  const ucus=golUcus(dis,sakin);
  const hayvanlar=new Map<Solist,HTMLButtonElement>();
  const fenerler:HTMLButtonElement[]=[];
  let evre='',kapali=false,donuk=false,seri=0,hata=0;
  const saatler=new Map<number,(v:boolean)=>void>();
  const aktif=()=>!donuk&&!kapali;
  const yaz=()=>{try{localStorage.setItem(anahtar,JSON.stringify(y));}catch{ /* Yerel kayıt zorunlu değil. */ }};
  function durumYaz(id:string,metin:string){
    dokunEl.hidden=true;
    yolIzi.hidden=true;
    evre=id;sahne.dataset.evre=id;baslik.textContent=metin;
    sahne.dataset.adim=y.fener+'-'+y.sira;
    sahne.dataset.lamba=String(y.lamba??'');
    yeniden.hidden=!y.uyudu;
    ortu.disabled=y.lamba===null||y.uyudu;
    kapi.disabled=y.fener!==3;
    piri.hidden=y.oda||y.fener===3||id==='uc'||id==='ruzgar';
    piri.style.left=konum(y.fener)[0]+'%';piri.style.top=konum(y.fener)[1]+'%';
    if(id==='zil')isaret(kaptan,true);
    kaptan.setAttribute('aria-label',y.fener===3?tr('Zili çal','Ring the bell'):tr('Mino’dan ipucu al','Ask Mino for a hint'));
  }
  function isaret(el:HTMLElement,zil=false){
    const r=sahne.getBoundingClientRect(),a=el.getBoundingClientRect();
    dokunEl.style.left=((a.left-r.left+a.width*(zil ? .68 : .63))/r.width*100)+'%';
    dokunEl.style.top=((a.top-r.top+a.height*(zil ? .645 : .58))/r.height*100)+'%';
    dokunEl.hidden=false;
  }
  function bekle(ms:number,token=seri) {
    if(!aktif()||token!==seri)return Promise.resolve(false);
    return new Promise<boolean>(resolve=>{
      const id=window.setTimeout(()=>{saatler.delete(id);resolve(aktif()&&token===seri);},ms);
      saatler.set(id,resolve);
    });
  }
  function sonra(ms:number,f:()=>void){
    void bekle(ms).then(devam=>{if(devam)f();});
  }
  function poz(k:HTMLElement,n:number){
    for(let i=0;i<k.childElementCount;i++)k.children[i].classList.toggle('gk-poz',i===n);
  }
  function sus(){
    seri++;
    for(const [id,bitir] of saatler){clearTimeout(id);bitir(false);}
    for(const el of [dokunEl,kivilcim])for(const a of el.getAnimations())a.cancel();
    dokunEl.hidden=true;yolIzi.hidden=true;
    saatler.clear();doga.dur();ses.dur();ucus.dur();
    poz(kedi,0);
    for(const b of hayvanlar.values()){
      poz(b.querySelector<HTMLElement>('.gk-oyuncu')!,0);
      b.classList.remove('pp-ipucu','pp-ses');
    }
    for(const f of fenerler)f.classList.remove('pp-ses','pp-yol-sira');
    okuyucu.querySelectorAll('.pp-cagri').forEach(e=>e.classList.remove('pp-cagri'));
    sahne.querySelectorAll('.pp-ucan,.gk-dalga,.pp-ruzgar').forEach(e=>e.remove());
    perde.classList.remove('pp-kes');
  }
  function dalga(b:HTMLElement){
    if(sakin)return;
    const d=kutu('gk-dalga');b.append(d);
    d.animate([{scale:'.55',opacity:1},{scale:'1.2',opacity:0}],{duration:625,easing:'ease-out'}).onfinish=()=>d.remove();
  }
  function soyle(k:Solist,sesli=true){
    const b=hayvanlar.get(k)!;
    const el=b.querySelector<HTMLElement>('.gk-oyuncu')!;
    const id=String(Number(el.dataset.sira??0)+1);el.dataset.sira=id;
    if(sesli)doga.cagir(k);
    dalga(b);b.classList.add('pp-ses');
    poz(el,sakin?2:1);
    const kareler=k==='ordek'?[[65,2],[160,1],[248,2],[371,1],[475,3],[624,1],[746,0]]:
      k==='kurbaga'?[[100,2],[221,3],[351,1],[437,2],[575,0]]:[[94,2],[227,3],[402,2],[529,1],[644,0]];
    for(const [ms,n] of kareler)sonra(ms,()=>{
      if(el.dataset.sira!==id)return;
      if(!sakin||!n)poz(el,n);
      if(!n)b.classList.remove('pp-ses');
    });
  }
  function minoBak(zili=false){
    if(sakin){poz(kedi,zili?9:2);sonra(480,()=>poz(kedi,0));return;}
    const s=zili?[6,7,8,9,10,11,0]:[1,2,3,4,5,0];
    s.forEach((n,i)=>sonra(i*103,()=>poz(kedi,n)));
  }
  const renkYolu=()=>grup==='minik'||!durum.i.ayarlar.efekt||durum.i.ayarlar.seviye===0;
  for(const k of oyuncular){
    const b=tus('gk-saz gk-'+k,ad(k),()=>cevap(k));
    b.dataset.ses=k;
    const oyuncu=kutu('gk-oyuncu');
    for(let i=0;i<4;i++)oyuncu.append(cizim(golResmi(k+'-'+i)));
    poz(oyuncu,0);b.append(cizim(golResmi('yaprak'),'gk-yaprak'),oyuncu);
    grupEl.append(b);hayvanlar.set(k,b);
  }
  const dugum=(i:number)=>rota[i][rota[i].length-1];
  for(let i=0;i<3;i++){
    const f=tus('pp-fener','',()=>{if(y.oda)lambaSec(i);else ipucu();});
    f.dataset.no=String(i);
    f.append(cizim(golResmi('fener'),'pp-kabuk'),kutu('pp-iclik'));
    fenerler.push(f);isiklar.append(f);
  }
  function fenerCiz(hepsi=false){
    fenerler.forEach((f,i)=>{
      const acik=hepsi||i<y.fener;
      const aktif=!y.oda&&!hepsi&&y.fener===i;
      const secili=y.lamba===i;
      f.classList.toggle('pp-aktif',aktif);
      f.classList.toggle('pp-yanik',acik&&(!y.oda||y.lamba===null||secili));
      f.classList.toggle('pp-secili',secili);
      f.dataset.hayvan=dugum(i);
      f.disabled=y.oda?y.uyudu:!aktif;
      f.setAttribute('aria-label',y.oda?ad(dugum(i))+' '+tr('gece lambası','night light'):tr('Feneri dinle','Listen to the lantern'));
      const ici=f.lastElementChild!;
      ici.replaceChildren();
      if(acik&&!hepsi)ici.append(cizim(golResmi(dugum(i)+'-0')));
      else if(hepsi)ici.append(cizim(yildiz));
      else if(aktif)ici.textContent='?';
    });
    okuyucu.replaceChildren();
    if(!y.oda&&y.fener<3){
      for(let i=0;i<rota[y.fener].length;i++){
        const yuva=kutu('pp-iz');
        yuva.append(cizim(golResmi('yaprak'),'pp-nota-yaprak'));
        if(i<y.sira)yuva.append(cizim(golResmi(rota[y.fener][i]+'-0'),'pp-nota-resim'));
        else if(i===y.sira)yuva.classList.add('pp-sirada');
        okuyucu.append(yuva);
      }
    }
  }
  function konum(i:number){
    return [[85,31],[63.15,31],[45.45,32],[27.6,30]][i] as [number,number];
  }
  function yerles(){
    dis.hidden=y.oda;ic.hidden=!y.oda;
    sahne.classList.toggle('pp-oda',y.oda);
    kapi.classList.toggle('pp-sicak',y.fener===3);
    sahne.classList.toggle('pp-uyudu',y.uyudu);
    if(!y.oda)ucus.kon(...konum(y.fener));
    else{
      resimGoster(yavru,y.uyudu?uyku:uyanik);
      resimGoster(anne,uyanik);
    }
    fenerCiz();
  }
  function yardimEt(){
    if(evre!=='sec'||y.oda||y.fener>=3)return;
    const k=rota[y.fener][y.sira],el=hayvanlar.get(k)!;
    el.classList.add('pp-ipucu');
    isaret(el);
    const kim=k==='ordek'?tr('Ördeğe','the duck'):k==='kurbaga'?tr('Kurbağaya','the frog'):tr('Baykuşa','the owl');
    baslik.textContent=y.fener===0?tr(kim+' dokun, feneri yak!','Tap '+kim+' to light the lantern!'):
        tr(kim+' dokun','Tap '+kim);
  }
  function siradaki(){
    if(y.oda||y.fener>=3)return;
    const s=rota[y.fener], kalan=s.length-y.sira;
    const mesaj=y.sira?tr('Sırada hangi hayvan var?','Which animal is next?'):
      kalan===1?tr('Sesini duyduğun hayvana dokun','Tap the animal you heard'):
        kalan===2?tr('İkisine sırayla dokun','Tap both in order'):tr('Üçüne sırayla dokun','Tap all three in order');
    durumYaz('sec',mesaj);
    if(renkYolu()||hata>0||!y.fener)yardimEt();
    else sonra(5500,yardimEt);
  }
  async function dinlet(ip=false){
    const token=seri;
    if(!aktif()||y.oda||y.fener>=3)return;
    const f=fenerler[y.fener];
    const s=rota[y.fener], kalan=s.length-y.sira;
    const mesaj=kalan===1?tr('Dinle, kim sesleniyor?','Listen. Who’s calling?'):
      kalan===2?tr('İki sesi dinle','Listen for two calls'):tr('Üç sesi dinle','Listen for three calls');
    durumYaz('dinle',mesaj);
    if(!ip&&!y.sira&&y.fener<2){
      await ses.soyle(!y.fener||s.length===1?'dinle':'taklit');
      if(!aktif()||seri!==token)return;
    }
    ucus.dinle();minoBak();
    for(let i=y.sira;i<s.length;i++){
      const k=s[i],ms=doga.cagir(k);
      f.classList.add('pp-ses');
      const iz=okuyucu.children[i];
      iz.classList.add('pp-cagri');
      // Örneği dinlerken çocuk sesi, hareketi ve sırasını birlikte görür.
      // Dokunma sırası geldiğinde yalnız kendi tamamladığı yapraklar dolu kalır.
      const ornek=cizim(golResmi(k+'-2'),'pp-nota-resim');
      iz.append(ornek);
      soyle(k,false);
      if(!await bekle(ms,token))return;
      f.classList.remove('pp-ses');iz.classList.remove('pp-cagri');
      ornek.remove();
      if(i+1<s.length&&!await bekle(265,token))return;
    }
    siradaki();
    if(!ip&&!y.sira&&y.fener===0)void ses.soyle('dokun');
    else if(!ip&&!y.sira&&y.fener===1&&s.length>1)void ses.soyle('sira');
  }
  function ritimUcur(k:Solist,hedef:HTMLElement){
    if(sakin)return;
    const a=hayvanlar.get(k)!.getBoundingClientRect(),b=hedef.getBoundingClientRect();
    const r=sahne.getBoundingClientRect();
    const img=cizim(golResmi(k+'-3'),'pp-ucan');
    sahne.append(img);
    const x=a.left+a.width/2-r.left,z=b.left+b.width/2-r.left;
    const y0=a.top+a.height*.25-r.top,y1=b.top+b.height*.5-r.top;
    img.animate([
      {left:x+'px',top:y0+'px',opacity:.6,scale:'.75'},
      {left:(x+z)/2+'px',top:(y0+y1)/2-r.height*.095+'px',opacity:1,scale:'1.13',offset:.52},
      {left:z+'px',top:y1+'px',opacity:1,scale:'.84'}
    ],{duration:520,easing:'ease-in-out'}).onfinish=()=>img.remove();
  }
  async function cevap(k:Solist){
    if(!aktif()||y.oda||!['sec','ara'].includes(evre))return;
    sesiAc();sus();const token=seri;
    const once=y, yeni=ilerle(y,grup,k);
    soyle(k);
    if(yeni===once){
      hata++;salla(hayvanlar.get(k));
      durumYaz('tekrar',tr('Bu sesi yeniden dinle','Listen to this call again'));
      if(!await bekle(900,token))return;
      await ses.soyle('tekrar');
      if(token===seri&&aktif())void dinlet(true);
      return;
    }
    y=yeni;yaz();hata=0;
    if(y.fener===once.fener){
      durumYaz('ara',tr('Sonra kim seslendi?','Who called next?'));
      fenerCiz();doga.etki('su');
      if(renkYolu())hayvanlar.get(rota[y.fener][y.sira])!.classList.add('pp-ipucu');
      if(await bekle(790,token))siradaki();
      return;
    }
    const hedef=fenerler[once.fener];
    durumYaz('uc',y.fener===1?tr('İki fener kaldı!','Two lanterns left!'):y.fener===2?tr('Son bir fener!','One lantern left!'):tr('Evin yolu aydınlandı!','The way home is lit!'));
    ritimUcur(k,hedef);
    if(!await bekle(sakin?280:525,token))return;
    fenerCiz();doga.etki('isik');
    const kutla=y.fener===3?ses.soyle('parladi'):undefined;
    if(!await bekle(240,token))return;
    ucus.uc(...konum(y.fener),890);doga.etki('kanat');
    if(!await bekle(sakin?160:920,token))return;
    if(kutla)await kutla;
    if(!aktif()||token!==seri)return;
    if(y.fener<3)void dinlet();
    else zilBekle();
  }
  function zilBekle(){
    kapi.classList.add('pp-sicak');
    durumYaz('zil',tr('Mino’nun zilini çal!','Ring Mino’s bell!'));
    void ses.soyle('zil');
  }
  async function zileBas(){
    if(!aktif()||y.oda)return;
    if(y.fener!==3){ipucu();return;}
    if(evre!=='zil')return;
    sesiAc();sus();
    const token=seri;
    durumYaz('kavus',tr('Pırpır evini buldu!','Firefly is home!'));
    minoBak(true);
    if(!await bekle(sakin?10:293,token))return;
    doga.etki('zil');dalga(kaptan);ucus.kavus(17.6,36);
    if(!await bekle(815,token))return;
    doga.etki('yuva');sonra(675,()=>{void ses.soyle('son');});
    oyuncular.forEach((k,i)=>sonra(i*240,()=>soyle(k,false)));
    if(!await bekle(1570,token))return;
    perde.classList.add('pp-kes');
    if(!await bekle(sakin?0:330,token))return;
    y={...y,oda:true};yaz();yerles();odada();
    sonra(285,()=>{void ses.soyle('lamba');});
    if(await bekle(100,token))perde.classList.remove('pp-kes');
  }

  function odada(){
    if(y.uyudu)durumYaz('gece',tr('İyi geceler, Pırpır!','Good night, Firefly!'));
    else if(y.lamba===null){
      durumYaz('lamba',tr('Bir gece lambası seç','Choose a night light'));
      sonra(2600,()=>isaret(fenerler[1]));
    }else{
      durumYaz('ortu',tr('Yorganı üstüne çek','Tuck Firefly in'));
      sonra(1600,()=>isaret(ortu));
    }
  }
  function lambaSec(i:number){
    if(!aktif()||y.uyudu||!y.oda)return;
    sesiAc();sus();birak();
    y={...y,lamba:i};yaz();
    yerles();odada();
    doga.cagir(dugum(i));doga.etki('isik');
    if(!sakin)yavru.animate([{translate:'0 0'},{translate:'0 -16%'},{translate:'0 0'}],{duration:520});
  }
  type Surukle={id:number;x:number;y:number;dx:number;dy:number;hareket:boolean};
  let surukle:Surukle|undefined;
  function birak(){
    const eski=surukle;surukle=undefined;
    if(eski&&ortu.hasPointerCapture(eski.id))ortu.releasePointerCapture(eski.id);
    ortu.style.translate='';ortu.classList.remove('pp-tasiyor');hedef.classList.remove('pp-yakin');
  }
  function yatakta(x:number,y:number) {
    const r=hedef.getBoundingClientRect();
    return x>r.left&&x<r.right&&y>r.top&&y<r.bottom;
  }
  // WebKit, yorgan pointerup ile yatağa geçince aynı dokunuştan bir de
  // altta beliren Domino düğmesine tıklama gönderir. Yalnız yorganın
  // dokunuşunu burada bitir. Fare ile klavyenin click yolu açık kalır.
  ortu.addEventListener('touchend',e=>{
    if(e.cancelable)e.preventDefault();
  },{passive:false});
  ortu.onpointerdown=e=>{
    if(!aktif()||!e.isPrimary||e.button!==0||ortu.disabled||surukle)return;
    const r=ortu.getBoundingClientRect();
    ortu.setPointerCapture(e.pointerId);
    surukle={id:e.pointerId,x:e.clientX,y:e.clientY,dx:r.left+r.width/2-e.clientX,dy:r.top+r.height/2-e.clientY,hareket:false};
  };
  ortu.onpointermove=e=>{
    const s=surukle;
    if(!s||e.pointerId!==s.id)return;
    const x=e.clientX-s.x,dy=e.clientY-s.y;
    if(!s.hareket&&Math.hypot(x,dy)<8)return;
    s.hareket=true;ortu.classList.add('pp-tasiyor');
    ortu.style.translate=x+'px '+dy+'px';
    hedef.classList.toggle('pp-yakin',yatakta(e.clientX+s.dx,e.clientY+s.dy));
  };
  ortu.onpointerup=e=>{
    const s=surukle;
    if(!s||e.pointerId!==s.id)return;
    const icinde=yatakta(e.clientX+s.dx,e.clientY+s.dy)||yatakta(e.clientX,e.clientY);
    const rect=ortu.getBoundingClientRect();
    birak();
    // Parmağın bırakıldığı anda bitir. İptal edilmiş bir hareketten sonra
    // tarayıcı click göndermeyebilir. Klavye ve erişilebilirlik click üzerinden çalışır.
    if(!s.hareket&&Math.hypot(e.clientX-s.x,e.clientY-s.y)<8){ort();return;}
    if(icinde)ort(rect);
    else if(!sakin)ortu.animate([{translate:(e.clientX-s.x)+'px '+(e.clientY-s.y)+'px'},{translate:'0 0'}],{duration:235});
  };
  ortu.onpointercancel=ortu.onlostpointercapture=e=>{if(e.pointerId===surukle?.id)birak();};
  // Bazı dokunmatik tarayıcılarda sürüklemeden hemen sonraki dokunuşta
  // pointerup gelirken click kaybolabiliyor. Yalnız odadaki aynı düğmede
  // başlayıp biten kısa bir dokunuşu, yerel click hiç gelmediyse tamamla.
  const dinleyici=new AbortController();
  const olay={capture:true,signal:dinleyici.signal};
  let basilan:{id:number;dugme:HTMLButtonElement;x:number;y:number}|undefined;
  let onay:number|undefined;
  function unut(){
    window.clearTimeout(onay);onay=undefined;basilan=undefined;
  }
  kok.addEventListener('pointerdown',e=>{
    unut();
    if(!aktif()||!y.oda||!e.isPrimary||e.pointerType!=='touch'||!(e.target instanceof Element))return;
    const dugme=e.target.closest('button');
    if(dugme&&dugme!==ortu&&!dugme.disabled&&(sahne.contains(dugme)||dugme.matches('.nav')))
      basilan={id:e.pointerId,dugme,x:e.clientX,y:e.clientY};
  },olay);
  kok.addEventListener('pointercancel',unut,olay);
  kok.addEventListener('click',unut,olay);
  kok.addEventListener('pointermove',e=>{
    if(basilan&&Math.hypot(e.clientX-basilan.x,e.clientY-basilan.y)>12)unut();
  },olay);
  kok.addEventListener('pointerup',e=>{
    const b=basilan;
    if(!b||b.id!==e.pointerId)return;
    const ayni=()=>b.dugme.contains(document.elementFromPoint(e.clientX,e.clientY));
    if(Math.hypot(e.clientX-b.x,e.clientY-b.y)>12||!ayni()){unut();return;}
    onay=window.setTimeout(()=>{
      unut();
      if(aktif()&&b.dugme.isConnected&&!b.dugme.disabled&&ayni())b.dugme.click();
    },130);
  },olay);
  function ort(bas?:DOMRect){
    if(!aktif()||!y.oda||y.lamba===null||y.uyudu)return;
    sesiAc();sus();
    const r=bas??ortu.getBoundingClientRect();
    y={...y,uyudu:true};yaz();yerles();odada();
    sonra(sakin?100:550,()=>{void ses.soyle('gece');});
    if(!sakin){
      const z=ortu.getBoundingClientRect();
      ortu.animate([
        {translate:(r.left-z.left)+'px '+(r.top-z.top)+'px'},
        {translate:'0 -6px',offset:.82},{translate:'0 0'}],{duration:bas?300:690,easing:'ease-out'});
    }
  }
  function ipucu(){
    if(hazirlaniyor||!aktif()||evre==='kavus'||evre==='uc')return;
    sesiAc();sus();birak();yerles();
    if(y.oda){
      odada();
      if(y.uyudu){void ses.soyle('gece');return;}
      if(y.lamba===null)void ses.soyle('lamba');
      if(y.lamba===null)fenerler.forEach((f,i)=>sonra(i*240,()=>{
        f.classList.add('pp-ses');sonra(300,()=>f.classList.remove('pp-ses'));
      }));
      else if(!sakin){
        const r=ortu.getBoundingClientRect(),a=hedef.getBoundingClientRect();
        const img=cizim(yorgan,'pp-ipucu-yorgan');ic.append(img);
        const h=sahne.getBoundingClientRect();
        img.animate([
          {left:r.left-h.left+'px',top:r.top-h.top+'px',opacity:.52},
          {left:a.left-h.left+'px',top:a.top+a.height*.4-h.top+'px',opacity:0}
        ],{duration:1150,easing:'ease-in-out'}).onfinish=()=>img.remove();
      }
      return;
    }
    if(y.fener===3)zilBekle();
    else{hata++;void dinlet(true);}
  }
  function tekrarOyna(){
    if(!aktif())return;
    sesiAc();sus();birak();
    y=ilkYol((y.tur+1)%6);yaz();yeniKopru();
  }
  async function acilis(ilk:boolean){
    const token=seri;
    yerles();
    const hazir=doga.hazirla();
    if(y.oda){odada();if(y.lamba===null)void ses.soyle('lamba');return;}
    if(y.fener===3){zilBekle();return;}
    if(ilk){
      fenerCiz(true);
      durumYaz('ruzgar',tr('Pırpır eve dönmek istiyor','Firefly wants to go home'));
      const soru=bekle(420,token).then(devam=>devam?ses.soyle('giris'):undefined);
      if(!sakin)ucus.uc(81.9,26,1500);
      if(!await bekle(1670,token))return;
      doga.etki('ruzgar');
      if(!sakin)ucus.uc(85,31,885);
      if(!sakin)for(let i=0;i<6;i++){
        const e=kutu('pp-ruzgar');
        dis.append(e);
        e.style.top=(16+i*4)+'%';
        e.animate([{left:'16%',opacity:0},{left:'42%',opacity:.83,offset:.35},{left:'92%',opacity:0}],
          {duration:920,delay:i*47,fill:'backwards'}).onfinish=()=>e.remove();
      }
      durumYaz('ruzgar',tr('Rüzgâr fenerleri söndürdü!','The wind blew the lights out!'));
      for(let i=2;i>=0;i--){
        const f=fenerler[i];f.classList.remove('pp-yanik');f.lastElementChild!.replaceChildren();
        if(!sakin)f.animate([{rotate:'0deg'},{rotate:'-21deg'},{rotate:'9deg'},{rotate:'0deg'}],{duration:720});
        if(!await bekle(sakin?80:225,token))return;
      }
      await soru;if(!await bekle(sakin?1000:915,token))return;
      durumYaz('ruzgar',tr('Üç feneri yak, yolunu aydınlat!','Light three lanterns to guide him!'));
      yolIzi.hidden=false;
      const cagrim=ses.soyle('yol');
      if(!sakin)kivilcim.animate([
        {left:'85%',top:'29%',opacity:0},{left:'72%',top:'28%',opacity:1,offset:.18},
        {left:'54.3%',top:'30%',offset:.445},{left:'36.6%',top:'28%',offset:.69},
        {left:'14%',top:'34%',opacity:1,offset:.94},{left:'13%',top:'35%',opacity:0}
      ],{duration:1720,easing:'ease-in-out'});
      for(const f of fenerler){
        f.classList.add('pp-yol-sira');
        if(!await bekle(440,token))return;
      }
      await cagrim;
      if(!await bekle(490,token))return;
      for(const f of fenerler)f.classList.remove('pp-yol-sira');
    }
    await Promise.race([hazir,bekle(1100,token)]);
    if(!aktif()||token!==seri)return;
    fenerCiz();void dinlet();
  }
  poz(kedi,0);
  sesiAc();
  // Soğuk açılışta boş yapraklar ve fenerler tek başlarına görünmesin.
  // Uygulamadan çıkma veya ses kanalını durdurma, yükleme bekçisine bağlı değil.
  let hazirlaniyor=true;
  sahne.inert=true;
  perde.style.cssText='transition:none;opacity:1';
  yerles();
  const resimler=[cizim(kiyi),cizim(yildiz),...sahne.querySelectorAll('img')];
  const kareler=Promise.allSettled(resimler.map(resim=>resim.decode()));
  void Promise.race([kareler,bekle(1250)]).then(()=>{
    if(kapali)return;
    hazirlaniyor=false;
    sahne.inert=false;
    perde.style.cssText='';
    if(!donuk)void acilis(!y.oda&&!y.sira&&!y.fener);
  });
  return {
    ipucu,
    duraklat(bekle:boolean){
      if(kapali||donuk===bekle)return;
      unut();donuk=bekle;sahne.classList.toggle('gk-dur',bekle);
      sus();birak();if(!bekle)void acilis(false);
    },
    kapat(){
      kapali=true;unut();dinleyici.abort();birak();sus();ucus.kapat();ses.kapat();doga.kapat();sahne.remove();
    }
  };
}

