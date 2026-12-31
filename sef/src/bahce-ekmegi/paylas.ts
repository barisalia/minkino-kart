import {cevir} from '../../../src/dil';
import {h} from '../../../src/ui/dom';
import {dugme} from '../gorsel';
import {jest,merkez,type Nokta} from '../hareket';
import {alan,nesne,tabak,yol} from './cizim';
import {basSalla,bekleyen,cigne,hatirlat,parlat,pozVer} from './hareket';
import {begenilir} from './tarif';
import type {Tezgah} from './hamur';

type Kisi='mino'|'lokum';
const oburu=(ad:Kisi):Kisi=>ad==='mino'?'lokum':'mino';
const sureler={mino:[330,160,140,210,640,300],lokum:[310,160,150,220,660,310]};
const adlar={mino:'Mino',lokum:'Lokum'};
// 0–5 alıp ısırma, 6 sevinme, 7 gülümseme.
const poz=(ad:Kisi,i:number)=>i<6?ad+'-'+i:'tepsi/tadim/'+ad+'-tepki-'+(i-3);
const tesekkur=(ad:Kisi)=>'agiz/'+ad+'-tesekkur-kapali';

/** Teşekkür sahnesinde aynı iki arkadaş ve aynı tabak durur; baştan kurulursa bir an çift ya da boş görünürler. */
let sofradaki:{m:Tezgah['m'];arkadas:Record<Kisi,HTMLImageElement>;yer:HTMLElement}|undefined;

