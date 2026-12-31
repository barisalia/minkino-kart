import type { Sesler } from './ses';
import type { Yas } from './ritim';
import { ingilizce } from '../../src/dil/tercih';
import geri from '../../assets/ortak/dugme/geri.webp';
import tekrar from '../../assets/ortak/dugme/yeniden-dene.webp';
import dinle from '../../assets/ortak/dugme/yeniden-dinle.webp';
import ileri from '../../assets/ortak/dugme/ileri.webp';
import el from '../../assets/ortak/dugme/el.webp';
import uc from './yuva/uc-saman.webp';
import bes from './yuva/bes-saman.webp';
import ucGulus from './yuva/uc-gulus.webp';
import besGulus from './yuva/bes-gulus.webp';
import bekle from './yuva/kus0.webp';
import kalk from './yuva/kus1.webp';
import ucus from './yuva/kus2.webp';
import kon from './yuva/kus3.webp';
import './yuva.css';

export const civciv=kalk;
const pozlar=[bekle,kalk,ucus,kon];
// Tuşun arka ve ön kenarları farklı genişlikte. Merkezler civcivin iki ayağı arasındadır.
const turlar=[
  {fon:uc, notalar:[0,4,7], merkez:[202,382,565], ayak:[656,683,716], kenar:[40,299,457,750]},
  {fon:bes, notalar:[0,2,4,5,7], merkez:[138,272,399,528,663], ayak:[705,705,705,705,705], kenar:[30,201,334,462,600,780]}
];
type Hal='hazirlik'|'sec'|'yanlis'|'ucus'|'burun'|'bitti';

