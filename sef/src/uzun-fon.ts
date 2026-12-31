import './uzun-fon.css';

/* Şef'in sahneleri 16:9 kutuda çizilir; düğmeler ve malzemeler fonun üstündeki yerlerine
 * bu kutuya göre oturur. iPad'de kutunun üstünde ve altında, uzun telefonda iki yanında yer kalır.
 * Bu katman o yerleri sahnenin kendi fonuyla sürdürür, kutunun içinde hiçbir şeyi oynatmaz:
 * 1. Fonun yanında `<ad>-uzun.webp` varsa (aynı en, 4:3; ortası fonla birebir) onu kullanır.
 * 2. Yoksa ve `<ad>-ust.webp` / `<ad>-alt.webp` varsa (aynı en, kenarı fonunkiyle birebir) üstte ve altta onları koyar.
 * 3. O da yoksa fonun kenar sırasını dışarı doğru uzatır: duvar duvar, tezgâh tezgâh olarak sürer. */

const uzunlar=import.meta.glob<string>('../../assets/sef/**/*-uzun.webp',{eager:true,query:'?url&no-inline',import:'default'});
/** Uzun hâli Astra'dan istenen fonların kısa hâlleri. Yeni bir uzun fon gelince buraya yalnız adı eklenir. */
const kisalar=import.meta.glob<string>([
  '../../assets/sef/sahneler/*.webp','!../../assets/sef/sahneler/*-{ust,alt}.webp',
  '../../assets/sef/salon/{salon,yan-salon,restoran-aksami}.webp',
  '../../assets/sef/ikon-atolyesi/servis/fon.webp','../../assets/sef/firin/firin.webp',
  '../../assets/sef/{arabali-servis/salon,smoothie/fon,bahce/bostan,piknik/bahce,yikama/lavabo}.webp',
  '../../assets/sef/{bahce-ekmegi/{bahce,masa,firin-govde},gozleme/sofra,sofra/avlu}.webp',
  '../../assets/sef/{durum,manti,sutlac,kurabiye,dondurma-tezgahi}/tezgah.webp',
  '../../assets/sef/{krep/{hazirlik,tezgah,meyve-tezgahi,servis-penceresi},makarna/{masa,ocak,tezgah},menemen/{ocak,tezgah}}.webp',
  '../../assets/sef/{kurabiye/susleme-masasi,tatli/{pastane-ic,tart-tezgahi},tepsi/{bistro,masa},tepsi/gelis/giris,tepsi/icecek/tezgah,tepsi/tavuk/ocak}.webp',
],{eager:true,query:'?url&no-inline',import:'default'});

/** Hazır fonlardan kesilen üst ve alt ekler (ekip/sef/fon-ekleri.py). */
const ekler=import.meta.glob<string>('../../assets/sef/{sahneler/kase,sutlac/tezgah,menemen/ocak,tepsi/tavuk/ocak,makarna/masa}-{ust,alt}.webp',{eager:true,query:'?url&no-inline',import:'default'});
/** Aynı mutfağın öbür tahtası: duvarı ve çekmeceleri kesme tahtasınınkiyle birdir. */
const ekiAyni:Record<string,string>={};

const yol=(adres:string)=>new URL(adres,location.href).pathname;
const uzunHali=new Map<string,string>();
for(const [dosya,adres] of Object.entries(kisalar)){
  const uzun=uzunlar[dosya.replace(/\.webp$/,'-uzun.webp')];
  if(uzun)uzunHali.set(yol(adres),uzun);
}

/** Sahneyi baştan başa kaplayan fonlar; belgede en sonda duran görünür olan en üsttedir. */
const FONLAR=[
  '.dekor','.pz-dekor','.mv-dekor','.sk-dekor','.mp-fon','.kr-fon','.be-fon','.om-fon','.dr-fon','.ps-fon','.tv-fon','.salon-duvar','.gelis-dekor',
  '.dekor-magazasi','.pastane-pul-defteri','.bostan','.kumpir-tezgahi','.manti-tezgahi','.tatli-tezgahi','.tatli-dukkan','.tatli-vitrin','.piknik-paket',
  '.mn-zemin','.yan-salon','.sebze-lavabosu','.simit-atolye','.sm-tezgah','.tepsi-sahnesi','.tost-tezgahi',
].join(',');

