import {cevir, ingilizce} from '../../../src/dil';
import {h} from '../../../src/ui/dom';
import {dugme} from '../gorsel';
import {ekmek, nesne, rozet, tabak, yol} from './cizim';
import {paylas} from './paylas';
import {basSalla, bekleyen, cigne, parlat, pozVer, tasi} from './hareket';
import type {Tezgah} from './hamur';
import {begenilir} from './tarif';
import {misafirCumlesi} from '../misafir';
import replik from '../replikler.json';

function tepsi(o:Tezgah,pisti:boolean) {
  const ad=pisti?'lokma':'hamur-yumak';
  return h('span.be-tepsi',{'data-iki':o.m.paylas?'evet':'hayir'},nesne('tepsi','be-tam'),ekmek(o.m,pisti),
    nesne(ad,'be-yavru'),o.m.paylas?nesne(ad,'be-yavru be-ikinci'):null);
}
/** Pişen tepsi ve kapak bir sonraki adıma aynen geçer; baştan kurulunca bir kare boş fırın görünüyordu. */
let pisen:{tepsi:HTMLElement;kapak:HTMLImageElement;m:Tezgah['m']}|undefined;
export function firin(o:Tezgah) {
  const {sahne,m}=o;
  const raf=h('span.be-firin-yeri');
  const hazir=m.adim==='cikar'&&pisen?.m===m?pisen:undefined;
  pisen=undefined;
  const kapak=hazir?.kapak??nesne('kapak','be-kapak');
  kapak.style.zIndex='';
  sahne.append(kapak,raf);
  if(m.adim==='firin'){
    const b=dugme(cevir('Tepsiyi fırına sür','Slide the tray into the oven'),'be-firina',tepsi(o,false));
    tasi(o,b,raf,async()=>{
      o.ses('tepsi');
      // Küçülen düğme değil içindeki tepsi: düğme küçülürse taşındığı yer de kayar.
      await o.hareket(b.firstElementChild as HTMLElement,[{scale:'1'},{scale:String(raf.clientWidth/b.clientWidth)}],300,'ease-in-out');
      o.git('pisir');
    });
    o.ipucu(b,raf);
    return;
  }
  const pisti=m.adim==='cikar';
  const tepsim=hazir?.tepsi??tepsi(o,pisti);raf.append(tepsim);
  if(!pisti){
    kapak.style.zIndex='2';
    o.kilitle(async()=>{
      await o.hareket(kapak,[{transform:'perspective(175cqh) rotateX(-104deg)'},{transform:'perspective(175cqh) rotateX(0deg)'}],575,'ease-in-out');
      o.ses('tepsi');
      const ana=tepsim.querySelector<HTMLElement>('.be-ekmek')!;
      const kabuk=nesne('ekmek-'+m.sekil,'be-taban');
      ana.firstElementChild!.after(kabuk);
      const pisme=[{opacity:0},{opacity:.06,offset:.18},{opacity:1}];
      const puf=[{scale:'1'},{scale:'1.07',offset:.82},{scale:'1.035'}];
      const alti=ana.firstElementChild as HTMLElement;
      // Alttaki hamur, kabuk tamamen örtmeden saydamlaşırsa tepsi ortadan görünür.
      const aktar=[{opacity:1},{opacity:1,offset:.94},{opacity:0}];
      const kucukler=Array.from(tepsim.querySelectorAll<HTMLElement>('.be-yavru')).flatMap(el=>{
        const lokma=nesne('lokma',el.className);tepsim.append(lokma);
        return [o.hareket(el,aktar,1880),o.hareket(lokma,pisme,1880,'linear')];
      });
      const saat=async()=>{for(let i=1;i<=3;i++){await o.bekle(620);o.ses('sira',i/4);o.say(i,3);}};
      await Promise.all([o.hareket(kabuk,pisme,1880,'linear'),...kucukler,o.hareket(ana,puf,1880),
        o.hareket(alti,aktar,1880),saat()]);
      o.ses('ding');o.baslik(cevir('Ekmeğin pişti!','Your bread is ready!'));
      await o.hareket(kapak,[{transform:'perspective(175cqh) rotateX(0)'},{transform:'perspective(175cqh) rotateX(-104deg)'}],575,'ease-in-out');
      pisen={tepsi:tepsim,kapak,m};
      o.git('cikar');
    });
    return;
  }
  const buhar=nesne('sicak','be-buhar');raf.append(buhar);
  const el=dugme(cevir('Fırın eldiveniyle tepsiyi al','Use the oven mitt to take out the tray'),'be-eldiven',nesne('eldiven','be-tam'));
  const kulp=h('span.be-kulp');raf.append(kulp);
  tasi(o,el,kulp,async()=>{
    o.ses('tepsi');
    el.remove();const eldiven=nesne('eldiven','be-tut');raf.append(eldiven);
    await Promise.all([o.hareket(buhar,[{opacity:1},{opacity:0}],550),
      o.hareket(raf,[{top:'45%',scale:'1'},{top:'55%',scale:'1.17',offset:.38},{top:'71%',scale:'1.4'}],790,'ease-in-out')]);
    await o.bekle(440);o.git('sun');
  },raf);
  o.ipucu(el,kulp);
}

