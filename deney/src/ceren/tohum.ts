// Aynı güneş altında yalnız suyu değiştir. Her gün toprağın ıslanışını,
// filizin ucunu ve yaprakları olduğu yerde izle. Ödülden sonra kuru saksı da sulanabilir.
import { TOHUM_GUNU, filizHali, tohumPlani, type YasKumesi } from '../deney-mantik';
import { icinde, orta, type Kutu, type Nokta, acilisSozu, TH_GUNES } from './kurallar';
import { cizim,kareYap,parca,yer } from './cizimler';
import { AZ_HAREKET, bekle, bitis, bosta, isaretle, kaydir, konum, poz, salla, surukle, zipla, type Sahne } from './sahne';
import { efekt, onYukle, soyle } from './ses';
import { dokerekDoldur } from './dok';
import { cevir } from '../../../src/dil/tercih';
import { hatiraCicegi } from '../cicek';
import './tohum.css';

const K=(x:number,y:number,w:number,h:number):Kutu=>({x,y,w,h});
export const TH_SAKSI=(i:number,iki:boolean):Kutu=>K(iki?624+i*260:716,727,232,162);
export const TH_TOHUM=K(228,776,135,101),TH_KAP=K(1204,649,270,239);
export const SULAMA_MS=1200,TASMA_MS=2600;
const toprakY=758;
const ugurPoz=(i:number)=>i?'th-ugur-'+i:'th-ugur-bocegi';