/** `cerceve`: fonun dışındaki ince çerçeve çizgisinin payı (en ve boya oranla); şerit o kadar içeri girip çizgiyi örter. */
type Kenar={aynaSol?:boolean;aynaSag?:boolean;cerceve:{ust:number;alt:number;sol:number;sag:number};ust:HTMLElement;alt:HTMLElement;sol:HTMLCanvasElement;sag:HTMLCanvasElement};
const kenarlar=new Map<string,Kenar>();
const bekleyen=new Map<string,Promise<void>>();

const yakin=(a:number[],b:number[],fark:number)=>a.every((x,k)=>Math.abs(x-b[k])<fark);
/** Sırayı düz renkli parçalara indirir: sıkıştırma gürültüsü uzayınca çizgi çizgi görünmesin.
 * Kenara değen küçük bir eşyanın (kavanoz tepesi, havlu ucu) izi uzamaz; ama çini gibi yinelenen çizgiler kalır. */
function duzle(v:Uint8ClampedArray,yanda:boolean,duz?:Aralik,cizgiKalsin=false,ton?:number){
  const n=v.length/4,parca:{bas:number;son:number;renk:number[]}[]=[];
  for(let bas=0;bas<n;){
    const top=[0,0,0];let son=bas;
    for(;son<n;son++){
      const adet=son-bas;
      if(adet&&[0,1,2].some(k=>Math.abs(v[son*4+k]-top[k]/adet)>(ton??12)))break;
      for(let k=0;k<3;k++)top[k]+=v[son*4+k];
    }
    const renk=top.map(t=>t/(son-bas)),once=parca.at(-1);
    // Duvardaki gözle seçilmeyen ton farkı şeride dönüşmesin: önceki parçanın rengi sürer.
    if(once&&once.son-once.bas>n*.02&&yakin(once.renk,renk,ton??15))once.son=son;
    else parca.push({bas,son,renk});
    bas=son;
  }
  const ayni=(a:number[],b:number[])=>yakin(a,b,26);
  const izler:[number,number,number[]][]=[];
  for(let i=0;i<parca.length-2;i++){
    if(parca[i].son-parca[i].bas<n*.02)continue;
    for(let j=i+2;j<parca.length&&parca[j].bas-parca[i].son<n*.045;j++){
      if(parca[j].son-parca[j].bas<n*.02||!ayni(parca[i].renk,parca[j].renk))continue;
      izler.push([i+1,j,parca[i].renk]);i=j-1;break;
    }
  }
  // Yanlarda ince çizgi derz ya da tezgâh kenarıdır, sürer; üstte ve altta dört taneden azsa bir eşyanın ucudur.
  if(!yanda&&!cizgiKalsin&&izler.length<4)for(const [i,j,renk] of izler)for(let k=i;k<j;k++)parca[k].renk=renk;
  // Kenar boyunca uzanan kalın kontur, uzayınca siyah bloğa dönüşür: yanındaki geniş rengi alsın.
  parca.forEach((p,i)=>{
    if(p.son-p.bas<n*.011||Math.max(...p.renk)>80)return;
    const en=(q?:typeof p)=>q&&Math.max(...q.renk)>80?q.son-q.bas:0,once=parca[i-1],sonra=parca[i+1];
    const es=en(once)>=en(sonra)?once:sonra;
    if(es&&en(es))p.renk=es.renk;
  });
  if(duz){
    // Yanlarda aralığın kendi duvarı, üstte ve altta bütün sıranın zemini esastır.
    const icinde=yanda?parca.filter(p=>p.bas<duz[1]*n&&p.son>duz[0]*n):parca;
    const yer=duz[2],genis=(yer?parca.find(p=>p.son>yer*n):undefined)??icinde.reduce((a,b)=>b.son-b.bas>a.son-a.bas?b:a);
    for(const p of parca)if(p.bas+p.son>2*duz[0]*n&&p.bas+p.son<2*duz[1]*n&&p!==genis)p.renk=genis.renk;
  }
  for(const p of parca)for(let i=p.bas;i<p.son;i++)for(let k=0;k<3;k++)v[i*4+k]=p.renk[k];
}
const koyuPay=(v:Uint8ClampedArray)=>{
  let koyu=0;for(let i=0;i<v.length;i+=4)if(Math.max(v[i],v[i+1],v[i+2])<90)koyu++;
  return koyu/(v.length/4);
};
/** Baş, son ve istenirse rengin alınacağı yer (hepsi kenar boyuna oranla). */
type Aralik=readonly [number,number,number?];
type Duz={ust?:Aralik;alt?:Aralik;sol?:Aralik;sag?:Aralik;cizgiKalsin?:boolean;/** Açık tonlu çizgili duvarda ayırt edilecek en küçük renk farkı */ton?:number};
/** Kenarda yarım kalan ve uzayınca bozulan eşyalar (saksı, ocak altlığı): o aralıkta yalnız zeminin rengi sürer. */
const duzYerler:Record<string,Duz>={'salon/yan-salon':{ust:[0,1],sol:[0,.45,.25],sag:[0,.45,.25]},'salon/salon':{sol:[.75,1],sag:[.75,1]},'tepsi/bistro':{sol:[.65,1],sag:[.65,1]},'firin/firin':{alt:[0,1]},'krep/tezgah':{cizgiKalsin:true},'bahce-ekmegi/firin-govde':{ton:5},'krep/servis-penceresi':{sol:[.458,.467,.52]},'tepsi/gelis/giris':{cizgiKalsin:true},'kurabiye/tezgah':{sol:[0,.23]},'kurabiye/susleme-masasi':{sag:[.045,.25,.5]},
  'manti/tezgah':{ust:[.86,1],sag:[0,.3,.6]},'sahneler/tencere':{alt:[0,1]},
  'sutlac/tezgah':{ust:[0,1]},'piknik/bahce':{sol:[0,.56,.02]},'bahce-ekmegi/bahce':{sol:[.6,1],sag:[.6,1]},'tepsi/masa':{sol:[.2,.6]}};
