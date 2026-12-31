import type {Sabah} from './model';
import type {Bolge,KosedekiIsler} from './kres-servis';
import {tamamla} from './kres-kaydi';
import {efekt} from '../../src/audio/efekt';
import {okul} from './okul-cizim';
import kopuk0 from '../../assets/deney/volkan/kabarcik-0.webp?url';
import kopuk1 from '../../assets/deney/volkan/kabarcik-1.webp?url';
import kopuk2 from '../../assets/deney/volkan/kabarcik-2.webp?url';

export const sabun=okul('sabun');
const kol=okul('kol'),havlu=okul('havlu'),damla=okul('damla');
const akinti='<span class="kres-akinti">'+okul('akinti-0')+okul('akinti-1')+'</span>';
const camur=okul('camur');
const kopukler=[kopuk0,kopuk1,kopuk2];
const kabarcik=(i:number)=>'<img alt="" draggable="false" src="'+kopukler[i%3]+'" style="--cx:'+([26,66,37,57,43,63,31,52][i])+'%;--cy:'+([26,35,19,18,36,26,38,29][i])+'%;--cr:'+(12+i%3*3)+'%">';
type Lavabo={s:Sabah;bolge:Bolge;res:(id:string)=>string;is:KosedekiIsler;yenile:()=>void;ileri:(id:string,ad:string,yap:()=>void)=>void};
export function lavaboAc({s,bolge,res,is,yenile,ileri}:Lavabo){
  const k=s.kres,adim=k.elYikama;
  function ilerle(n:number,soz:string){k.elYikama=n;is.soyle(soz);yenile()}
  const suAcik=adim===1||adim===4;
  if(suAcik)bolge('akan-su','Musluktan akan su',akinti,[52,52,8,23],undefined,'',[54,52,9,15]);
  bolge('musluk','Musluğun kolunu çevir',kol,[57.5,54,11,10],()=>{
    if(adim===6){k.ovma=0;k.elYikama=0;yenile();is.soyle('kres_lavabo');return}
    if(adim===0){efekt.sicrama();ilerle(1,'kres_islat')}
    else if(adim===1){is.soyle('kres_islat')}
    else if(adim===3&&k.ovma>=8){efekt.sicrama();ilerle(4,'kres_durula')}
    else{is.soyle(adim===2?'kres_sabun':adim===3?'kres_ovala':adim===4?'kres_durula':'kres_kuru')}
  },'',[58,54,15,7]);
  bolge('sabun','Sabun pompasına bas',sabun,[18,65,13,27],()=>{
    if(adim!==2){is.soyle(adim<2?'kres_once_islat':adim===3?'kres_ovala':'kres_kuru');return}
    efekt.vicik();ilerle(3,'kres_ovala')
  },'',[13,63,19,15]);
  bolge('havlu','Patilerini havluyla kurula',havlu,[82,45,18,32],()=>{
    if(adim!==5){is.soyle('kres_havlu_bekle');return}
    tamamla(k,'lavabo');efekt.yapis();ilerle(6,'kino_kres_temiz');
  },'',[85,44,22,22]);
  const kopuk=adim===3||adim===4;
  const patiler=bolge('patiler','Kino’nun patileri',res('kres/pati-'+Number(adim===3))+
    ((adim<3||adim===3&&k.ovma<3)?'<span class="kres-camur">'+camur+'</span>':'')+
    (kopuk?'<span class="kres-kopukler">'+Array.from({length:Math.min(8,2+k.ovma)},(_,i)=>kabarcik(i)).join('')+'</span>':'')+
    (adim===1||adim===5?'<span class="kres-islak">'+damla+damla+'</span>':''),
    [50,75,37,32],()=>{
      if(adim===1){efekt.sicrama();ilerle(2,'kres_sabun')}
      else if(adim===4){efekt.sicrama();ilerle(5,'kres_kuru')}
      else if(adim===3&&k.ovma>=8)is.soyle('kres_ac_durula');
      else if(adim!==3)is.soyle(adim===6?'kino_kres_temiz':adim===0?'kres_lavabo':adim===2?'kres_sabun':'kres_kuru');
    },'kres-patiler',[50,68,55,22]);
  // Sıradaki eşya hatlıdır; öbürleri kendi hâlinde durur.
  const sira=['musluk','','sabun',k.ovma>=8?'musluk':'','','havlu'][adim];
  if(sira)patiler.parentElement!.querySelector('[data-kres="'+sira+'"]')!.classList.add('kres-hatli');
  if(adim===6)ileri('done','Sınıfa dön',()=>is.gir('anasinifi'));
  if(suAcik){
    const akim=patiler.parentElement!.querySelector<HTMLElement>('[data-kres="akan-su"]')!;
    let tutus:{id:number;x:number;y:number}|undefined;
    patiler.onpointerdown=e=>{
      if(e.button!==0||tutus)return;
      e.preventDefault();e.stopPropagation();patiler.setPointerCapture(e.pointerId);
      tutus={id:e.pointerId,x:e.clientX,y:e.clientY};
    };
    patiler.onpointermove=e=>{
      if(tutus?.id!==e.pointerId)return;
      patiler.style.translate=(e.clientX-tutus.x)+'px '+(e.clientY-tutus.y)+'px';
    };
    patiler.onpointerup=e=>{
      if(tutus?.id!==e.pointerId)return;
      e.stopPropagation();
      const r=akim.getBoundingClientRect(),a=patiler.getBoundingClientRect();
      const dokundu=Math.hypot(e.clientX-tutus.x,e.clientY-tutus.y)<8;
      const u=a.left+a.width/2,v=a.top+a.height*.30;
      const suyaGeldi=u>=r.left-a.width*.25&&u<=r.right+a.width*.25&&v>=r.top-a.height*.13&&v<=r.bottom+a.height*.15;
      tutus=undefined;patiler.style.removeProperty('translate');
      if(dokundu||suyaGeldi){efekt.sicrama();ilerle(adim===1?2:5,adim===1?'kres_sabun':'kres_kuru')}
    };
    patiler.onpointercancel=patiler.onlostpointercapture=()=>{tutus=undefined;patiler.style.removeProperty('translate')};
  }
  if(adim!==3||k.ovma>=8)return;
  let elde:number|undefined,sonX=0,sonYon=0,sonVurus=0;
  const vurus=()=>{
    if(k.ovma>=8)return;
    k.ovma++;efekt.ovala();is.kaydet();
    const poz=patiler.querySelector('img')!,yeni=document.createElement('template');
    yeni.innerHTML=res('kres/pati-'+(k.ovma%2));poz.src=(yeni.content.firstChild as HTMLImageElement).src;
    const baloncuk=patiler.querySelector('.kres-kopukler')!;
    baloncuk.innerHTML=Array.from({length:Math.min(8,k.ovma+2)},(_,i)=>kabarcik(i)).join('');
    if(k.ovma>=3)patiler.querySelector('.kres-camur')?.remove();
    if(k.ovma===8){is.soyle('kres_ac_durula');yenile()}
  };
  patiler.onpointerdown=e=>{if(elde!==undefined||e.button!==0)return;e.stopPropagation();e.preventDefault();patiler.setPointerCapture(e.pointerId);elde=e.pointerId;sonX=e.clientX;sonYon=0;sonVurus=sonX};
  patiler.onpointermove=e=>{
    if(elde!==e.pointerId)return;
    const dx=e.clientX-sonX;if(Math.abs(dx)<2)return;
    const yon=Math.sign(dx);
    if(yon!==sonYon){sonVurus=sonX;sonYon=yon}
    if(Math.abs(e.clientX-sonVurus)>Math.max(12,patiler.clientWidth*.12)){vurus();sonVurus=e.clientX}
    sonX=e.clientX;
  };
  patiler.onpointerup=patiler.onpointercancel=e=>{if(elde===e.pointerId){e.stopPropagation();elde=undefined}};
  patiler.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();vurus()}};
}