export function yuvaAc(oda:HTMLElement,yas:Yas,ses:Sesler,don:()=>void){
  const dil=(tr:string,en:string)=>ingilizce()?en:tr;
  const kat=document.createElement('section'),sahne=document.createElement('div');
  kat.className='kus-yuvasi';sahne.className='yuva-sahne';
  kat.setAttribute('aria-label',dil('Yuva Nerede?','Where’s the Nest?'));
  kat.append(sahne);oda.append(kat);
  function resim(src:string,ad:string){
    const e=new Image();e.src=src;e.alt='';e.draggable=false;e.className=ad;return e;
  }
  function dugme(ad:string,src:string,is:()=>void,sinif:string){
    const b=document.createElement('button');
    b.type='button';b.className=sinif;b.setAttribute('aria-label',ad);
    if(src)b.append(resim(src,''));
    b.onclick=()=>{if(!durdu&&kat.isConnected){ses.ac();is();}};
    return b;
  }
  const x=(n:number)=>n/1672*100+'%',y=(n:number)=>n/941*100+'%';
  function yer(e:HTMLElement,a:number,b:number){
    e.style.left=x(a);e.style.top=y(b);
  }
  const fon=document.createElement('div'),saka=document.createElement('div'),ipucu=resim(el,'yuva-el');
  fon.className=saka.className='yuva-dekor';
  kat.prepend(fon,saka);
  const bilgi=document.createElement('div');bilgi.className='yuva-bilgi';bilgi.setAttribute('role','status');
  const geriTus=dugme(dil('Geri','Back'),geri,kapat,'oda-aleti yuva-geri');
  const yeniden=dugme(dil('Baştan oyna','Play again'),tekrar,()=>baslat(0),'oda-aleti yuva-tekrar');
  const sonraki=dugme(dil('Beş tuşa geç','Try five keys'),ileri,()=>baslat(1),'oda-aleti yuva-ileri');
  const duy=dugme(dil('Tekrar dinle','Listen again'),dinle,()=>{
    if(hal==='yanlis'){
      sil();
      kuslar.forEach((k,i)=>{if(!dolu.includes(i))k.hidden=true;});
      durum('sec');
      bilgi.textContent=dil('Hangi tuşu duydun?','Which key did you hear?');
    }
    if(hal==='sec'&&kulak)sor();
    else if(hal==='sec'||hal==='burun'){cal(hedef);hatirlat();}
  },'oda-aleti yuva-dinle');
  const gaga=dugme(dil('Civcivi yuvaya gönder','Send the chick to the nest'),'',()=>sonAdim(),'yuva-hedef yuva-burun');
  kat.append(geriTus,duy,yeniden);geriTus.focus({preventScroll:true});
  sahne.append(bilgi,sonraki,gaga,ipucu);
  let tur=0,t=turlar[0],hal:Hal='hazirlik',hedef=-1,kulak=false,durdu=false,oturum=0;
  let kuslar:HTMLImageElement[]=[],tuslar:HTMLButtonElement[]=[];
  const dolu:number[]=[];
  let saat=0,bas=0,kalan=0,sonra:(()=>void)|undefined;
  function sil(){clearTimeout(saat);sonra=undefined;}
  function beklet(ms:number,is:()=>void){
    sil();kalan=ms;sonra=is;bas=performance.now();
    if(!durdu)saat=window.setTimeout(()=>{sonra=undefined;is();},ms);
  }
  function duraklat(){
    if(durdu)return;
    durdu=true;clearTimeout(saat);kalan=Math.max(0,kalan-(performance.now()-bas));
    for(const a of kat.getAnimations({subtree:true}))a.pause();
  }
  function devam(){
    durdu=false;
    for(const a of kat.getAnimations({subtree:true}))a.play();
    if(sonra)beklet(kalan,sonra);
    if(hal==='sec'&&kulak)sor();
  }
  function kapat(){
    if(!kat.isConnected)return;
    oturum++;sil();ses.dur();kat.remove();don();
  }
  function durum(h:Hal){
    hal=h;kat.dataset.hal=h;kat.dataset.sayi=String(dolu.length);
    ipucu.hidden=true;duy.hidden=h==='bitti';
    duy.disabled=h==='hazirlik'||h==='ucus';
    gaga.hidden=h!=='burun';saka.style.opacity=h==='burun'?'1':'0';
    sonraki.hidden=h!=='bitti'||tur!==0;
    yeniden.hidden=h!=='bitti'||tur===0;
    tuslar.forEach(b=>b.disabled=h!=='sec'&&h!=='burun');
  }
  function goster(a:number,b:number){
    yer(ipucu,a,b);ipucu.hidden=false;
  }
  function hatirlat(){
    if(hal==='burun')goster(1210,480);
    else if(hal==='sec'){
      if(kulak){
        const r=duy.getBoundingClientRect(),s=sahne.getBoundingClientRect();
        goster((r.left+r.width*.5-s.left)*1672/s.width,(r.top+r.height*.85-s.top)*941/s.height);
      }
      else goster(t.merkez[hedef],t.ayak[hedef]+43);
    }
  }
  function cal(i:number){
    ses.dur();ses.yuvaVur(t.notalar[i]);
  }
  function sor(){
    if(!kulak||durdu)return;
    ipucu.hidden=true;cal(hedef);
    duy.animate([{scale:1},{scale:1.16},{scale:1}],{duration:450});
    beklet(4300,hatirlat);
  }
  function soru(){
    const bos=t.notalar.map((_,i)=>i).filter(i=>!dolu.includes(i));
    if(!bos.length){
      durum('bitti');
      bilgi.textContent=tur?dil('Hepsi yuvada!','All home!'):dil('Beş civciv daha!','Five more chicks!');
      return;
    }
    hedef=bos[Math.floor(Math.random()*bos.length)];
    durum('sec');
    bilgi.textContent=kulak?dil('Hangi tuşu duydun?','Which key did you hear?'):dil('Civcivleri yuvaya uçur!','Help the chicks fly home!');
    if(kulak)sor();else beklet(yas==='2-3'?650:2200,hatirlat);
  }
  function yuvada(i:number){
    const k=kuslar[i],j=dolu.indexOf(i),ara=tur?78:119;
    k.hidden=false;k.src=bekle;k.className='yuva-kus yuva-ic';
    k.style.width=x(tur?76:110);
    yer(k,1231+(j-(kuslar.length-1)/2)*ara,tur?143:161);
  }
  function ucur(i:number,burundan=false){
    sil();durum('ucus');
    const k=kuslar[i],son=!burundan&&dolu.length===kuslar.length-1;
    const a=burundan?1203:t.merkez[i],b=burundan?465:t.ayak[i];
    const u=son?1203:1231+(dolu.length-(kuslar.length-1)/2)*(tur?78:119),v=son?465:tur?143:161;
    k.hidden=false;k.className='yuva-kus yuva-uc';
    const en=tur?108:142;
    // Hareket boyunca resmin biçimi değişmez. Yalnız ayak noktasını yay üzerinde taşı.
    const yol=Array.from({length:25},(_,j)=>{
      const p=j/24;
      return {left:x(a+(u-a)*p),top:y(b+(v-b)*p-(burundan?30:80+9*t.notalar[i])*4*p*(1-p))};
    });
    yer(k,u,v);
    k.animate(yol,{duration:395});
    // Dört çizim, 100 ms arayla kanat çırpışı. Yuvaya yaklaşırken uzaklaşır.
    function kare(j:number){
      if(j===4){
        k.hidden=true;
        if(son){
          durum('burun');bilgi.textContent=dil('Burnu gıdıklandı!','That tickles!');
          beklet(1200,hatirlat);
        }else{
          dolu.push(i);yuvada(i);beklet(400,soru);
        }
        return;
      }
      const olcek=son?en:en+((tur?76:110)-en)*j/3;
      k.src=pozlar[j];k.style.width=x(olcek*[1,1.34,1.435,1.18][j]);
      beklet(100,()=>kare(j+1));
    }
    kare(0);
  }
  function sonAdim(){if(hal==='burun'){cal(hedef);ucur(hedef,true);}}
  function sec(i:number){
    if(hal==='burun'){if(i===hedef)sonAdim();else hatirlat();return;}
    if(hal!=='sec')return;
    sil();ipucu.hidden=true;cal(i);
    if(dolu.includes(i)){
      kuslar[i].animate([{translate:'0 0'},{translate:'0 -9%'},{translate:'0 0'}],{duration:340});
      beklet(1800,hatirlat);return;
    }
    if(kulak&&i!==hedef){
      durum('yanlis');
      bilgi.textContent=dil('Bir daha dinle','Listen again');
      const k=kuslar[i];k.hidden=false;
      k.animate([{opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.75},{opacity:0}],{duration:830});
      beklet(850,()=>{k.hidden=true;durum('sec');bilgi.textContent=dil('Hangi tuşu duydun?','Which key did you hear?');sor();});
      return;
    }
    hedef=i;ucur(i);
  }
  async function baslat(n:number){
    const id=++oturum;
    sil();ses.dur();tur=n;t=turlar[tur];dolu.length=0;
    kat.dataset.tur=String(n+1);
    fon.style.borderImageSource='url("'+t.fon+'")';
    saka.style.borderImageSource='url("'+(tur?besGulus:ucGulus)+'")';
    for(const e of [...kuslar,...tuslar])e.remove();
    kuslar=[];tuslar=[];kulak=false;
    durum('hazirlik');bilgi.textContent='';
    const hazir=await Promise.race([ses.yuvaHazir(t.notalar),new Promise<boolean>(r=>setTimeout(()=>r(false),2500))]);
    if(id!==oturum)return;
    kulak=yas==='5+'&&hazir;
    const renk=dil('Kırmızı,Turuncu,Yeşil,Mavi,Mor','Red,Orange,Green,Blue,Purple').split(',');
    t.merkez.forEach((a,i)=>{
      const k=resim(bekle,'yuva-kus');yer(k,a,t.ayak[i]);k.style.width=x(tur?113:148);
      const b=dugme(renk[tur?i:[0,3,4][i]],'',()=>sec(i),'yuva-hedef yuva-tus');
      const ust=t.ayak[i]-(tur?165:213);
      yer(b,t.kenar[i],ust);b.style.width=x(t.kenar[i+1]-t.kenar[i]);b.style.height=y(869-ust);
      kuslar.push(k);tuslar.push(b);sahne.append(k,b);
    });
    durum('hazirlik');
    if(kulak)bilgi.textContent=dil('Dinle…','Listen…');
    beklet(kulak?1300:20,()=>{
      if(kulak)kuslar.forEach(k=>k.hidden=true);
      soru();
    });
  }
  void baslat(0);
  return {kapat,duraklat,devam};
}
