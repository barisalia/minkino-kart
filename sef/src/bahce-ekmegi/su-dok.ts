import {cevir} from '../../../src/dil';
import {h} from '../../../src/ui/dom';
import {dugme} from '../gorsel';
import {nesne} from './cizim';
import {olcu} from './tarif';
import {tasi} from './hareket';
import type {Tezgah} from './hamur';
import kesit from './olcu.json';

const olcek=(adet:number)=>kesit.olculer.find(k=>k.adet===adet)!;

/** Çizilen sürahinin ağzını sabit tut. Cam dönerken yüzey ters açıda döner. */
export function suDok(o:Tezgah,kase:HTMLElement){
  const {sahne,m,yas}=o,adet=olcu[yas].su;
  const gol=nesne('su-gol','be-gol');
  const doluluk=()=>m.su===0?0:.61*Math.sqrt(m.su/adet);
  gol.style.scale=String(doluluk());
  kase.append(gol);

  const hedef=h('div.be-dok-hedef');
  const su=h('span.be-ic-su');
  const ic=h('span.be-tam.be-ic-cam',{},su);
  const cam=h('span.be-tam.be-cam',{},nesne('surahi','be-tam'),ic);
  cam.style.setProperty('--agiz-x',kesit.x*100+'%');
  cam.style.setProperty('--agiz-y',kesit.y*100+'%');
  const b=dugme(cevir('Kâseye su dök','Pour water into the bowl'),'be-surahi',cam);
  sahne.append(hedef);
  o.say(m.su,adet);

  const seviye=(ac:number,y:number)=>'rotate('+ac+'deg) translateY('+y+'%)';
  const miktar=()=>olcek(Math.round(6*(adet-m.su)/adet));
  su.style.transform=seviye(0,miktar().seviye[0]);

  function eg(k:ReturnType<typeof olcek>,kaldir=false){
    const zaman=kaldir?350:385;
    const kareler=k.seviye.map((y,i)=>{
      const a=k.aci*i/(k.seviye.length-1);
      return {cam:{rotate:-a+'deg'},su:{transform:seviye(a,y)}};
    });
    if(kaldir)kareler.reverse();
    return Promise.all([
      o.hareket(cam,kareler.map(k=>k.cam),zaman,'ease-in-out'),
      o.hareket(su,kareler.map(k=>k.su),zaman,'ease-in-out')
    ]);
  }
  async function damlat(yon:number){
    await o.bekle(175);
    const im=nesne('su-damla','be-damla');
    sahne.append(im);
    await o.hareket(im,[
      {scale:'.1'},{scale:'1',transform:'translate('+yon*105+'%,-145%)'},
      {scale:'.54',transform:'translate('+yon*160+'%,10%)',opacity:0}
    ],475,'ease-out');
    im.remove();
  }
  async function birOlcu(){
    const ilk=miktar(),basla=doluluk();
    await eg(ilk);
    const akis=nesne('olcek-akan','be-akan');
    b.before(akis);
    m.su++;
    const son=miktar();
    o.ses('dok');
    await Promise.all([
      damlat(-1),damlat(1),
      o.hareket(cam,[{rotate:-ilk.aci+'deg'},{rotate:-son.aci+'deg'}],820,'ease-in'),
      o.hareket(su,[{transform:seviye(ilk.aci,0)},{transform:seviye(son.aci,0)}],820,'ease-in'),
      o.hareket(akis,[
        {clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0 0)',offset:.19},
        {clipPath:'inset(0 0 0 0)',offset:.85},{clipPath:'inset(100% 0 0 0)'}
      ],892,'linear'),
      o.hareket(gol,[{scale:String(basla)},{scale:String(basla),offset:.14},{scale:String(doluluk())}],892,'linear')
    ]);
    akis.remove();
    o.say(m.su,adet);o.ses('sira',m.su/adet);
    if(!son.adet)su.hidden=true;
    await eg(son,true);
    await o.hareket(b,[{transform:getComputedStyle(b).transform},{transform:'none'}],345);
    su.style.transform=seviye(0,son.seviye[0]);
    gol.style.scale=String(doluluk());
    for(const el of [b,cam,su,gol])el.getAnimations().forEach(a=>a.cancel());
    if(m.su>=adet)o.git('karistir');
    else {o.kaydet();o.ipucu(b,kase);}
  }
  tasi(o,b,hedef,birOlcu,kase);
  o.ipucu(b,kase);
}