const duzler=new Map(Object.entries(kisalar).flatMap(([dosya,adres])=>{
  const duz=duzYerler[dosya.slice('../../assets/sef/'.length,-'.webp'.length)];
  return duz?[[yol(adres),duz] as const]:[];
}));
/** Kenarda yarım kalan tente, perde, bitki: yanda fonun aynadaki hâli sürer, yarım dilim bütün olur.
 * Değer, aynalanan üst bölümün boyudur (fon boyuna oranla; 1 hepsi). Altı düz renkle sürer. */
const aynaYerleri:Record<string,{sol?:number;sag?:number}>={
  'firin/firin':{sol:1,sag:1},'piknik/bahce':{sol:1,sag:1},'kurabiye/susleme-masasi':{sag:1},'salon/salon':{sol:.107,sag:.107},'tepsi/bistro':{sol:.107,sag:.107},
  'tatli/pastane-ic':{sol:.11,sag:.11},'tepsi/icecek/tezgah':{sol:.093,sag:.093},
  'bahce-ekmegi/bahce':{sol:.107,sag:.107},'bahce-ekmegi/firin-govde':{sol:1,sag:1},'bahce/bostan':{sol:1,sag:1},'dondurma-tezgahi/tezgah':{sol:.12,sag:.12},
  'gozleme/sofra':{sol:.1,sag:.1},'ikon-atolyesi/servis/fon':{sol:.126,sag:.126},'krep/servis-penceresi':{sol:.107,sag:.107},'manti/tezgah':{sag:.3},
  'sofra/avlu':{sol:.1,sag:.1},'sutlac/tezgah':{sol:.088,sag:.088},'tepsi/masa':{sol:.165,sag:.165}};
