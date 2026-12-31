import {cevir} from '../../../src/dil';
import {h} from '../../../src/ui/dom';
import {dugme,ikon} from '../gorsel';
import {merkez} from '../hareket';
import {buton,koy,nesne} from '../bahce-ekmegi/cizim';
import {bekleyen,hatirlat,parlat} from '../bahce-ekmegi/hareket';
import {butunUrun,garnitur,kim,meyve,resim,sofraSozleri,tabak,type Masa} from './cizim';
import {dagit} from './bol';
import {iki,type Yon} from './tarif';

const setler=['mino-selam','lokum-alkis'];
const sure=[[145,98,120,478,151,295],[133,102,87,301,111,307]];
export function pozlar(){
  return setler.map((ad,k)=>sure[k].map((_,i)=>resim(ad+'-'+i)));
}
export type Pozlar=ReturnType<typeof pozlar>;
function yerDegistir(o:Masa){
  const {m}=o;
  // İki tabak da dolu. Çocuk soldakini sağa götürürse ürünler yer değiştirir.
  for(const i of iki)m.yarim[i]=m.yarim[i]?0:1;
  m.tabak=m.tabak.map(k=>k?0:1);
}
export function sun(o:Masa,set:Pozlar,tekrar:()=>void,don:()=>void,afiyet:()=>void,krep?:()=>void){
  const {sahne,m}=o;
  const bitti=m.sunuldu.every(Boolean);
  o.yaz(bitti?cevir('Birer yarım, iki mutlu arkadaş!','A half each, two happy friends!'):cevir('İki tabağı da ikram et',sofraSozleri.ikram));
  if(!bitti)o.say(m.sunuldu.filter(Boolean).length,2);
  const misafir=iki.map(k=>{
    const g=nesne((k?'lokum':'mino')+'-bekle-0','ps-konuk');g.dataset.kim=String(k);
    g.alt=kim[k];sahne.append(g);return g;
  });
  // Bekleme çizimleri için ayrı, eş ölçekli kadraj. Tepkinin ilk pozuna girerken
  // gövde eksenleri ve alt çizgi çakışır. Diğer arkadaşın saati değişmez.
  const dinlen=misafir.map((img,k)=>{
    img.classList.add('ps-dinle');
    return bekleyen(o,img,k===0?'mino':'lokum');
  });
  const yerler=iki.map(k=>{
    const t=h('span.ps-yer',{'data-kim':k});
    if(m.sunuldu[k])t.append(tabak(o,k,true));
    else t.classList.add('ps-bos-tabak');
    sahne.append(t);return t;
  });
  async function tepki(k:Yon){
    const durgun=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const img=misafir[k];
    if(!durgun){dinlen[k]();img.classList.remove('ps-dinle');}
    for(let i=0;i<6;i++){
      if(!o.gecerli())return;
      if(i===3){
        o.ses(k===1?'kalip':'ding');
        if(!durgun)parlat(o,{x:k===0?37:62,y:31});
      }
      if(!durgun)img.src=set[k][i].src;
      await o.bekle(sure[k][i]);
    }
  }
  const garn=garnitur(o.yemek);
  if(bitti){
    const yine=cevir('Yeniden paylaş','Share again');
    const geri=cevir('Tabağıma dön','My plate');
    const islemler=h('div.ps-sofra-kumanda');
    const donResmi=h('span.ps-sofra-resim',{'aria-hidden':'true'},
      nesne('manti/tabak','ps-kumanda-zemin'),
      h('span.ps-kumanda-yemek',{},butunUrun(o.yemek,o.yas)),ikon('geri'));
    const sonMeyve=m.ciftler.at(-1)!;
    const yineResmi=h('span.ps-sofra-resim',{'aria-hidden':'true'},
      nesne('tepsi','ps-kumanda-zemin'),meyve(sonMeyve),meyve(sonMeyve),ikon('tekrar'));
    islemler.append(
      buton(geri,'ps-don',don,donResmi,h('span.ps-kumanda-adi',{},geri)),
      buton(yine,'ps-yine',tekrar,yineResmi,h('span.ps-kumanda-adi',{},yine))
    );
    sahne.append(islemler);
    if(garn)sahne.append(garn);
    if(krep){
      const ad=cevir('Meyveli krep yap','Make a fruit crepe');
      const urun=resim('krep/krep-katli','ps-krebin-resmi');
      const tepsi=h('span.ps-sofra-resim ps-aktar',{'aria-hidden':'true'},
        resim('piknik/sepet','ps-sepet-arka'),urun,
        h('span.ps-sepette-meyveler',{},...m.ciftler.map(meyve)));
      const b=buton(ad,'ps-krep',()=>{
        o.kilitle(async()=>{
          o.ses('sec');
          const a=merkez(urun);
          await Promise.all(Array.from(tepsi.querySelectorAll<HTMLImageElement>('.ps-meyve')).map((img,i)=>{
            const p=merkez(img);
            const dx=a.x-p.x,dy=a.y-p.y;
            return o.hareket(img,[{transform:'none'},
              {transform:'translate('+dx*.55+'px,'+(dy-12)+'px)'},
              {transform:'translate('+dx+'px,'+dy+'px) scale(.58)'}],325+70*i,'ease-in-out');
          }));
          o.ses('sira',1);krep();
        });
      },tepsi,h('span.ps-kumanda-adi',{},ad));
      islemler.classList.add('ps-krepli');islemler.append(b);
    }
    return;
  }
  if(garn){garn.classList.add('ps-ortada');sahne.append(garn);}
  const tabaklar:HTMLButtonElement[]=[];
  for(const i of iki){
    if(m.sunuldu[i])continue;
    const b=dugme(cevir(kim[i]+' için tabak','Plate for '+kim[i]),'ps-gotur',tabak(o,i,true));
    b.dataset.kim=String(i);
    koy(b,{x:i===0?39.5:60.5,y:79.4});
    tabaklar.push(b);sahne.append(b);
    dagit(o,b,{
      hedefler:yerler,varsayilan:()=>i,kabul:k=>!m.sunuldu[k],
      nokta:k=>merkez(yerler[k]),
      olcek:k=>yerler[k].getBoundingClientRect().width/b.getBoundingClientRect().width,
      birak:async k=>{
        o.sozuKes();
        if(k!==i){
          yerDegistir(o);
          // Diğer tabağın konumu sahne yenilenirken de sabit kalsın.
          const diger=tabaklar.find(t=>t!==b);
          if(diger)void o.hareket(diger,[{left:diger.style.left},{left:(k?39.5:60.5)+'%'}],340).catch(()=>{});
        }
        yerler[k].classList.remove('ps-bos-tabak');
        yerler[k].append(tabak(o,k,true));b.remove();
        m.sunuldu[k]=true;
        o.kaydet();
        o.ses('tepsi');o.say(m.sunuldu.filter(Boolean).length,2);
        o.yaz(cevir('Afiyet olsun, '+kim[k]+'!','Enjoy, '+kim[k]+'!'));
        await tepki(k);
        o.yenile();
        if(m.sunuldu.every(Boolean))afiyet();
      },
      ret:k=>{hatirlat(b);o.yaz(cevir('Şimdi '+kim[1-k]+' için','Now serve '+kim[1-k]));}
    });
    if(tabaklar.length===1)o.ipucu(b,yerler[i]);
  }
}