const pozlar=['mino-0','mino-1','mino-2','mino-3','mino-4','mino-5',
  ...[3,4].map(n=>'tepsi/tadim/mino-tepki-'+n),'agiz/mino-tesekkur-kapali'];
const sureler=[330,160,140,210,640,300,760,420];
let sunulan:{m:Tezgah['m'];mino:HTMLImageElement;yer:HTMLElement}|undefined;
export function servis(o:Tezgah, tesekkur:()=>void, bitti:()=>void) {
  const {m,sahne}=o;
  if(m.paylas){paylas(o,tesekkur,bitti);return;}
  const kalan=m.adim==='son'&&sunulan?.m===m?sunulan:undefined;sunulan=undefined;
  const mino=kalan?.mino??nesne('mino-5','be-mino');
  mino.alt='Mino';
  const yer=kalan?.yer??h('div.be-servis-yeri');
  const sunum=tabak(m);
  sahne.append(mino,yer);
  if(m.adim==='son'){
    pozVer(mino,yol(pozlar[8]),1.7);if(!kalan)yer.append(sunum);parlat(o,{x:47,y:24});return;
  }
  const dur=bekleyen(o,mino,'mino'),begendi=begenilir(o.yas,m);
  const kareler=pozlar.map(ad=>nesne(ad));
  const hazir=Promise.all(kareler.map(k=>k.decode().catch(()=>undefined)));
  const lokma=nesne('lokma','be-tadimlik');
  sunum.append(lokma);
  const b=dugme(cevir('Tabağı Mino’ya sun','Give Mino the plate'),'be-sun',sunum);
  tasi(o,b,yer,async()=>{
    dur();
    o.ses('tepsi');
    await hazir;if(!o.gecerli())return;
    yer.append(sunum);b.remove();
    o.baslik(cevir('Afiyet olsun Mino!','Enjoy, Mino!'));
    const mavi=mino.getBoundingClientRect(),r=lokma.getBoundingClientRect();
    await o.hareket(lokma,[{transform:'none'},{transform:'translate('+(mavi.left+mavi.width*.853-r.left-r.width/2)+'px,'+(mavi.top+mavi.height*.73-r.top-r.height/2)+'px) scale(.735)'}],470,'ease-in-out');
    window.setTimeout(()=>lokma.remove(),70);
    for(let i=0;i<sureler.length;i++){
      if(i===6&&!begendi){pozVer(mino,kareler[5].src);basSalla(mino);await o.bekle(sureler[i]);continue;}
      pozVer(mino,kareler[i].src,i===6?1.7:1);
      if(i===3)o.ses('lokma');
      if(i===4)cigne(mino,sureler[i]);
      if(i===6){parlat(o,{x:45,y:28});o.ses('sira',.9);}
      await o.bekle(sureler[i]);
    }
    sunulan={m,mino,yer};
    bitti();tesekkur();
  },mino);
  o.ipucu(b,yer);
}
export function minoTesekkur(sahne:HTMLElement){
  if(ingilizce())return;
  const lokum=sahne.dataset.sonAlan==='lokum';
  const yuz=sahne.querySelector<HTMLImageElement>(lokum?'.be-lokum':'.be-mino');
  if(!yuz)return;
  yuz.dataset.misafir=lokum?'lokum':'mino';yuz.dataset.poz='tesekkur';
  void misafirCumlesi(lokum?'corba':'salata',replik.afiyet,'tesekkur');
}
/** Sofranın sonunda tek ok: sıradaki ekmek bir tek Mino'ya, bir Mino ile Lokum'a. */
export function sonDugmeler(o:Tezgah,yine:(beraber:boolean)=>void){
  const tekrar=rozet(cevir('Yeni ekmek yap','Bake again'),'ileri',()=>yine(!o.m.paylas),'be-yine');
  o.sahne.append(tekrar);
  // El, ok belirdikten sonra gelir; boş yeri göstermez.
  void o.bekle(1900).then(()=>o.ipucu(tekrar),()=>{});
}
