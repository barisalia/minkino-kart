import {buketAdedi,tamamla,type KresKaydi} from './kres-kaydi';
import {efekt,sesiAc} from '../../src/audio/ses';
import {simge} from './cizim';
import {okul,kart} from './okul-cizim';
import {sirayaParlat} from './parlat';
import './cicekci.css';

const adlar=['Lale','Papatya','Çiğdem','Ayçiçeği','Gelincik','Unutmabeni'];
const kurdele=okul('kurdele');
const vazo=(cicek:string)=>'<span class="cicek-vazosu">'+okul('vazo-arka','vazo-kat')+cicek+okul('vazo-on','vazo-kat')+'</span>';
/** Sayı kartı: rakam ve altında o kadar çiçek */
export const sayiEtiketi=(n:number)=>kart('<b class="buket-sayi">'+n+'</b><span class="buket-sayi-cicek">'+Array.from({length:n},()=>okul('cicek-bas')).join('')+'</span>');
/** Çiçekler kâğıdın arka yüzüyle ön yüzünün arasında durur; ölçüler demet kutusunun yüzdesidir. */
export function buketiGoster(cicekler:number[],res:(id:string)=>string,bagli=true){
  const n=cicekler.length;
  const duzen=[
    [],[[50,25]],[[34,28],[66,28]],[[24,31],[50,22],[76,31]],
    [[20,33],[40,22],[60,22],[80,33]],
    [[17,34],[34,24],[66,24],[83,34],[50,19]],
    [[15,35],[29,25],[71,25],[85,35],[43,18],[57,20]]
  ][n];
  const en=[0,42,42,38,34,32,29][n],boy=[0,48,48,46,43,41,39][n];
  return '<span class="buket-demet" style="--en:'+en+'%;--boy:'+boy+'%">'+okul('buket-kagit-arka','buket-kagit')+cicekler.map((c,i)=>{
    const [x,y]=duzen[i];
    return '<i style="--x:'+x+'%;--y:'+y+'%;--yat:'+((x-50)*.42).toFixed(0)+'deg">'+res('etkinlik/bahce-'+c)+'</i>';
  }).join('')+okul('buket-kagit-on','buket-kagit')+(bagli?'<span class="buket-bag">'+kurdele+'</span>':'')+'</span>';
}
/** Paylaşma sofrasının ortasında duran çiçekli vazo: çiçekçi köşesinin kapısı */
export const sofraVazosu=(res:(id:string)=>string)=>vazo([[0,-20,-16],[2,44,16],[1,12,0]].map(([c,x,yat])=>'<i style="left:'+x+'%;rotate:'+yat+'deg;top:'+(yat?8:0)+'%">'+res('etkinlik/bahce-'+c)+'</i>').join(''));
export const buketSiparisi=(tur:number)=>(tur%2?'zip':'mino')+'_buket_'+buketAdedi(tur);
export function buketSozu(k:KresKaydi){return {topla:'kres_cicekci',say:'kres_buket_kart',ver:'kres_buket_ver',hediye:k.buket.tur%2?'zip_buket_son':'mino_buket_son'}[k.buket.asama]}
export function cicekciAc(alan:HTMLElement,k:KresKaydi,res:(id:string)=>string,kaydet:()=>void,soyle:(id:string,sonra?:()=>void)=>void,don:()=>void){
  const b=k.buket,masa=document.createElement('section');masa.className='cicekci-masa';masa.setAttribute('aria-label','Sınıfın çiçekçisi');alan.append(masa);
  let vakit=0,deneme=0;
  function tus(ad:string,art:string,eylem:()=>void,yer:HTMLElement,cls:string){
    const el=document.createElement('button');el.type='button';el.className=cls;el.setAttribute('aria-label',ad);el.innerHTML=art;
    el.onclick=()=>{sesiAc();eylem()};yer.append(el);return el;
  }
  function tazele(){clearTimeout(vakit);deneme++;kaydet();ciz()}
  function cicekAl(n:number){
    if(b.asama!=='topla')return;
    if(b.cicekler.length===6){soyle('kres_buket_fazla');return}
    b.cicekler.push(n);efekt.dokunma();tazele();soyle('say_'+b.cicekler.length);
  }
  function kontrol(){
    const fark=b.cicekler.length-buketAdedi(b.tur);
    if(fark){soyle(fark>0?'kres_buket_fazla':'kres_buket_eksik');return}
    b.asama='say';tazele();soyle('kres_buket_kart');
  }
  function hediye(){
    b.asama='hediye';b.sonBuket=[...b.cicekler];b.teslim=Math.min(999,b.teslim+1);tamamla(k,'cicekci');efekt.yildiz(1);tazele();soyle(buketSozu(k));
  }
  function ciz(){
    masa.replaceChildren();masa.dataset.asama=b.asama;
    const adet=buketAdedi(b.tur),kim=b.tur%2?'Zıpzıp':'Mino',teslim=b.asama==='hediye';
    tus(kim+' ile konuş',res('etkinlik/'+(b.tur%2?'zipzip':'mino')+'-'+Number(teslim)),()=>{
      clearTimeout(vakit);deneme++;
      if(b.asama==='ver')hediye();else soyle(b.asama==='topla'?buketSiparisi(b.tur):buketSozu(k));
    },masa,'buket-arkadas');
    tus(kim+' siparişini tekrarlasın',sayiEtiketi(adet),()=>soyle(buketSiparisi(b.tur)),masa,'buket-siparis').hidden=b.asama!=='topla';
    const tepsi=document.createElement('div');tepsi.className='buket-tepsi';masa.append(tepsi);
    tepsi.innerHTML=buketiGoster(b.cicekler,res,b.asama!=='topla');
    if(b.asama==='topla'){
        // Çiçeğin başına dokunmak o çiçeği çıkarır. Kardeş saplar dokunmayı kesmez.
        tepsi.querySelectorAll<HTMLElement>('.buket-demet>i').forEach((el,i)=>{
          tus(['Laleyi','Papatyayı','Çiğdemi','Ayçiçeğini','Gelinciği','Unutmabeniyi'][b.cicekler[i]]+' buketten çıkar','',()=>{b.cicekler.splice(i,1);tazele();efekt.dokunma()},el,'buket-geri');
        });
    }
    const raf=document.createElement('div');raf.className='buket-raf';masa.append(raf);
    if(b.asama==='topla'){
      for(const n of [[0,1,2],[2,3,4],[0,3,5],[1,4,5]][b.tur]){
        const el=tus('Bukete '+adlar[n].toLocaleLowerCase('tr')+' ekle',vazo(res('etkinlik/bahce-'+n)),()=>cicekAl(n),raf,'buket-vazo');
        let bas:{id:number;x:number;y:number}|undefined,hayalet:HTMLElement|undefined,suruk=false;
        const sil=()=>{hayalet?.remove();hayalet=undefined;bas=undefined};
        el.onpointerdown=e=>{if(e.button!==0||bas)return;sesiAc();suruk=false;bas={id:e.pointerId,x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId)};
        el.onpointermove=e=>{
          if(!bas||bas.id!==e.pointerId)return;
          if(!suruk&&Math.hypot(e.clientX-bas.x,e.clientY-bas.y)>8){suruk=true;hayalet=document.createElement('span');hayalet.className='buket-tasinan';hayalet.innerHTML=res('etkinlik/bahce-'+n);masa.append(hayalet)}
          if(hayalet){hayalet.style.left=e.clientX+'px';hayalet.style.top=e.clientY+'px'}
        };
        el.onpointerup=e=>{
          if(!bas||bas.id!==e.pointerId)return;
          const r=tepsi.getBoundingClientRect();sil();
          if(suruk&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)cicekAl(n);
        };
        el.onpointercancel=el.onlostpointercapture=e=>{if(bas?.id===e.pointerId){suruk=true;sil()}};
        el.onclick=e=>{if(!e.detail||!suruk){sesiAc();cicekAl(n)}};
      }
      tus('Buketi kurdeleyle bağla',kurdele,kontrol,masa,'buket-islem').hidden=!b.cicekler.length;
    }else if(b.asama==='say'){
      const secimler=[[3,1,2],[3,4,2],[3,4,5],[6,4,5]][b.tur];
      secimler.forEach(n=>tus(n+' çiçek kartı',sayiEtiketi(n),()=>{
        if(n!==adet){
          clearTimeout(vakit);const d=++deneme;
          const cicekler=tepsi.querySelectorAll('.buket-demet>i');
          function goster(i:number){
            if(d!==deneme||!masa.isConnected||document.hidden)return;
            cicekler.forEach((c,j)=>c.classList.toggle('buket-sayilan',i===j));
            if(i<cicekler.length){soyle('say_'+(i+1));vakit=window.setTimeout(()=>goster(i+1),960)}
          }
          // Konuşma kapalıysa da görsel sayım ilerlesin.
          let basladi=false;
          const basla=()=>{if(d!==deneme||basladi)return;basladi=true;clearTimeout(vakit);goster(0)};
          vakit=window.setTimeout(basla,5200);soyle('kres_buket_yeniden',basla);return;
        }
        b.asama='ver';tazele();soyle('kres_buket_ver');
      },raf,'buket-etiket').dataset.adet=String(n));
    }else if(b.asama==='ver'){
      tepsi.insertAdjacentHTML('beforeend','<span class="buket-son-etiket">'+sayiEtiketi(adet)+'</span>');
      tus('Buketi '+(b.tur%2?'Zıpzıp’a':'Mino’ya')+' ver',simge('tamam'),hediye,raf,'buket-son');
    }else{
      tus('Sonraki arkadaşın buketini hazırla',simge('yenile'),()=>{
        b.tur=(b.tur+1)%4;b.cicekler=[];b.asama='topla';tazele();soyle(buketSiparisi(b.tur));
      },raf,'buket-son');
      tus('Sınıfa dön',simge('tamam'),don,raf,'buket-son buket-sinifa');
    }
  }
  ciz();const parlamaz=sirayaParlat(masa,'.buket-vazo,.buket-etiket,.buket-islem');
  return ()=>{parlamaz();clearTimeout(vakit);deneme++};
}
