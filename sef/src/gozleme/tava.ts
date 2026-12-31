import {cevir} from '../../../src/dil';
import {h} from '../../../src/ui/dom';
import {dugme} from '../gorsel';
import {merkez} from '../hareket';
import {nesne} from '../bahce-ekmegi/cizim';
import {parlat,tasi} from '../bahce-ekmegi/hareket';
import {ciz,yufka,type Tezgah} from './cizim';

/** Düz kenar çizgisiyle iki yarım daire birleşir. Pişince aynı çentikler kalır. */
export function tava(o:Tezgah){
  const {m,sahne,yas}=o;
  const a=m.adim,pisti=a==='iki'||a==='al';
  const ocak=h('div.gz-ocak',{},ciz('ocak','gz-goz'),ciz('tava','gz-tava'));
  const hedef=h('div.gz-hedef');
  const yemek=()=>yufka(m,yas,pisti);
  const buhar=()=>nesne('sicak','gz-buhar');
  sahne.append(ocak,hedef);
  if(a==='tava'){
    const b=dugme(cevir('Gözlemeyi tavaya al','Slide the flatbread into the pan'),'gz-yemek gz-ham',yemek());
    const halka=h('span.gz-yemek.gz-isaret',{},yemek());hedef.append(halka);
    tasi(o,b,hedef,async()=>{
      halka.remove();o.ses('tepsi');
      await o.bekle(155);o.git('bir');
    },ocak);
    o.ipucu(b,hedef);return;
  }
  const ekmek=h('span.gz-yemek',{},yemek());
  hedef.append(ekmek);
  if(a==='bir'||a==='iki'){
    o.kilitle(async()=>{
      o.say(0,3);
      const isik=h('span.gz-isik');ocak.append(isik);
      for(let i=0;i<3;i++){
        if(!i||!matchMedia('(prefers-reduced-motion: reduce)').matches)o.ses('tava',i/3);
        const iz=buhar();iz.style.left=[35,22,43][i]+'%';
        sahne.append(iz);
        const bas=1+i*.018,son=bas+.018;
        await Promise.all([
          o.hareket(iz,[{opacity:0,transform:'translateY(0)'},{opacity:.96,offset:.34},{opacity:0,transform:'translateY(-78%)'}],612,'ease-out'),
          o.hareket(ekmek,[{scale:'1 '+bas},{scale:'1 '+(son+.021)},{scale:'1 '+son}],612,'ease-in-out')
        ]);
        iz.remove();o.say(i+1,3);o.ses('sira',(i+1)/4);
      }
      parlat(o,{x:45,y:45});o.ses('ding');
      await o.hareket(ekmek,[{scale:'1 1.054'},{scale:'1'}],200);
      o.git(pisti?'al':'cevir');
    });
    return;
  }
  const spatula=dugme(pisti?cevir('Gözlemeyi tabağa taşı','Lift it onto the plate'):cevir('Spatulayla çevir','Flip with the spatula'),'gz-spatula',ciz('spatula','be-tam'));
  const destek=h('span.gz-destek');
  const tabak=nesne('manti/tabak','gz-bos-tabak');
  if(pisti)sahne.append(tabak);
  sahne.append(destek);
  tasi(o,spatula,destek,async()=>{
    o.ses('ac');
    spatula.classList.add('gz-altta');
    if(!pisti){
      // Spatula önce kaldırır. İki yüz aynı eksene bağlı, tam yanda ince
      // pişmiş kenar görünür. Bir kare bile boş tavanın üstüne kesme yapma.
      const arka=h('span.gz-yemek.gz-pisti',{},yufka(m,yas,true));
      const profil=ciz('yan','gz-profil');
      const donus=h('div.gz-donus',{},ekmek,arka,profil);
      const yay=h('div.gz-ucan',{},donus);
      hedef.append(yay);
      await Promise.all([profil,...arka.querySelectorAll('img')].map(img=>img.decode().catch(()=>{})));
      if(!o.gecerli())return;
      await Promise.all([
        o.hareket(yay,[{transform:'none'},{transform:'translateY(-11%)'}],140,'ease-in'),
        o.hareket(spatula,[{translate:'-50% -50%'},{translate:'-50% -61%'}],140,'ease-in')
      ]);
      await Promise.all([
        o.hareket(yay,[
          {transform:'translateY(-11%)',easing:'ease-out'},
          {transform:'translateY(-53%)',offset:.48,easing:'ease-in'},
          {transform:'translateY(0)'}
        ],800,'linear'),
        o.hareket(donus,[{transform:'rotateY(0deg)'},{transform:'rotateY(180deg)'}],800,'linear'),
        o.hareket(profil,[{opacity:0},{opacity:0,offset:.40},{opacity:1,offset:.48},{opacity:1,offset:.52},{opacity:0,offset:.60},{opacity:0}],800,'linear'),
        o.hareket(spatula,[{translate:'-50% -61%'},{translate:'-50% -74%',offset:.15},{translate:'-50% -50%'}],430,'ease-in-out')
      ]);
      o.ses('tepsi');
      await Promise.all([
        o.hareket(yay,[{transform:'none'},{transform:'translateY(-4%)'},{transform:'none'}],215,'ease-out'),
        o.hareket(spatula,[{translate:'-50% -50%',opacity:1},{translate:'6% -81%',opacity:1,offset:.69},{translate:'34% -95%',opacity:0}],355)
      ]);
      o.git('iki');
      return;
    }
    const x=merkez(tabak).x-merkez(ekmek).x,y=merkez(tabak).y+tabak.height*.19-merkez(ekmek).y;
    const carp=tabak.width*.78/ekmek.clientWidth;
    // Taşıma boyunca spatula ile lokmanın temas noktası ortak bir yörüngede.
    const grup=h('div.gz-transfer');
    sahne.append(grup);grup.append(spatula,hedef);
    grup.style.transformOrigin=hedef.offsetLeft+'px '+hedef.offsetTop+'px';
    await o.hareket(grup,[{transform:'none'},{transform:'translate('+(x*.41)+'px,'+(y*.84)+'px) scale('+(.5+carp*.5)+')',offset:.46},
      {transform:'translate('+x+'px,'+y+'px) scale('+carp+')'}],780,'ease-in-out');
    o.ses('tepsi');await o.hareket(spatula,[{translate:'-50% -50%'},{translate:'45% -95%'}],330);
    await o.bekle(210);o.git('susle');
  },hedef);
  o.ipucu(spatula,hedef);
}
