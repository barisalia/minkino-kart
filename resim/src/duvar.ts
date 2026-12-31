import { Canli, canliYukle } from './canli';
import { ingilizce } from '../../src/dil';
import { KARELER } from './canli-kareleri';
import { Kelebek, kelebekYukle } from './kelebek';
import { bekle, ekran, oda, oynat, resim, ustBosluk } from './sahne';
import { efekt } from './ses';
import { ek, gorsel, kagitlar, rgb, Yuzey, yukle, type Renkler } from './bahce-kagit';
import { sayfa, type Bahce } from './bahce-kayit';
import { kayitOku } from './bahce-serbest';

export function mandal(el:HTMLElement){
  for(const yan of ['sol','sag'])el.append(gorsel(resim['mandal-'+yan],'rs-mandal '+yan));
}
export async function sayfaKur(ad:string,r:Renkler,ekSinif=''){
  const b=document.createElement('button');
  b.className='rs-askida '+ekSinif;
  const ic=document.createElement('div');ic.className='rs-sayfa';
  ic.append(gorsel(ek.yaprak,'rs-beyaz'));
  const yuz=new Yuzey(await yukle(ad));
  yuz.ekle(ic);yuz.goster(r);
  b.append(ic);mandal(b);
  return b;
}
export const canliRenk=(i:number,r:Renkler)=>{
  switch(i){
    case 0:return [rgb(r.ust),rgb(r.alt),rgb('koyu_turuncu')];
    case 1:return [rgb(r.ust),rgb(r.alt),rgb(r.alt)];
    case 2:return [rgb(r.sirt),rgb(r.bacak),rgb('limon')];
    default:return [rgb(r.kabuk??'turuncu'),rgb(r.iz??'nane'),rgb(r.bas??'sari')];
  }
};
export async function dostKur(i:number,r:Renkler){
  const renkler=canliRenk(i,r);
  if(i===0){await kelebekYukle();return new Kelebek(renkler,12)}
  const ad=(['bulut','kurbaga','salyangoz'] as const)[i-1];
  await canliYukle(ad);
  return new Canli(ad,renkler,12);
}
export async function canlan(c:Canli|Kelebek){
  const {x,y,w}=c;
  if(c instanceof Kelebek) {
    await c.uc([{x:x+64,y:y-56},{x:x-36,y:y-80},{x,y}],w,1200);
  } else if(c.ad==='kurbaga'){
    await c.oynatKlip([22,59,12]);
  } else if(c.ad==='salyangoz'){
    c.dongu(KARELER.salyangoz!.yuru);
    await oynat(1400,p=>c.koy(x-60*p,y,w));c.dongu();
  } else { c.kipir();await oynat(1100,p=>c.koy(x,y-40*Math.sin(Math.PI*p),w)) }
}
export async function duvar(k:Bahce,kat:HTMLElement,sec:(i:number)=>void){
  oda.className='rs-duvar';
  const canlilar:(Canli|Kelebek)[]=[];
  let url='',kapali=false;
  const ip=gorsel(resim.ip,'rs-ip');
  const kino=gorsel(ek['kino-firca'],'rs-kahraman');
  const kagit=await Promise.all(kagitlar.map((ad,i)=>sayfaKur(ad,k.pano[i])));
  const hepsi=k.tamam.every(Boolean);
  const yerler:(()=>void)[]=[];
  for(const [i,b] of kagit.entries()){
    b.dataset.sayfa=String(i+1);
    b.ariaLabel=(ingilizce()?['Flower','Sky','Pond','Meadow']:['Çiçek','Gök','Gölet','Çayır'])[i];
    b.disabled=!k.tamam[i]&&i!==sayfa(k.d.no);
    if(!k.tamam[i]&&!b.disabled)b.classList.add('sirada');
    if(hepsi){b.classList.add('rs-tekrar');b.style.animationDelay=(i*1.6)+'s'}
    if(i===3&&k.tamam[i]){
      const c=await kayitOku(k.serbest).catch(()=>undefined);
      if(c){
        url=URL.createObjectURL(c);
        const on=new Yuzey(await yukle('cayir'));
        const r={...k.pano[i]};delete r.cimen;delete r.gok;
        b.firstElementChild!.append(gorsel(url,'rs-iz'),on.kat[0]);on.goster(r);
      }
    }
    let dost:Canli|Kelebek|undefined, oynuyor=false;
    const ox=[.5,.53,.64,.5][i], oy=[.185,.17,.56,.93][i];
    if(k.tamam[i]||Object.keys(k.dost[i]).length){
      dost=await dostKur(i,k.dost[i]);
      canlilar.push(dost);
    }
    yerler.push(()=>{
      const {sol,olcek}=ekran(), pay=ustBosluk();
      const w=1920+2*sol,h=1080+2*pay;
      // Tek bir sınırı paylaşan yaprakları ekran pikseline oturt.
      const kenar=(n:number)=>Math.round((.215+.19*n)*w*olcek)/olcek-sol;
      const x=kenar(i),gen=kenar(i+1)-x;
      // Son sütun bir piksel geniş olsa bile dördünün alt sınırı aynı.
      const boy=Math.round(Math.min(.48*h,1.42*.19*w)*olcek)/olcek;
      const ust=Math.round((.47*h-boy/2)*olcek)/olcek-pay;
      b.style.transform=`translate(${x}px,${ust}px) scale(${gen/760},${boy/870})`;
      dost?.koy(x+ox*gen,ust+oy*boy,gen*[.35,.45,.44,.4][i]);
      if(i===0){
        Object.assign(ip.style,{left:(-sol-40)+'px',width:(w+80)+'px',top:(ust-36)+'px'});
        Object.assign(kino.style,{left:(.009*w-sol)+'px',width:(.24*w)+'px',height:(.69*h)+'px',top:(.269*h-pay)+'px'});
      }
    });
    b.onclick=async e=>{
      if(kapali||oynuyor)return;
      const kutu=b.getBoundingClientRect();
      const px=(e.clientX-kutu.x)/kutu.width,py=(e.clientY-kutu.y)/kutu.height;
      if(dost&&(!hepsi&&k.tamam[i]||Math.hypot(px-ox,py-oy)<.21&&e.detail>0)){
        oynuyor=true;efekt('canlan');await canlan(dost);oynuyor=false;return;
      }
      if(!hepsi&&k.tamam[i])return;
      kapali=true;efekt('kagit');b.classList.add('rs-ucus');
      b.style.transform='translate(860px,78px) scale(1,.78)';
      await bekle(440);
      canlilar.forEach(c=>c.sil());
      if(url)URL.revokeObjectURL(url);
      sec(i);
    };
  }
  kat.replaceChildren(ip,...kagit,kino);
  const yerlestir=()=>{if(!kapali)yerler.forEach(f=>f())};
  yerlestir();
  await Promise.all(Array.from(kat.querySelectorAll('img'),im=>im.decode().catch(()=>{})));
  return yerlestir;
}