const AYNA_ENI=.25;
const fonAdi=new Map(Object.entries(kisalar).map(([dosya,adres])=>[yol(adres),dosya.slice('../../assets/sef/'.length,-'.webp'.length)]));
function aynala(resim:HTMLImageElement,k:Kenar,pay:{sol?:number;sag?:number}):Kenar{
  const en=resim.naturalWidth,boy=resim.naturalHeight,w=Math.round(en*AYNA_ENI);
  const kes=(serit:HTMLCanvasElement,x:number,ust:number)=>{
    const c=document.createElement('canvas');c.width=w;c.height=boy;
    const b=c.getContext('2d')!,h=Math.round(boy*ust);
    b.drawImage(serit,0,0,w,boy);b.translate(w,0);b.scale(-1,1);b.drawImage(resim,x,0,w,h,0,0,w,h);return c;
  };
  return {...k,aynaSol:!!pay.sol,aynaSag:!!pay.sag,sol:pay.sol?kes(k.sol,0,pay.sol):k.sol,sag:pay.sag?kes(k.sag,en-w,pay.sag):k.sag};
}
function seritler(resim:HTMLImageElement,duz:Duz={}):Kenar {
  const en=resim.naturalWidth,boy=resim.naturalHeight,pay=Math.max(3,Math.round(boy*.009));
  // Kenardan `pay` piksel içerideki sıra örnek alınır; dıştaki sıralar ondan belirgin farklıysa orada çerçeve çizgisi vardır.
  const al=(w:number,h:number,x:number,y:number)=>{
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const b=c.getContext('2d',{willReadFrequently:true})!;
    b.drawImage(resim,x,y,w,h,0,0,w,h);return {c,b,v:b.getImageData(0,0,w,h)};
  };
  const cerceve={ust:0,alt:0,sol:0,sag:0};
  const kenar=(ad:keyof typeof cerceve,yatay:boolean,ic:number,yon:number)=>{
    const sirala=(d:number)=>{const n=ic-yon*d;return yatay?al(en,1,0,n):al(1,boy,n,0);};
    const derin=sirala(0);
    // Çerçeve çizgisi: kenar boydan boya koyu, biraz içerisi değil. (Kenara değen dolabın konturu çerçeve sayılmaz.)
    if(koyuPay(derin.v.data)<.3)for(let d=pay;d>0;d--){
      if(koyuPay(sirala(d).v.data)>.6)cerceve[ad]=Math.max(cerceve[ad],(pay-d+2)/(yatay?boy:en));
    }
    // Çerçeve yoksa örneği tam kenardan al: çizim şeritle kaymadan birleşsin.
    const ornek=cerceve[ad]?derin:sirala(pay-2);
    // Kenarla üst üste gelen dikey kontur yana koyu blok olarak uzamasın: rengi biraz içeriden al.
    if(!yatay){
      const v=ornek.v.data,ic=[.012,.025,.04].map(o=>sirala(pay-Math.round(en*o)).v.data),n=v.length/4;
      const koyu=(d:Uint8ClampedArray,i:number)=>Math.max(d[i*4],d[i*4+1],d[i*4+2])<130;
      for(let bas=0;bas<n;bas++){
        if(!koyu(v,bas))continue;
        let son=bas;while(son<n&&koyu(v,son))son++;
        if(son-bas>n*.006)for(let i=bas;i<son;i++){
          const d=ic.find(d=>!koyu(d,i));if(d)for(let k=0;k<3;k++)v[i*4+k]=d[i*4+k];
        }
        bas=son;
      }
    }
    duzle(ornek.v.data,!yatay,duz[ad],duz.cizgiKalsin,duz.ton);ornek.b.putImageData(ornek.v,0,0);return ornek.c;
  };
  // Tek piksellik şerit, kamera büyütürken bulanık çiziliyor: aynı sıra biraz enli tutulur.
  const enle=(c:HTMLCanvasElement,w:number,h:number)=>{
    const g=document.createElement('canvas');g.width=w;g.height=h;
    const b=g.getContext('2d')!;b.imageSmoothingEnabled=false;b.drawImage(c,0,0,w,h);return g;
  };
  return {cerceve,ust:enle(kenar('ust',true,pay,1),en,48),alt:enle(kenar('alt',true,boy-1-pay,-1),en,48),
    sol:enle(kenar('sol',false,pay,1),48,boy),sag:enle(kenar('sag',false,en-1-pay,-1),48,boy)};
}
/** Uzun fonların çözülmüş resimleri. Sahneye bu resmin kendisi konur; yeniden yüklenirken arkadaki düz renk görünmez. */
const uzunResimler=new Map<string,HTMLImageElement>();
function uzunResmi(adres:string){
  let r=uzunResimler.get(adres);
  if(!r){r=new Image();r.className='uf-uzun';r.alt='';r.draggable=false;r.decoding='sync';r.src=adres;uzunResimler.set(adres,r);}
  return r;
}
/** Fonun kendi üst ve alt eki varsa uzatılmış kenar sırasının yerini alır. */
async function ekleriKoy(anahtar:string,k:Kenar){
  const ad=ekiAyni[fonAdi.get(anahtar)??'']??fonAdi.get(anahtar);
  await Promise.all((['ust','alt'] as const).map(async yon=>{
    const adres=ekler['../../assets/sef/'+ad+'-'+yon+'.webp'];
    if(!adres)return;
    const resim=new Image();resim.alt='';resim.draggable=false;resim.decoding='sync';resim.src=adres;
    await resim.decode().then(()=>{k[yon]=resim;k.cerceve[yon]=0;},()=>{});
  }));
}
/** Fonun kenarlarını önceden hazırlar; sahne açılınca katman aynı karede değişir. */
export function fonuHazirla(adres:string):Promise<void> {
  const anahtar=yol(adres);
  if(kenarlar.has(anahtar))return Promise.resolve();
  let is=bekleyen.get(anahtar);
  if(!is){
    const resim=new Image();resim.src=adres;
    is=resim.decode().then(async()=>{
      const k=seritler(resim,duzler.get(anahtar)),ayna=aynaYerleri[fonAdi.get(anahtar)??''],son=ayna?aynala(resim,k,ayna):k;
      await ekleriKoy(anahtar,son);kenarlar.set(anahtar,son);
    }).catch(()=>{}).finally(()=>bekleyen.delete(anahtar));
    bekleyen.set(anahtar,is);
  }
  const uzun=uzunHali.get(anahtar);
  if(uzun)return Promise.all([is,uzunResmi(uzun).decode().catch(()=>{})]).then(()=>{});
  return is;
}