/** Çocuk iki eşit lokmayı dilediği sırayla paylaştırır. İlk ikram kalıcıdır. */
export function paylas(o:Tezgah,konus:()=>void,bitti:()=>void){
  const {m,sahne}=o;
  const son=m.adim==='son';
  // İstediği gibi olmayan ekmekte sevinme pozu yerine sakin duruş kalır.
  const begendi=begenilir(o.yas,m),sevinc=begendi?6:5;
  const kalan=son&&sofradaki?.m===m?sofradaki:undefined;
  sofradaki=undefined;
  const oyuncu=(ad:Kisi)=>{
    if(kalan)return kalan.arkadas[ad];
    const img=nesne(son?tesekkur(ad):m.ilkAlan===ad?poz(ad,sevinc):poz(ad,5),'be-'+ad);
    img.alt=adlar[ad];return img;
  };
  const arkadas={mino:oyuncu('mino'),lokum:oyuncu('lokum')};
  const yer=kalan?.yer??h('div.be-servis-yeri',{},tabak(m));
  sahne.dataset.paylas='evet';
  sahne.append(arkadas.mino,arkadas.lokum,yer);
  if(son){
    if(m.ilkAlan)sahne.dataset.sonAlan=oburu(m.ilkAlan);
    pozVer(arkadas.mino,yol(tesekkur('mino')),1.7);pozVer(arkadas.lokum,yol(tesekkur('lokum')),1.7);
    parlat(o,{x:45,y:24});parlat(o,{x:55,y:24});
    return;
  }
  const dur={
    mino:m.ilkAlan!=='mino'?bekleyen(o,arkadas.mino,'mino'):undefined,
    lokum:m.ilkAlan!=='lokum'?bekleyen(o,arkadas.lokum,'lokum'):undefined
  };
  const hazir=Promise.all((['mino','lokum'] as const).flatMap(ad=>
    [...Array.from({length:8},(_,i)=>poz(ad,i)),tesekkur(ad)].map(p=>nesne(p).decode().catch(()=>undefined))));
  const dugmeler=new Map<Kisi,HTMLButtonElement>();
  function yardim(){
    const gerekli=m.ilkAlan?oburu(m.ilkAlan):'mino';
    const b=dugmeler.get(gerekli);
    o.baslik(!m.ilkAlan?cevir('Birer lokma ver','Give each friend a roll'):gerekli==='mino'?cevir('Sıra Mino’da','Mino’s turn'):cevir('Sıra Lokum’da','Lokum’s turn'));
    if(b)o.ipucu(b,arkadas[gerekli]);
  }
  function lokma(taraf:Kisi){
    const b=dugme(cevir(adlar[taraf]+' için tadımlık','Roll for '+adlar[taraf]),'be-pay',nesne('lokma'));
    b.dataset.kime=taraf;
    dugmeler.set(taraf,b);sahne.append(b);
    function sifirla(){
      b.style.transform='';b.classList.remove('be-tutuldu');
      for(const e of Object.values(arkadas))e.classList.remove('be-sirada');
    }
    function kisi(p:Nokta):Kisi|undefined{
      if(alan(arkadas.mino,p,18))return 'mino';
      if(alan(arkadas.lokum,p,18))return 'lokum';
    }
    function ver(ad:Kisi,dx=0,dy=0){
      if(m.ilkAlan===ad){
        sifirla();hatirlat(b);yardim();return;
      }
      o.kilitle(async()=>{
        await hazir;if(!o.gecerli())return;
        dur[ad]?.();
        const hediye=arkadas[ad],r=hediye.getBoundingClientRect(),u=merkez(b);
        // Ekmek, ilk karede avuçta çizilen ekmeğin tam yerine ve boyuna iner.
        const x=r.left+r.width*(ad==='lokum'?.195:.853)-u.x+dx;
        const y=r.top+r.height*(ad==='lokum'?.759:.73)-u.y+dy;
        for(const e of Object.values(arkadas))e.classList.remove('be-sirada');
        await o.hareket(b,[{transform:'translate('+dx+'px,'+dy+'px)'},
          {transform:'translate('+x+'px,'+y+'px) scale('+(ad==='lokum'?.51:.44)+')'}],400,'ease-in-out');
        // Avuçtaki ekmek ekrana gelmeden uçan ekmek kalkarsa elde bir an ekmek görünmez.
        window.setTimeout(()=>b.remove(),70);dugmeler.delete(taraf);
        o.baslik(cevir('Afiyet olsun ','Enjoy, ')+adlar[ad]+'!');
        const sure=[...sureler[ad],760,420];
        for(let i=0;i<sure.length;i++){
          if(i===6&&!begendi){pozVer(hediye,yol(poz(ad,5)));basSalla(hediye);await o.bekle(sure[i]);continue;}
          pozVer(hediye,yol(poz(ad,i)),i===6?1.7:1);
          if(i===3)o.ses('lokma');
          if(i===4)cigne(hediye,sure[i]);
          if(i===6){parlat(o,{x:ad==='mino'?44:56,y:30});o.ses('sira',.82);}
          await o.bekle(sure[i]);
        }
        if(!m.ilkAlan){
          m.ilkAlan=ad;o.kaydet();
          pozVer(hediye,yol(poz(ad,sevinc)));
          if(ad!==taraf){
            const kalan=dugmeler.get(ad)!;
            const v=merkez(kalan),a=sahne.getBoundingClientRect();
            const fark=a.left+a.width*(taraf==='mino'?.286:.714)-v.x;
            await o.hareket(kalan,[{transform:'none'},{transform:'translate('+fark+'px,0)'}],520,'ease-in-out');
            kalan.remove();dugmeler.clear();lokma(taraf);
          }
          yardim();return;
        }
        sofradaki={m,arkadas,yer};
        bitti();konus();
      });
    }
    jest(b,{
      basla:()=>b.classList.add('be-tutuldu'),
      tasi:(p,u)=>{
        b.style.transform='translate('+(p.x-u.x)+'px,'+(p.y-u.y)+'px)';
        const hedef=kisi(p);
        for(const ad of ['mino','lokum'] as const)arkadas[ad].classList.toggle('be-sirada',ad===hedef&&m.ilkAlan!==ad);
      },
      birak:(p,u,tik)=>{
        const ad=kisi(p);
        if(tik)ver(taraf);
        else if(ad)ver(ad,p.x-u.x,p.y-u.y);
        else {sifirla();yardim();}
      },
      iptal:()=>{sifirla();yardim();},
      klavye:()=>ver(taraf)
    });
  }
  if(m.ilkAlan!=='mino')lokma('mino');
  if(m.ilkAlan!=='lokum')lokma('lokum');
  yardim();
}
