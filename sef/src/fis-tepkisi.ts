import {TEST_MODU} from '../../src/ui/dom';
import {misafirYuzu} from './misafir';
import './fis-tepkisi.css';
import './tabela.css';

/* Yemek yapılırken fişteki müşteri de oyundadır: doğru malzeme konunca ya da yeni adıma geçilince
 * mutlu yüzüyle öne eğilip zıplar, sonra yine bekleyip bakar. Tezgâhların hepsinde aynı çalışır. */
const ASAMALAR=['evre','asama','adim','durak','krepAdim','sisAsama'];
export function fisTepkisiKur(kok:HTMLElement){
  if(TEST_MODU||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  let sahne:Element|undefined,asama='',isaret=0,kare=0,bitis=0,sevinen:HTMLImageElement|undefined;
  const sevin=(yuz:HTMLImageElement)=>{
    const kalan=bitis-performance.now();
    if(kalan<=0)bitis=performance.now()+1150;
    else if(yuz===sevinen)return;
    // Fiş adım ortasında yeniden çizilse de sevinç kaldığı yerden sürer.
    const gecen=kalan>0?1150-kalan:0,once=yuz.src,mutlu=misafirYuzu(yuz.dataset.misafir!,'tesekkur');
    sevinen=yuz;if(mutlu)yuz.src=mutlu;
    yuz.classList.add('fis-sevinen');
    const oyun=yuz.animate([
      {scale:'1',translate:'0 0',rotate:'0deg'},{scale:'1.62 1.5',translate:'0 4%',rotate:'0deg',offset:.16},
      {scale:'1.56 1.68',translate:'0 -3%',rotate:'-5deg',offset:.34},{scale:'1.64 1.52',translate:'0 4%',rotate:'0deg',offset:.5},
      {scale:'1.56 1.66',translate:'0 -3%',rotate:'5deg',offset:.66},{scale:'1.6',translate:'0 2%',rotate:'0deg',offset:.82},{scale:'1',translate:'0 0',rotate:'0deg'},
    ],{duration:1150,easing:'ease-in-out'});
    oyun.currentTime=gecen;
    void oyun.finished.then(()=>{yuz.classList.remove('fis-sevinen');if(yuz.src===mutlu||mutlu&&yuz.src.endsWith(mutlu))yuz.src=once;},()=>{});
  };
  function bak(){
    kare=0;
    const yuz=Array.from(kok.querySelectorAll<HTMLImageElement>(FISLER)).find(e=>e.getBoundingClientRect().width>0);
    if(!yuz){sahne=undefined;return;}
    // Müşteri zaten büyük hâliyle karşıdaysa küçük ikizi araya girmez.
    if(Array.from(kok.querySelectorAll('img.misafir')).some(e=>e!==yuz&&e.getBoundingClientRect().height>yuz.getBoundingClientRect().height*1.5)){sahne=undefined;return;}
    const fis=yuz.parentElement!;
    let yeniSahne:Element=fis,yeniAsama='';
    for(let e:HTMLElement|null=fis;e&&e!==kok;e=e.parentElement){
      const a=ASAMALAR.map(k=>e!.dataset[k]??'').join('');
      if(a){yeniAsama+=a+'|';yeniSahne=e;}
    }
    const yeniIsaret=fis.querySelectorAll('[data-tamam=true],[data-uyum=dogru],[data-var=true],i>.ikon').length;
    const ayni=sahne===yeniSahne;
    const sevindi=ayni&&(yeniIsaret>isaret||yeniAsama!==asama);
    sahne=yeniSahne;asama=yeniAsama;isaret=yeniIsaret;
    if(sevindi||(ayni&&performance.now()<bitis-60))sevin(yuz);
  }
  new MutationObserver(()=>{kare||=requestAnimationFrame(bak);}).observe(kok,{
    subtree:true,childList:true,attributes:true,
    attributeFilter:[...ASAMALAR.map(a=>'data-'+a.replace(/[A-Z]/g,b=>'-'+b.toLowerCase())),'data-tamam','data-uyum','data-var'],
  });
}
const FISLER=['kr','mv','sk','dr','om','mn','kp','tost','simit','manti','mp','pz','sm','sl','ta','gz','be'].map(a=>'.'+a+'-fis>img.misafir').join(',')+',.fis>img.misafir';