const tamOturur=()=>Math.abs(innerWidth/innerHeight-16/9)<.02;
/** Tarif açılırken fonun kenarları da hazır olsun: boş renk şeridi görünmez. En çok 900 ms bekletir. */
export const fonHazir=(adres?:string)=>!adres||tamOturur()?Promise.resolve():Promise.race([fonuHazirla(adres),new Promise<void>(r=>window.setTimeout(r,900))]);

/** Ekran 16:9 değilse bütün fonların kenarlarını, dokunuşları kesmeden birer birer çıkarır. */
export async function fonlariHazirla(klasorler:readonly string[]){
  if(tamOturur())return;
  for(const [dosya,adres] of Object.entries(kisalar)){
    // Yalnız açık olan tarifin klasörleri: açılmayan mutfakların fonları çözülmez.
    if(!klasorler.includes(dosya.slice('../../assets/sef/'.length,dosya.lastIndexOf('/'))))continue;
    await fonuHazirla(adres);
    await new Promise(r=>window.setTimeout(r,40));
  }
}

const salonAdresi=kisalar['../../assets/sef/salon/salon.webp'];
const tekParcaUzun=new Set(['manti/tezgah','sahneler/tencere']);
/** Kenarı eğri olan yuvarlak masa düz şeritle sürmez, bahçenin kapısı ve evi aynada çift görünür: uzun telefonda fon ekranın enine yayılır. */
const yayilanlar=new Set(['makarna/masa','piknik/bahce']);
const fonAdresi=(el:HTMLElement)=>{
  if(el instanceof HTMLImageElement)return el.currentSrc||el.src;
  if(el.classList.contains('uf-yerine')&&el.dataset.ufAdres)return el.dataset.ufAdres;
  return /url\("?([^")]+)"?\)/.exec(getComputedStyle(el).backgroundImage)?.[1]??'';
};