export async function tohum(s:Sahne,kume:YasKumesi,gelis:number,masaya:()=>void){
  const {kok}=s;
  // Deneyde iki saksı da aynı tohuma ait. Boyanmış çiçek varsa ikisinde de
  // aynı deseni açtır. Saksı, su seviyesi ve toprak bu deneyin kendisinde kalır.
  const cicek=hatiraCicegi().catch(()=>null);
  const plan=tohumPlani(kume,gelis),iki=plan.saksi===2;
  const ortaX=(i:number)=>orta(TH_SAKSI(i,iki)).x;
  kok.dataset.deney='tohum';
  onYukle(['th-giris','th-ek','th-ek-iki','th-sula','th-sula-biri','cm-th-dok','cm-th-gun','th-gun-1','th-gun-2','th-gun-3']);
  for(let i=0;i<8;i++){const url=cizim(ugurPoz(i));if(url)new Image().src=url;}
  const gunes=yer(parca('th-gunes','cm-th-gunes','Güneş: bir gün geçsin',true),TH_GUNES) as HTMLButtonElement;
  const ay=yer(parca('th-ay','cm-th-ay'),TH_GUNES);
  const pati=parca('th-ipucu','cm-th-pati');
  const damla=parca('th-damla','cm-th-damla');
  const kap=yer(parca('th-sulama-kabi','cm-th-kap','Sulama kabı',true),TH_KAP) as HTMLButtonElement;
  pati.hidden=ay.hidden=damla.hidden=true;
  kap.disabled=gunes.disabled=true;
  const saksilar=Array.from({length:plan.saksi},(_,i)=>{
    const etiket=iki?(i===0?cevir('Soldaki saksı','Left pot'):cevir('Sağdaki saksı','Right pot')):cevir('Saksı','Plant pot');
    const e=yer(parca('th-saksi','cm-th-saksi',etiket,true),TH_SAKSI(i,iki)) as HTMLButtonElement;
    e.disabled=true;e.dataset.saksi=String(i);
    const b=parca('th-filiz-1','cm-th-bitki');
    b.hidden=true;b.dataset.saksi=String(i);
    kok.append(e,b);
    return {e,b};
  });
  const tohumlar=saksilar.map((_,i)=>{
    const e=yer(parca('th-tohum','cm-th-tohum','Tohum',true),{...TH_TOHUM,x:TH_TOHUM.x+i*173}) as HTMLButtonElement;
    kok.append(e);return e;
  });
  kok.append(gunes,kap,pati,ay,damla);
  function susPati(){
    pati.hidden=true;
    pati.getAnimations().forEach(a=>a.cancel());
  }
  function yol(a:Nokta,b:Nokta){
    susPati();
    if(AZ_HAREKET||!s.canli())return;
    konum(pati,{x:a.x+23,y:a.y+21},{w:98,h:98});
    pati.hidden=false;
    const acik={opacity:1,translate:(b.x-a.x)/.98+'% '+(b.y-a.y)/.98+'%'};
    const ak=pati.animate([{opacity:0},{opacity:1,translate:'0 0',offset:.18},{...acik,offset:.76},{...acik,opacity:0}],
      {duration:1680,iterations:2,easing:'ease-in-out'});
    ak.onfinish=()=>pati.hidden=true;
  }
  function islak(i:number,oran:number){
    saksilar[i].e.style.setProperty('--islak',String(oran));
  }
  function hedef(i:number){
    konum(damla,{x:ortaX(i)+62,y:695},{w:46,h:65});
    damla.hidden=false;
  }
  kok.dataset.adim='giris';
  await soyle(acilisSozu('tohum',gelis));
  if(!s.canli())return;
  kok.dataset.adim='ek';
  void soyle(iki?'th-ek-iki':'th-ek');
  const ekili=new Set<number>();
  const goster=()=>{
    const t=tohumlar.findIndex(a=>!a.disabled),i=saksilar.findIndex((_,j)=>!ekili.has(j));
    if(i>=0&&t>=0)yol({x:orta(TH_TOHUM).x+t*173,y:816},{x:ortaX(i),y:toprakY});
  };
  goster();
  const temizle=bosta(kok,goster);
  for(const t of tohumlar)t.onpointerdown=susPati;
  await new Promise<void>(coz=>{
    const kapat=surukle(kok,{ogeler:tohumlar,dokununca:()=>{const i=saksilar.findIndex((_,j)=>!ekili.has(j));return i<0?null:{x:ortaX(i),y:toprakY};},birak:(t,p)=>{
      const i=saksilar.findIndex((_,j)=>!ekili.has(j)&&icinde(p,K(ortaX(j)-128,648,256,256)));
      if(i<0){efekt('boing');return false;}
      ekili.add(i);
      (t as HTMLButtonElement).disabled=true;
      konum(t,{x:ortaX(i),y:toprakY},{w:61,h:45});
      t.animate([{opacity:1},{opacity:0,scale:'.58'}],{duration:AZ_HAREKET?1:410,delay:330,fill:'forwards'});
      efekt('sip');
      if(ekili.size===saksilar.length){kapat();coz();}else goster();
      return true;
    }});
  });
  temizle();susPati();
  if(!s.canli())return;
  // Önce koşulu göster. İki eş saksı arasından hiçbir ipucu olmadan seçim istenmez.
  hedef(plan.sulanan);
  await soyle(iki?'th-sula-biri':'th-sula');
  if(!s.canli())return;
  if(plan.tahmin){
    kok.dataset.adim='tahmin';
    saksilar.forEach(({e})=>{e.disabled=false;e.classList.add('cm-secilir');});
    const secim=await new Promise<number>(coz=>saksilar.forEach(({e},i)=>e.onclick=()=>coz(i)));
    saksilar.forEach(({e})=>{e.onclick=null;e.disabled=true;e.classList.remove('cm-secilir');});
    kok.dataset.tahmin=String(secim);
    zipla(saksilar[secim].e);efekt('tik');
    await soyle('bakalim');
    if(!s.canli())return;
  }
  let tasti=false;
  async function sula(i:number,ek=false){
    if(!s.canli())return;
    if(!ek)kok.dataset.adim='sula';
    kok.dataset.saksi=String(i);
    const x=ortaX(i);
    const a={x:x+128,y:548};
    hedef(i);
    kap.disabled=false;
    let akiyor=false;
    const goster=()=>{if(!akiyor)yol({x:1342,y:807},a);};
    goster();
    const dur=bosta(kok,()=>{if(!akiyor){goster();void soyle('cm-th-dok');}});
    const damlalar=Array.from({length:4},(_,j)=>{
      const d=yer(parca('th-damla','cm-th-su'),K(x+49+j*6,651,11,17));
      d.hidden=true;kok.append(d);d.style.animationDelay=(-j*.083)+'s';return d;
    });
    function akis(ac:boolean){
      akiyor=ac;damla.hidden=ac;
      kap.classList.toggle('cm-th-dokuyor',ac);
      damlalar.forEach(d=>d.hidden=!ac);
      if(ac){konum(kap,a);efekt('musluk',.48);}
    }
    let doldu=false;
    const miktar=(ms:number)=>{
      const oran=Math.min(1,ms/SULAMA_MS);
      islak(i,oran);
      if(!doldu&&oran===1){
        doldu=true;efekt('ting');
        poz(s.kino,'kino-gozluk','sevinc',1200);
        saksilar[i].e.classList.add('cm-th-yeter');
      }
      if(ms>=TASMA_MS&&!tasti){
        tasti=true;efekt('tasma');poz(s.kino,'kino-gozluk','saskin',1600);salla(s.kino);
        const su=yer(parca('th-birikinti','cm-th-birikinti'),K(x-151,820,302,112));
        kok.append(su);
        su.animate([{opacity:0,scale:'.3 1'},{opacity:1,scale:'1'},{opacity:1,offset:.76},{opacity:0}],
          {duration:AZ_HAREKET?1000:2850}).finished.then(()=>su.remove(),()=>su.remove());
        void soyle('cm-th-tasti');
      }
    };
    await dokerekDoldur(s,kap,{
      dokununca:()=>({p:{x:x+60,y:600},sure:SULAMA_MS+60}),
      tut:susPati,
      gez:p=>{
        const uygun=p.x>x-85&&p.x<x+224&&p.y>=388&&p.y<toprakY+56;
        if(akiyor!==uygun)akis(uygun);
        if(!uygun)konum(kap,p);
        return uygun;
      },
      akit:miktar,
      birak:(ms,iptal)=>{
        akis(false);yer(kap,TH_KAP);
        if(ms>=SULAMA_MS&&!iptal)return true;
        goster();return false;
      },
    });
    dur();susPati();
    damlalar.forEach(d=>d.remove());damla.hidden=true;
    saksilar[i].e.classList.remove('cm-th-yeter');
    kap.disabled=true;
  }
  async function buyu(i:number,gun:number){
    const hal=filizHali(gun,true);
    if(!hal)return;
    const b=saksilar[i].b;
    const goster=(ad:string,w:number,h:number,ek=0)=>{
      b.hidden=false;yer(b,K(ortaX(i)-w/2+ek,toprakY-h+1,w,h));
      kareYap(b,ad);
      if(!AZ_HAREKET)b.animate([{scale:'.62 .4'},{scale:'.94 1.07',offset:.62},{scale:'1 1'}],{duration:560,easing:'ease-out'});
    };
    if(gun===1)goster('th-filiz-1',52,88,18);
    if(gun===2)goster('th-filiz-2',167,149);
    if(gun===3){
      goster('th-tomurcuk',190,168);
      await bekle(620);
      if(!s.canli())return;
      const resim=await cicek;
      if(!s.canli())return;
      if(!resim)goster('th-filiz-3',169,279);
      else {
        const bitki=document.createElement('canvas');
        bitki.width=resim.width;bitki.height=Math.round(resim.height*.723);
        bitki.getContext('2d')!.drawImage(resim,0,0);
        const boy=257,en=boy*bitki.width/bitki.height;
        yer(b,K(ortaX(i)-en/2,toprakY-boy+1,en,boy));
        b.replaceChildren(bitki);
        if(!AZ_HAREKET)b.animate([{scale:'.62 .66'},{scale:'1.05 1.04',offset:.6},{scale:'1 1'}],{duration:600,easing:'ease-out'});
      }
    }
    b.dataset.hal=hal;
    efekt('pirilti');
  }
  async function gece(i:number){
    efekt('vuu',.38);
    kok.classList.add('cm-gece');
    gunes.hidden=true;ay.hidden=false;
    await bekle(AZ_HAREKET?400:1020);
    if(!s.canli())return;
    islak(i,0);
    kok.classList.remove('cm-gece');
    gunes.hidden=false;ay.hidden=true;
  }
  for(let gun=1;gun<=TOHUM_GUNU;gun++){
    await sula(plan.sulanan);
    if(!s.canli())return;
    kok.dataset.adim='gun';kok.dataset.gun=String(gun-1);
    void soyle('cm-th-gun');
    isaretle(gunes,true);gunes.disabled=false;
    yol({x:orta(TH_GUNES).x,y:orta(TH_GUNES).y},orta(TH_GUNES));
    await new Promise<void>(coz=>gunes.onclick=()=>{gunes.onclick=null;coz();});
    gunes.disabled=true;susPati();isaretle(gunes,false);
    await gece(plan.sulanan);
    if(!s.canli())return;
    await buyu(plan.sulanan,gun);
    if(!s.canli())return;
    kok.dataset.gun=String(gun);
    await soyle('th-gun-'+gun);
    if(!s.canli())return;
    if(gun<TOHUM_GUNU)await soyle('th-her-gun');
  }
  if(iki)await soyle('th-susuz');
  if(!s.canli())return;
  // Kanat hareketinin 2,3,4,5 sırası uçuşta tekrar eder. 6,7,0 konunca kullanılır.
  const ugur=parca(ugurPoz(0),'cm-th-ugur','Uğur böceği',true);
  const boyali=!!(await cicek);
  if(!s.canli())return;
  const cicekte=(i:number)=>({x:ortaX(i)+(boyali?60:38),y:toprakY-(boyali?211:237)});
  const boy={w:93,h:93};
  const ucus=async (a:Nokta,b:Nokta)=>{
    konum(ugur,a,boy);
    const sure=[420,86,67,80,83,76,91,147];
    const uc=[1,2,3,4,5,2,3,4,5,2,3,4,5,6];
    const kare=(n:number)=>{kareYap(ugur,ugurPoz(n));ugur.dataset.poz=String(n);};
    if(!AZ_HAREKET){
      const toplam=uc.reduce((t,n)=>t+sure[n],0);
      const yol=kaydir(ugur,a,b,toplam,118,'ease-in-out');
      for(const i of uc){
        if(!s.canli())return;
        kare(i);await bekle(sure[i]);
      }
      await yol;
      if(!s.canli())return;
      kare(7);await bekle(sure[7]);
    }else konum(ugur,b,boy);
    kare(0);
  };
  kok.append(ugur);
  const bekleyen={x:529,y:427}, c=cicekte(plan.sulanan);
  const dokun=new Promise<void>(coz=>ugur.onclick=()=>{ugur.onclick=null;coz();});
  await ucus(bekleyen,c);
  if(!s.canli())return;
  kok.dataset.adim='ugur';
  void soyle('cm-th-ugur');
  isaretle(ugur,true);
  await dokun;
  isaretle(ugur,false);efekt('uc');
  await ucus(c,{x:1091,y:312});
  if(!s.canli())return;
  ugur.remove();
  poz(s.kino,'kino-gozluk','sevinc',1600);efekt('ting');
  await soyle(iki?'th-sonuc-iki':'th-sonuc-tek');
  if(!s.canli())return;
  if(plan.neden)await soyle('th-neden');
  if(!s.canli())return;
  await bitis(s,'th-cikartma',masaya);
  if(!s.canli())return;
  if(iki){
    // Ödül alındı. İkinci tohumu merak eden çocuk, bu kez suyu ona verir.
    // Bunu yapmak çıkışa veya kayıt almaya koşul değil.
    const j=1-plan.sulanan;
    kok.dataset.deneme='kuru';
    for(let gun=1;gun<=3;gun++){
      await sula(j,true);
      if(!s.canli())return;
      await gece(j);
      if(!s.canli())return;
      await buyu(j,gun);
      if(!s.canli())return;
      kok.dataset.ikinciGun=String(gun);
    }
    kok.dataset.deneme='iki-cicek';
    poz(s.kino,'kino-gozluk','sevinc');
    efekt('ting');
  }
  // Konan böceğe dokununca bir sonraki çiçeğe uç.
  let i=plan.sulanan,mesgul=false;
  konum(ugur,cicekte(i),boy);
  kok.append(ugur);
  ugur.onclick=async()=>{
    if(mesgul||!s.canli())return;
    mesgul=true;efekt('uc');
    const once=cicekte(i);
    if(iki)i=i===0?1:0;
    await ucus(once,cicekte(i));
    mesgul=false;
  };
}