export function uzunFonKur(kok:HTMLElement) {
  const serit=(ad:string)=>{const el=document.createElement('div');el.className='uf-serit uf-'+ad;return el;};
  const ust=serit('ust'),alt=serit('alt'),sol=serit('sol'),sag=serit('sag');
  const katman=document.createElement('div');
  katman.className='uzun-fon';katman.setAttribute('aria-hidden','true');
  // Şeritler kutunun kıyısındaki çerçeve çizgisini örtebilsin diye önde, uzun fon ise sahnenin arkasında durur.
  const on=document.createElement('div');
  on.className='uzun-fon uf-on';on.setAttribute('aria-hidden','true');
  on.append(ust,alt,sol,sag);
  document.body.prepend(katman,on);
  let yerineEl:HTMLElement|null=null;
  const yerineTemizle=()=>{if(yerineEl){yerineEl.classList.remove('uf-yerine','uf-yayik');for(const ad of ['--uf-uzun','--uf-en','--uf-orta'])yerineEl.style.removeProperty(ad);yerineEl=null;}};
  const goster=(acik:boolean)=>{katman.hidden=on.hidden=!acik;if(!acik)yerineTemizle();};

  goster(false);

  /** Resmin çözülmesi bir an başarısız olursa (yüklü cihaz) kenarlar kendiliğinden yeniden denenir; ekranda bir şeyin değişmesi beklenmez. */
  let yeniden=0;
  let son='',kare=0;
  function bul():{el:HTMLElement;adres:string;kutu:DOMRect}|undefined {
    // En son eklenen tarif sahnesi üstte durur; gizli ya da boş olanı atla.
    for(const sahne of [...kok.children].reverse()){
      const kutu=sahne.getBoundingClientRect();
      if(kutu.width<2||kutu.height<2)continue;
      const adaylar=[...(sahne.matches(FONLAR)?[sahne]:[]),...sahne.querySelectorAll(FONLAR)] as HTMLElement[];
      for(const el of adaylar.reverse()){
        // Tablet ve telefon için ayrı çizilmiş fon kendi başına ekranı kaplar.
        if(getComputedStyle(el).getPropertyValue('--tam-fon').trim()==='1')return;
        const r=el.getBoundingClientRect();
        if(!el.classList.contains('uf-yayik')&&Math.abs(r.width-kutu.width)>3||Math.abs(r.height-kutu.height)>3)continue;
        const adres=fonAdresi(el);
        if(adres)return {el,adres,kutu};
      }
      return;
    }
    return;
  }
  function yerles(){
    kare=0;
    // Salon müşteriye yaklaşırken bu katman da onunla birlikte büyür; ölçüler o sırada yeniden alınmaz.
    if('salonKamera' in document.documentElement.dataset)return;
    const bulunan=bul();
    if(!bulunan){if(son){son='';goster(false);}return;}
    const {el,adres,kutu}=bulunan,en=innerWidth,boy=innerHeight;
    if(kutu.width>=en-1&&kutu.height>=boy-1){if(son){son='';goster(false);}return;}
    const anahtar=yol(adres),imza=[anahtar,kutu.left,kutu.top,kutu.width,kutu.height,en,boy].join('|');
    const yayik=kutu.left>1&&yayilanlar.has(fonAdi.get(anahtar)??'');
    const tekParca=yayik||kutu.top>1&&tekParcaUzun.has(fonAdi.get(anahtar)??'');
    if(imza===son&&(!tekParca||yerineEl===el))return;
    const k=kenarlar.get(anahtar);
    if(!k){void fonuHazirla(adres).then(()=>{if(kenarlar.has(anahtar))izle();else if(yeniden++<4)window.setTimeout(izle,400);});return;}
    yeniden=0;son=imza;goster(true);
    // Yemek bitince hep salona dönülür: kenarları şimdiden hazır olsun, geçişte eski sahnenin şeridi kalmasın.
    if(salonAdresi&&!kenarlar.has(yol(salonAdresi)))window.setTimeout(()=>void fonuHazirla(salonAdresi),600);
    const koy=(el:HTMLElement,cizgi:HTMLElement,x:number,y:number,w:number,h:number)=>{
      el.hidden=w<1||h<1;
      if(el.firstChild!==cizgi)el.replaceChildren(cizgi);
      Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    };
    const c=k.cerceve,ustPay=c.ust*kutu.height,altPay=c.alt*kutu.height,solPay=c.sol*kutu.width,sagPay=c.sag*kutu.width;
    // Hazır ek bir piksel kutunun altına girer: yarım piksellik ek yeri çizgi gibi görünmesin.
    koy(ust,k.ust,kutu.left,0,kutu.width,kutu.top<1?0:kutu.top+(k.ust instanceof HTMLImageElement?Math.max(1,ustPay):ustPay));
    koy(alt,k.alt,kutu.left,kutu.bottom-altPay,kutu.width,boy-kutu.bottom<1?0:boy-kutu.bottom+altPay);
    koy(sol,k.sol,0,kutu.top,kutu.left<1?0:kutu.left+Math.max(.7,solPay),kutu.height);
    koy(sag,k.sag,kutu.right-Math.max(.7,sagPay),kutu.top,en-kutu.right<1?0:en-kutu.right+Math.max(.7,sagPay),kutu.height);
    const w=AYNA_ENI*kutu.width;
    if(k.aynaSol&&!sol.hidden)koy(sol,k.sol,kutu.left-w,kutu.top,w+.7,kutu.height);
    if(k.aynaSag&&!sag.hidden)koy(sag,k.sag,kutu.right-.7,kutu.top,w+.7,kutu.height);
    const u=uzunHali.get(anahtar);
    yerineTemizle();
    const uzun=u?uzunResmi(u):undefined;
    if(yayik){
      const r=uzunResmi(adres),kat=en/kutu.width;
      sol.hidden=sag.hidden=true;
      // Arka plan resmi olan sahne oranı bozulmadan büyür (uzun-fon.css, .uf-yayik:not(img)).
      r.style.objectFit=el instanceof HTMLImageElement?'':'cover';
      Object.assign(r.style,{left:'0',top:kutu.top+'px',width:en+'px',height:kutu.height+'px'});
      if(katman.firstChild!==r)katman.replaceChildren(r);
      // Kutunun içi aynı yayılmış fonun ortasını gösterir; iki resim aynı ölçekte olduğu için ek yeri yoktur.
      el.style.setProperty('--uf-en',String(kat));el.style.setProperty('--uf-orta',kutu.left/(kat-1)+'px');
      el.classList.add('uf-yayik');yerineEl=el;
      return;
    }
    if(katman.firstChild!==(uzun??null))katman.replaceChildren(...(uzun?[uzun]:[]));
    if(u&&uzun){
      const hazir=uzun.complete&&uzun.naturalWidth>0;
      if(!hazir)uzun.addEventListener('load',()=>{son='';izle();},{once:true});
      const h=kutu.width*3/4;
      // Uzun fonun kapladığı yerde şeride gerek yok.
      if(hazir&&kutu.top<=(h-kutu.height)/2+1)ust.hidden=alt.hidden=true;
      Object.assign(uzun.style,{left:kutu.left+'px',top:(kutu.top+kutu.height/2-h/2)+'px',width:kutu.width+'px',height:h+'px'});
      if(kutu.top>1&&tekParcaUzun.has(fonAdi.get(anahtar)??'')){
        el.dataset.ufAdres=adres;
        // Kutu saydam bırakılmaz: arkasında sahnenin düz rengi ya da bir önceki ekran durur, tencere kaybolur.
        el.style.setProperty('--uf-uzun','url("'+new URL(u,location.href).href+'")');
        el.classList.add('uf-yerine');
        yerineEl=el;
      }
    }
  }
  function izle(){if(!kare)kare=requestAnimationFrame(yerles);}
  new MutationObserver(izle).observe(kok,{subtree:true,childList:true,attributes:true,attributeFilter:['src','hidden','class','data-ekran','data-adim','data-asama']});
  addEventListener('resize',izle);
  izle();
}
