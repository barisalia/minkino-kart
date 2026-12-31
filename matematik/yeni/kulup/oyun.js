import { kareler, hareketler, adim, selam, omuzAdim, kayis } from './hareket.js'
import { $, buyuk, kalip, bekle, soyle, efekt, dinlemeAcik, sozSonu, gecDeyince } from './ses.js'
import { ad, es, kacaklar, kacakIpucu, denemeSonrasi, uyar, lamba, yuru, oner, karistir, kayitOku, ilerle } from './kural.mjs'
import { hareket, durdur } from '../tepki.js'

const yol='/assets/matematik/kulup/'
const cizimler=import.meta.glob('./cizimler/*.webp',{eager:true,query:'?url',import:'default'})
const kaynak=n=>n.startsWith('+')?cizimler['./cizimler/'+n.slice(1)+'.webp']:yol+n+'.webp'
const alkis=hareket(yol,'alkis')
const sahne=$('sahne'),zip=$('zip'),sira=$('sira'),cam=$('pencere'),cim=$('cim'),panel=$('panel'),saka=$('saka')
const kap=$('esik'),el=$('el'),veri=sahne.dataset
const anahtar='minkino-yeni-matematik-bolum'
function oku(){
  try{return kayitOku(localStorage.getItem(anahtar),buyuk)}catch{return kayitOku(null,buyuk)}
}
function yaz(kayit){
  try{
    let tum
    try{tum=JSON.parse(localStorage.getItem(anahtar))}catch{}
    if(!tum||typeof tum!=='object'||Array.isArray(tum))tum={}
    localStorage.setItem(anahtar,JSON.stringify({...tum,kulup:kayit}))
  }catch{} // Depolama kapalıysa aynı oturumda yine ilerlenir.
}
let kayit=oku(),b,no,hata,cekis,onceki,tepki=0,hazir=false,hatirlat,elSaati,ipucu,tutulan
const dik=()=>innerHeight>innerWidth
const poz=(kod,i)=>kod.slice(0,2)+'-'+i
const dur=kod=>poz(kod,kod[1]==='t'?4:0)
const kovali=x=>x[1]==='K'
const kovaAd=k=>'kino0'+(k==='k'?'':k)
const giy=(kod,i=0)=>kovali(kod)?kovaAd(kod[0])+'-'+i:kod==='omuz'?'omuz':'+'+kod+'-'+i
const konum=(e,x,y)=>{e.style.left=x+'%';e.style.top=y+'%'}
function nokta(e,x=.5,y=1){
  const r=e.getBoundingClientRect()
  return [(r.left+r.width*x)*100/innerWidth,(r.top+r.height*y)*100/innerHeight]
}
const kapiYeri=()=>nokta(kap,.5,1.03)
function goster(img,n){
  if(n&&img.dataset.poz!==n){img.dataset.poz=n;img.src=kaynak(n)}
}
function resim(n,yer){
  const img=new Image()
  img.alt=''
  goster(img,n)
  yer.append(img)
  return img
}
function boy(e,w,h=w){
  e.style.width=typeof w==='string'?w:w+'vw'
  e.style.height=typeof h==='string'?h:h+'dvh'
}
function obje(e,x,y,w,h){
  e.classList.add('parca')
  konum(e,x,y);boy(e,w,h)
  return e
}
const parca=(n,x,y,w,h,yer=saka)=>obje(resim(n,yer),x,y,w,h)
function dugme(yer,kod,isim,gorsel){
  const d=document.createElement('button')
  d.disabled=true
  d.dataset.kod=kod
  d.ariaLabel=isim
  yer.append(d)
  resim(gorsel,d)
  return d
}
const buton=(yer,kod,isim,n,x,y,w,h)=>obje(dugme(yer,kod,isim,n),x,y,w,h)
function yon(){
  goster($('fon'),dik()?'dik':innerWidth/innerHeight>=1.7?'telefon':'tablet')
}
addEventListener('resize',yon)
yon()
function hedef(i){
  durdur(zip)
  const kim=++tepki
  const akis={0:[7,10,6,1,0],2:[1,4,3,2],3:[6,1,4,3],4:[0,1,5,4],6:[1,10,0,6],8:[3,5,6,8],11:[7,9,8,11]}[i]
  if(!akis){goster(zip,typeof i==='number'?'z-'+i:i);return}
  void kareler(akis.length,j=>{if(tepki===kim)goster(zip,'z-'+akis[j])})
}
function kapat(){kap.classList.remove('acik','cek')}
async function ac(){
  kap.classList.add('cek')
  await bekle(140);efekt('gicir');kap.classList.add('acik');await bekle(245)
}
function renkli(x){
  goster($('kapi'),x?'+kapi-'+({k:'kirmizi',m:'mavi',s:'sari'})[x[0]]:'mint')
}
function delik(kod){
  const d=$('delik')
  d.replaceChildren();d.hidden=!kod
  if(kod){resim('+delik',d);resim(poz(kod,11),d);d.dataset.kod=kod}
}
function lambalar(kod){
  const l=$('lambalar')
  l.hidden=no<7||no>9
  if(l.hidden)return
  const durum=kod?lamba(no,kod):[false,false]
  if(!l.childElementCount)for(let i=0;i<2;i++)resim('+lamba-sonuk',l)
  durum.forEach((v,i)=>goster(l.children[i],v?'+lamba-yanik':'+lamba-sonuk'))
  l.dataset.durum=durum.map(Number).join('')
}
function zipla(e){
  if(e)e.animate([{transform:'none'},{transform:'translateY(-12%)'},{transform:'none'}],{duration:390,easing:'ease-out'})
}
async function parlat(...hedefler){
  for(const e of hedefler)if(e)e.classList.add('parla')
  await bekle(820)
  for(const e of hedefler)if(e)e.classList.remove('parla')
}
function surukle(d,sec){
  d.onclick=e=>{if(!e.detail)sec()}
  d.onpointerdown=e=>{
    if(!hazir||tutulan||!e.isPrimary||e.button!==0)return
    d.setPointerCapture(e.pointerId)
    tutulan={id:e.pointerId,x:e.clientX,y:e.clientY}
    d.classList.add('tut');el.hidden=true
  }
  d.onpointermove=e=>{
    if(tutulan?.id!==e.pointerId)return
    d.style.transform='translate('+(e.clientX-tutulan.x)+'px,'+(e.clientY-tutulan.y)+'px)'
  }
  const birak=()=>{d.classList.remove('tut');d.style.transform='';tutulan=null}
  d.onpointercancel=birak
  d.onpointerup=e=>{
    if(tutulan?.id!==e.pointerId)return
    const tik=Math.hypot(e.clientX-tutulan.x,e.clientY-tutulan.y)<13
    const r=kap.getBoundingClientRect(),pay=Math.max(28,r.width*.3)
    const vur=e.clientX>=r.left-pay&&e.clientX<=r.right+pay&&e.clientY>=r.top-pay&&e.clientY<=r.bottom+pay
    const bas=nokta(d)
    birak()
    if(tik||vur)sec(tik?undefined:bas)
  }
}
function secim(asama,liste,soz,onerilen){
  veri.phase=asama;veri.hazir='1';hazir=true;hatirlat=soz
  dinlemeAcik(true)
  const gosterEl=()=>{
    const e=liste.find(x=>x.dataset.kod===onerilen)
    if(!e||!hazir||tutulan)return
    const [x,y]=nokta(e,.5,.5)
    konum(el,Math.min(90,x-2),Math.min(80,y-1));el.hidden=false
  }
  if((ipucu||asama==='bosalt')&&onerilen)gosterEl()
  elSaati=setTimeout(async()=>{
    if(tutulan||document.hidden)return
    zipla(cam);await bekle(440)
    if(hazir&&veri.phase===asama)for(const x of cim.children)zipla(x.firstElementChild||x)
  },6000)
  return new Promise(resolve=>{
    for(const d of liste){
      d.disabled=false
      const al=bas=>{
        if(!hazir||d.disabled)return
        hazir=false;veri.hazir='0';el.hidden=true;clearTimeout(elSaati)
        for(const x of liste){x.disabled=true;x.onclick=null;x.classList.remove('sira')}
        // Tekrar dinlerken yapılan seçimi sakla. Replik bitmeden şakayı başlatma.
        dinlemeAcik(false)
        sozSonu().then(()=>resolve({d,kod:d.dataset.kod,bas}))
      }
      if(asama==='dene'&&d.parentElement===sira)surukle(d,al)
      else d.onclick=()=>al()
    }
  })
}
async function yanlis(id,komik,soz,kanit){
  hata++;veri.hata=String(hata)
  let tepkiSozu
  const anlat=soz&&(hata===1||soz==='l02'||(no===8&&hata===2&&!onceki))
  if(onceki!==id)await komik(()=>{if(anlat)tepkiSozu=soyle(soz)})
  onceki=id
  if(anlat)await (tepkiSozu??soyle(soz))
  else if(hata===2&&no<=6)await Promise.all([parlat(...kanit()),soyle(no<=4?'b05':'b04')])
  else await parlat(...kanit())
  ipucu=hata>=3
}
async function yolAl(e,x,y,kare,hop=3,son=1){
  const [a,c]=nokta(e)
  await kareler(kare.length,(i,t)=>{
    goster(e,kare[i])
    konum(e,a+(x-a)*t,c+(y-c)*t-hop*Math.sin(t*Math.PI))
    e.style.scale=String(1+(son-1)*t)
  })
}
function oyuncak(kod,x,y){
  const oran=(kod[2]?1.23:no===3||no===7?.79:1)*(kod[1]==='t'?.81:1)
  const boy='calc(var(--boy) * '+oran+')'
  return parca(dur(kod),x,y,boy,boy)
}
async function yaklas(kod,bas=[-7,98]){
  const e=oyuncak(kod,...bas)
  await yolAl(e,...kapiYeri(),adim(kod.slice(0,2)),kod[1]==='t'?9:3)
  return e
}
async function kaydir(e,kod,kilik){
  const [cx,cy]=kapiYeri()
  let kare=kayis
  if(kod){
    const t=hareketler[kod[1]]
    kare=[...t.firla,...t.kay].map(i=>poz(kod,i))
  }
  if(kilik)kare=[giy(kilik,1),giy(kilik,3),giy(kilik,2)]
  const frames=kilik?Array.from({length:10},(_,i)=>kare[Math.min(2,i)]):kare
  const orta=Math.floor(frames.length/2)
  efekt('yay')
  await yolAl(e,dik()?68:innerWidth/innerHeight>=1.7?72:75,cy-20,frames.slice(0,orta),13)
  efekt('kay')
  await yolAl(e,dik()?93:91,87,frames.slice(orta),0)
}
function yer(kod,dis=false,tik=false,ozel){
  let yuva,icerik
  if(!dis){
    yuva=document.createElement('div')
    yuva.className='yer'+(kod[2]?' iri':no===3||no===7?' orta':'')
    cam.append(yuva)
  }
  const g=ozel||(kovali(kod)?giy(kod,1):poz(kod,11))
  if(tik)icerik=dugme(yuva||cim,kod,ad(kod),g)
  else icerik=resim(g,yuva||cim)
  icerik.dataset.kod=kod
  if(dis){icerik.classList.add('parca');cimDiz()}
  return icerik
}
function cimDiz(){
  const n=cim.childElementCount
  const tam=veri.duzen==='kacak'
  const aralik=Math.min(tam?19:10,(tam?80:28)/n)
  ;[...cim.children].forEach((e,i)=>{
    const x=(tam?50:85)+(i-(n-1)/2)*aralik
    const oran=e.dataset.kod[2]?1:(no===3||no===7||no===9?.76:1)
    obje(e,x,98,aralik*.94*oran,(tam?21:14)*oran)
  })
}
async function al(e,kod,kiyafet){
  await ac()
  const kare=kiyafet?[giy(kod,0),giy(kod,1)]:adim(kod.slice(0,2),6)
  const [x,y]=kapiYeri()
  await yolAl(e,x,y-7,kare,1,.5)
  e.remove();kapat()
  const gor=yer(kod,false,false,kiyafet?giy(kod,3):null)
  if(no===8){
    const yuva=gor.parentElement
    cam.querySelector('.bosyer').replaceChildren(gor)
    yuva.remove()
  }
  if(!kiyafet)await kareler(8,i=>goster(gor,poz(kod,hareketler[kod[1]].cam[i])))
  return gor
}
async function dene(kod,bas){
  const e=await yaklas(kod,bas)
  const uygun=uyar(no,kod)
  lambalar(kod);hedef(uygun?3:4)
  if(no>=7)await bekle(380)
  const soz=soyle(uygun?'g01':'g02')
  if(uygun)await al(e,kod)
  else{
    await kaydir(e,kod)
    const nesne=yer(kod,true)
    const bitis=nokta(nesne)
    nesne.hidden=true
    await yolAl(e,...bitis,[8,9,10,11].map(i=>poz(kod,i)),3,.55)
    nesne.hidden=false;e.remove()
  }
  await soz
  hedef(0)
}
async function giris(){
  const bas=performance.now()
  for(const x of ['mt','kt','st'])zipla(yer(x))
  const dunden=no===2
  const k=parca(dunden?giy('st'):'kino-adim-0',7,92,20,32)
  const cumle=dunden?null:soyle('d01')
  const [x,y]=kapiYeri()
  await yolAl(k,x,y,dunden?adim('+st',2):adim('kino-adim'))
  hedef(8);await Promise.all([cumle,bekle(290)])
  await kaydir(k,null,dunden?'st':null)
  await yolAl(k,67,97,adim('kino-adim'),5)
  k.style.scale='-1 1'
  await yolAl(k,34,60,adim('kino-adim'),7)
  goster(k,'kino2-1')
  await bekle(Math.max(520,5000-(performance.now()-bas)))
  cam.replaceChildren();k.remove();hedef(0)
}
function perde(){
  if(!cam.childElementCount){
    const bos=document.createElement('div')
    bos.className='yer bosyer'
    cam.append(bos)
  }
  for(const bas of [true,false]){
    const p=document.createElement('div')
    p.className='yer perde'
    const img=new Image();img.src='/assets/matematik/dolmus/perde-2.webp';img.alt=''
    p.append(img)
    if(bas)cam.prepend(p);else cam.append(p)
  }
}
async function yerDolu(kino,ic){
  // Penceredeki top dokunulana kadar kendi yerinde kalır.
  const kod=ic.dataset.kod,yuva=ic.parentElement
  lambalar('st')
  await ac();goster(kino,giy('st',3))
  ic.remove()
  const d=dugme(yuva,kod,'Pencereden çıkar, '+ad(kod),poz(kod,11))
  void soyle('l05')
  await secim('bosalt',[d],'l05',kod)
  kapat()
  const top=oyuncak(kod,...nokta(d))
  d.remove()
  await yolAl(top,24,99,adim('st'),11)
  top.remove()
}
// Üçüncü kararı bekletme. Sandık açıksa dahi kalan deneylerden biri seçilebilir.
async function sorustur(){
  if(no===8){perde();await soyle('l04')}
  veri.phase='goster'
  for(const kod of b.goster)await dene(kod)
  panel.replaceChildren()
  let kalan=b.dene.slice()
  await soyle(no===7||no===9?'l03':no===1?'d02':'d03')
  let say=0
  while(kalan.length){
    sira.replaceChildren();panel.replaceChildren()
    const aralik=Math.min(15,51/kalan.length)
    const aday=kalan.map((x,i)=>{
      const carpan=x[2]?1:no===3||no===7||no===8||no===9?.72:1
      const d=buton(sira,x,ad(x),dur(x),5+aralik*(i+.5),98,aralik*.92,22)
      const a=d.firstChild
      a.style.height=a.style.width=carpan*100+'%';a.style.inset='auto auto 0 '+(1-carpan)*50+'%'
      return d
    })
    if(say>=2)aday.push(buton(panel,'karar',b.tur==='kacak'?'Yanlış yerdeki konukları bul':'Kılık sandığını aç',b.tur==='kacak'?'+zipzip-arar':'+sandik',63,98,14,20))
    const {kod,bas,d}=await secim('dene',aday,'d03')
    if(kod==='karar')break
    const ilk=bas||nokta(d)
    d.remove();veri.phase='deniyor'
    await dene(kod,ilk)
    say++
    const adimSonu=denemeSonrasi(no,kalan,kod)
    kalan=adimSonu.kalan
    if(adimSonu.doldu){hata++;veri.hata=String(hata)}
  }
  sira.replaceChildren();panel.replaceChildren()
}
function omuz(yer,kod,x,y,w,h,dugmeMi=false){
  const alt=dugmeMi?buton(yer,'kino','Kino’yu kapıya gönder','lokum-omuz-1',x,y,w,h):
    obje(document.createElement('div'),x,y,w,h)
  if(!dugmeMi){yer.append(alt);resim('lokum-omuz-1',alt)}
  alt.classList.add('omuz')
  boy(alt,'min('+w+'vw,'+h*400/450+'dvh)','min('+w*450/400+'vw,'+h+'dvh)')
  const ust=resim('omuz',alt)
  ust.className='binici'
  if(kod!=='yok'){
    const kova=resim('kova'+kod[0],alt)
    kova.className='kova'
  }
  return alt
}
function hazirKino(kod,bas){
  if(kod==='omuz')return omuz(saka,'yok',...bas,14,20)
  return parca(giy(kod),...bas,18,29)
}
async function yurut(k,kod){
  const [x,y]=kapiYeri()
  if(kod==='omuz'){
    const [a,c]=nokta(k)
    await kareler(8,(i,t)=>{
      goster(k.firstChild,omuzAdim[i]);konum(k,a+(x-a)*t,c+(y-c)*t)
    })
  }else{
    const pozlar=kovali(kod)?adim(kovaAd(kod[0])+'-adim'):Array.from({length:6},(_,i)=>giy(kod,i%2))
    if(kod==='st'&&no===1)k.animate([{rotate:'0deg'},{rotate:'360deg'}],{duration:540})
    await yolAl(k,x,y,pozlar,4)
  }
}
async function kaybet(kod,bas,duyur){
  const e=hazirKino(kod,bas)
  await yurut(e,kod)
  if(no===8)lambalar(kod)
  hedef(8)
  if(kovali(kod)){
    const kova=parca('kova'+kod[0],kapiYeri()[0],kapiYeri()[1]-20,10,12)
    goster(e,'kino2-3')
    kova.animate([{rotate:'180deg'},{rotate:'360deg'}],{duration:720})
    await Promise.all([kaydir(e),yolAl(kova,89,98,Array(8).fill(null),21)])
    if(no===2){
      // Kovanın ağzına oturur. Aynı renkli kova bacakların arkasında kalır.
      boy(e,'min(18vw,24dvh)','min(20.25vw,27dvh)')
      konum(e,89,96);goster(e,'omuz')
      boy(kova,'min(10vw,13.33dvh)','min(11vw,14.67dvh)')
      konum(kova,89,98);saka.insertBefore(kova,e)
      duyur?.()
      await bekle(730);kova.remove();e.remove();hedef(2);return
    }
    kova.remove()
  }else await kaydir(e,null,kod)
  if(no===1&&kod==='so'){
    goster(e,'+cali');await yolAl(e,94,95,[null,null,null],2)
  }
  if(no===3)await parlat(cam.firstChild,cim.querySelector('[data-kod="'+b.dene[0]+'"]')||cim.firstChild)
  if(no===4){
    await yolAl(e,85,98,[giy(kod,2),giy(kod,1)],2)
    cim.style.zIndex='9';for(const p of cim.children)zipla(p)
  }
  duyur?.()
  await bekle(630)
  cim.style.zIndex='';e.remove();hedef(2)
}
async function basari(kod,k){
  veri.phase='giris'
  if(!k){
    k=hazirKino(kod,[15,97])
    await yurut(k,kod)
  }
  if(no===8)lambalar('st')
  hedef(3)
  await gecDeyince(ac)
  k.animate([{opacity:1,scale:1},{opacity:0,scale:.5}],{duration:320,fill:'forwards'})
  await bekle(330);k.remove();kapat()
  if(no===8){cam.lastChild.remove();cam.querySelector('.bosyer').remove()}
  const uzun=kod==='omuz'
  const p=yer('kt',false,false,uzun?'omuz':giy(kod,3))
  if(no===8)cam.append(cam.firstChild.cloneNode(true))
  if(no===1)await p.animate([{rotate:'0deg'},{rotate:'720deg'}],{duration:870}).finished
  if(no===3){
    p.parentElement.style.overflow='hidden';p.style.translate='0 -58%'
    const tepe=parca('selam-1',50,13,14,14)
    await bekle(880);tepe.remove()
    p.style.translate='';p.parentElement.style.overflow=''
  }
  
  await kareler(selam.length,i=>goster(p,selam[i]))
  if(!uzun)goster(p,giy(kod,3))
}
function kanit(){
  return [cam.firstChild,cim.firstChild]
}
async function kilik(){
  const secenek=karistir(b.sec)
  if(secenek.length===5){
    // Onaylı sandığın orta gözünü iki kez daha kullan. Uçlar ve ayaklar tek kalır.
    const sandik=obje(document.createElement('div'),43,99,54,25)
    sandik.classList.add('besli')
    panel.append(sandik)
    for(const bas of [0,36,36,36,64]){
      const goz=document.createElement('div')
      sandik.append(goz)
      const genislik=bas===36?28:36
      goz.style.flex=String(genislik)
      const img=resim('+sandik',goz)
      img.style.width=10000/genislik+'%'
      img.style.left=-100*bas/genislik+'%'
    }
  }else parca('+sandik',43,99,54,25,panel).classList.add('sandik')
  parca('kino2-3',9,98,16,32,panel)
  const adet=secenek.length
  const liste=secenek.map((x,i)=>{
    const pos=43+((i+.5)/adet-.5)*50
    if(x==='omuz'){
      const d=omuz(panel,'yok',pos,95,13,13,true)
      d.dataset.kod=x;d.ariaLabel=ad(x)
      return d
    }
    return buton(panel,x,ad(x)+' kılığı',giy(x),pos,95,47/adet,adet===5?14:18)
  })
  await soyle('d04')
  while(true){
    const {kod,d}=await secim('kilik',liste,'d04',b.dogru)
    const bas=nokta(d)
    panel.hidden=true
    if(kod===b.dogru){
      const e=hazirKino(kod,bas);await yurut(e,kod)
      const top=no===8&&cam.querySelector('.bosyer [data-kod]')
      if(top)await yerDolu(e,top)
      await basari(kod,e)
      return
    }
    await yanlis(kod,duyur=>kaybet(kod,bas,duyur),'d05',()=>no===8?[...$('lambalar').children]:kanit())
    panel.hidden=false
  }
}
async function kur(){
  let renk='yok',uzun=false,tekLambaAnlatildi=false
  const renkler=karistir(b.sec.filter(x=>x!=='yok'))
  let ilk=true
  const zemin=kapiYeri()[1]
  while(true){
    panel.replaceChildren()
    const sec=renkler.map((x,i)=>buton(panel,x,x===renk?'Kovayı çıkar':ad(x),'kova'+x[0],11+i*14,98,12,17))
    const lokum=buton(panel,'omuz',uzun?'Yere in':ad('omuz'),'lokum-omuz-1',56,98,12,20)
    for(const d of sec)d.setAttribute('aria-pressed',String(d.dataset.kod===renk))
    lokum.setAttribute('aria-pressed',String(uzun))
    const k=uzun?omuz(panel,renk,22,zemin,16,23,true):buton(panel,'kino','Kino’yu kapıya gönder',renk==='yok'?'kino2-3':giy(renk),22,zemin,20,35)
    if(ilk){ilk=false;await soyle('d04')}
    const {kod}=await secim('kur',[...sec,lokum,k],'d04',renk!=='kK'?'kK':!uzun?'omuz':'kino')
    if(kod!=='kino'){
      if(kod==='omuz')uzun=!uzun
      else renk=renk===kod?'yok':kod
      continue
    }
    const x=renk[0]+'K'+(uzun?'B':'')
    const git=async()=>{
      if(uzun)await yurut(k,'omuz')
      else if(renk==='yok')await yolAl(k,...kapiYeri(),adim('kino-adim'))
      else await yurut(k,renk)
      lambalar(x);await bekle(370)
    }
    if(uyar(no,x)){await git();await basari('omuz',k);return}
    const tek=lamba(no,x).some(Boolean)
    const soz=tek?(tekLambaAnlatildi?null:'l02'):'l03'
    if(tek)tekLambaAnlatildi=true
    await yanlis(x,async()=>{
      await git()
      if(uzun){
        const ayrilan=parca('lokum-omuz-0',...kapiYeri(),16,23)
        k.firstChild.hidden=true
        await yolAl(ayrilan,9,83,omuzAdim)
        ayrilan.remove()
      }else await k.animate([{transform:'translateY(0)'},{transform:'translateY(-18%) rotate(9deg)'},{transform:'none'}],{duration:450}).finished
      k.hidden=true
      const dusen=parca('kino2-1',...kapiYeri(),17,28)
      await kaydir(dusen);dusen.remove()
      // Sözü iki lamba da görünürken, tek Kino yeniden kendi yerindeyken ver.
      konum(k,22,zemin)
      k.hidden=false;k.firstChild.hidden=false
    },soz,()=>[$('lambalar').children[renk==='kK'?1:0],cim.firstChild])
  }
}
async function kacak(){
  const beklenen=new Set(kacaklar(b))
  veri.duzen='kacak'
  cam.replaceChildren();cim.replaceChildren()
  if(no!==6){
    await soyle(no===5?'e01':'l06')
    hedef('+zipzip-uyur')
    zip.style.left='22%'
    lambalar()
    const [x,y]=nokta($('tokmak'),.82,.52)
    const lok=parca('+lokum-acar',x+9,y+13,21,28)
    const r=lok.getBoundingClientRect()
    const w=Math.min(r.width,r.height*328/420)
    konum(lok,x+(.5-21/328)*w*100/innerWidth,y+(1-211/420)*w*420/328*100/innerHeight)
    let soz
    for(const [i,kod] of [...b.ic,...b.dis].entries()){
      const e=await yaklas(kod)
      // İlk konuğu sessizce geçir. İkinci girerken "Geç", üçüncüde
      // "Sen de geç", ilk kayanın sıçrayışında "Sen kay!" duyulur.
      if(i===1)soz=bekle(630).then(()=>soyle('e02'))
      if(i<3)await al(e,kod)
      else {await kaydir(e,kod);e.remove();yer(kod,true)}
    }
    await soz
    goster(lok,'+lokum-mahcup')
    await soyle('e03')
    cam.replaceChildren();cim.replaceChildren()
  }
  const liste=[...b.ic.map(x=>yer(x,false,true)),...b.dis.map(x=>yer(x,true,true))]
  if(no===6)void soyle('e05')
  const etkin=()=>liste.filter(x=>!x.dataset.bulundu)
  while(beklenen.size){
    const {d,kod}=await secim('kacak',etkin(),no===6?'e05':'e03',[...beklenen][0])
    const dis=d.parentElement===cim
    const start=nokta(d)
    if(!beklenen.has(kod)){
      await yanlis(kod,async()=>{
        d.style.visibility='hidden'
        const e=await yaklas(kod,start)
        if(dis){
          if(no!==6)await ac()
          const [x,y]=nokta(cam)
          await yolAl(e,x,y,adim(kod.slice(0,2),5),3,.55)
          if(no===6){
            const araba=cam.querySelector('[data-kod$="o"]'),ayi=cam.querySelector('[data-kod$="a"]')
            const ortaya=(nesne,yan)=>nesne.animate([{transform:'none'},{transform:'translateX('+(x-nokta(nesne)[0]+yan)+'vw)',offset:.42},{transform:'translateX('+(x-nokta(nesne)[0]+yan)+'vw)',offset:.66},{transform:'none'}],{duration:930}).finished
            e.style.scale='.55'
            await Promise.all([ortaya(araba,3),ortaya(e,-3),ayi.animate([{transform:'none'},{transform:'translate('+(x-nokta(ayi)[0])+'vw,-70%)'},{transform:'none'}],{duration:930}).finished])
          }else {zipla(cam.firstChild);zipla(cam.lastChild)}
          kapat()
        }else await kaydir(e,kod)
        await bekle(290)
        e.style.scale=''
        await yolAl(e,...start,adim(kod.slice(0,2)),4)
        e.remove();d.style.visibility=''
        if(no===9&&beklenen.size){
          const ayici=[...beklenen].find(x=>x==='sa')
          if(ayici){
            lambalar(ayici)
            const ay=liste.find(x=>x.dataset.kod===ayici)
            const diger=liste.find(x=>x.dataset.kod.endsWith('aB'))
            const saklan=ay.animate([{transform:'none'},{transform:'translate('+(nokta(diger)[0]-nokta(ay)[0]+1)+'vw,-13%)',offset:.35},{transform:'translate('+(nokta(diger)[0]-nokta(ay)[0]+1)+'vw,-13%)',offset:.77},{transform:'none'}],{duration:1150})
            diger.parentElement.style.zIndex=10
            await Promise.all([parlat(ay,$('lambalar').firstChild),saklan.finished])
            diger.parentElement.style.zIndex=''
            lambalar()
          }
        }
      },'e06',()=>[d,etkin().find(x=>beklenen.has(x.dataset.kod))])
      continue
    }
    beklenen.delete(kod);d.dataset.bulundu='1'
    if(dis)d.remove();else d.parentElement.remove()
    cimDiz()
    const e=await yaklas(kod,start)
    if(dis)await al(e,kod)
    else {await kaydir(e,kod);e.remove();yer(kod,true)}
    const ipucuSozu=kacakIpucu(b,beklenen)
    if(no===5&&ipucuSozu==='e04'){
      hedef(8);zipla(zip)
      zipla(liste.find(x=>beklenen.has(x.dataset.kod))?.firstChild)
      efekt('sicrama')
    }
    if(ipucuSozu)await soyle(ipucuSozu)
  }
  saka.replaceChildren();zip.style.left='';hedef(0)
  if(no===6)await kaybet('so',[13,98])
  cim.replaceChildren()
  if(no===9){
    await ac()
    const p=yer('kt',false,false,'selam-0')
    const lok=yer('mt',false,false,'+lokum-acar')
    p.animate([{transform:'translateY(110%)'},{transform:'none'}],{duration:560})
    lok.animate([{transform:'translateX(36%)'},{transform:'none'}],{duration:560})
    await kareler(selam.length,i=>goster(p,selam[i]));kapat()
  }else await basari('st')
}

function guncelle(kod){
  if(no===10)renkli(kod)
  else delik(kod)
}
async function siradaki(kod,uygun,bas,son,ornek=false,sonKino=false){
  const kino=kovali(kod)||sonKino
  const e=kino?hazirKino(kod,bas):await yaklas(kod,bas)
  if(kino)await yurut(e,kod)
  if(no!==10){
    await Promise.all([parlat(e,$('delik')),ornek?soyle(!uygun?'s07':kod[0]===son[0]?'s05':'s06'):null])
  }
  if(uygun){
    await al(e,kod,kino)
    if(!sonKino)guncelle(kod)
    return
  }
  if(sonKino){
    goster(e,'+fermuar');await soyle('s09');await bekle(590)
  }else{
    if(no===10){
      e.style.visibility='hidden';zip.hidden=false;hedef('+zipzip-arar')
      const goz=new Image()
      goz.src='/assets/alfabe/harf-yuzu/goz-acik.webp';goz.alt='';saka.append(goz)
      obje(goz,kapiYeri()[0],kapiYeri()[1]-11,7,9)
      await goz.animate([{transform:'none'},{transform:'scaleY(.05)'},{transform:'none'}],{duration:380,iterations:2}).finished
      goz.remove();e.style.visibility='';zip.hidden=!ornek;hedef(0)
    }else{
      await $('delik').animate([{transform:'none'},{transform:'scaleY(.08)'},{transform:'none'}],{duration:540}).finished
    }
    if(kino)goster(e,'kino2-1')
    await kaydir(e,kino?null:kod)
  }
  e.remove()
}
async function dizme(){
  veri.phase='goster'
  let son=no===11?'ka':b.son
  guncelle(son)
  if(no!==12)await soyle(no===10?'s01':'s04')
  for(const kod of b.goster){
    const uygun=uyar(no,kod,son)
    await siradaki(kod,uygun,[-5,94],son,true)
    if(uygun)son=kod
  }
  cam.replaceChildren();guncelle(b.son);hedef(0)
  veri.duzen='sira'
  const sabit=no===12
  const n=b.sec.length,adet=n+Number(sabit),aralik=Math.min(17,72/adet)
  const yerX=i=>39+(i-(adet-1)/2)*aralik
  const dizi=Array(n).fill(null)
  const kutu=karistir(b.sec)
  // Oyuncaklar başlangıçta sahnenin solundadır. Boşalan yerler hep aynı sırada kalır.
  const raflar=[0,1].map(i=>{
    const r=new Image()
    r.src='/assets/matematik/hat3/tahta-plank.webp';r.alt='';panel.append(r)
    r.className='raf'
    return obje(r,i?(n===5?11:6):16,i?48:72,i?(n===5?21:11):31,3.2)
  })
  const oyuncular=kutu.map((kod,i)=>{
    const x=6+(i%3)*10
    const d=buton(sira,kod,ad(kod),kovali(kod)?giy(kod):dur(kod),x,i<3?70:46,9.3,20)
    return {kod,d,x,y:i<3?70:46}
  })
  const bul=x=>oyuncular.find(o=>o.kod===x)
  const tabanlar=Array.from({length:adet},(_,i)=>{
    const kilit=sabit&&i===n
    const t=parca(kilit?'+kilitli':'+taban',yerX(i),98,aralik*.94,7.5,panel)
    t.classList.add('yuva')
    if(kilit)parca('+sa-2',yerX(i),94,aralik,24,panel)
    return t
  })
  const kol=buton(panel,'kol','Sırayı yürüt','+kol',89,99,12,16.5)
  kol.id='kol'
  const guncel=()=>{
    veri.dizi=dizi.map(x=>x||'-').join(',')
    raflar.forEach((raf,i)=>raf.hidden=!oyuncular.some((o,j)=>Number(j>=3)===i&&!dizi.includes(o.kod)))
  }
  guncel()
  await soyle(sabit?'s08':'s02')
  await soyle('s11')
  while(true){
    const secenek=oyuncular.map(o=>o.d)
    if(dizi.every(Boolean))secenek.push(kol)
    const {kod,d}=await secim('sira',secenek,'s11',ipucu?oner(b,dizi):null)
    if(kod!=='kol'){
      const i=dizi.indexOf(kod),cikar=i!==-1,j=cikar?i:dizi.indexOf(null)
      const p=bul(kod)
      dizi[j]=cikar?null:kod
      const once=nokta(d)
      obje(d,cikar?p.x:yerX(j),cikar?p.y:94,cikar?9.3:aralik*.9,cikar?20:21)
      const sonra=nokta(d)
      d.animate([{transform:'translate('+(once[0]-sonra[0])+'vw,'+(once[1]-sonra[1])+'dvh)'},{transform:'none'}],{duration:210,easing:'ease-out'})
      d.setAttribute('aria-pressed',String(!cikar))
      d.ariaLabel=ad(kod)+(cikar?' sıraya al':' sıradan çıkar')
      guncel();await bekle(218)
      continue
    }
    cekis++;veri.cekis=String(cekis);veri.phase='yuru'
    kol.classList.add('cek');efekt('gicir');await bekle(290)
    kol.classList.remove('cek')
    const sonuc=yuru(b,dizi)
    const kimlik=dizi.join(',')
    const sonuncu=sonuc.kayan==='sa'&&sabit
    const oynat=async()=>{
      zip.hidden=true
      let son=b.son
      for(const [i,x] of (sabit?[...dizi,'sa']:dizi).entries()){
        const kino=i===n
        const dug=kino?tabanlar[n].nextElementSibling:bul(x).d
        const bas=nokta(dug)
        dug.hidden=true
        if(kino)tabanlar[n].hidden=true
        const gir=uyar(no,x,son)
        await siradaki(x,gir,bas,son,false,kino)
        if(!gir)break
        son=x
      }
      if(sonuc.kayan){
        await bekle(320)
        cam.replaceChildren();guncelle(b.son)
        for(const p of oyuncular){
          p.d.hidden=false
          zipla(p.d.firstChild)
        }
        if(sabit){tabanlar[n].hidden=false;tabanlar[n].nextElementSibling.hidden=false}
        zip.hidden=false;hedef(0)
      }
    }
    if(!sonuc.kayan){
      await oynat()
      if(sabit)await soyle('s10')
      return
    }
    veri.kayan=sonuc.kayan
    await yanlis(kimlik,oynat,sonuncu?null:'s03',()=>{
      const x=sonuc.kayan
      const benzer=oyuncular.filter(p=>p.kod===x||uyar(11,p.kod,x)&&no!==10||no===10&&p.kod[0]===x[0])
      return [...benzer.map(p=>p.d),sonuncu?tabanlar[n].nextElementSibling:null]
    })
  }
}

async function bitir(){
  veri.phase='sonuc';veri.hazir='0'
  panel.replaceChildren();sira.replaceChildren()
  zip.hidden=false
  tepki++;alkis(zip)
  await soyle(b.soz)
  await soyle(no===12?'f01':'d07')
  kayit=ilerle(b,hata,cekis)
  yaz(kayit)
  veri.phase='ended';$('son').hidden=false
  dinlemeAcik(true)
}
async function basla(){
  $('son').hidden=true
  veri.phase='basla'
  dinlemeAcik(false)
  await sozSonu()
  const once=no
  no=kayit.bolum+1
  b=es(no,kayit.es);b.donus=kayit.tur
  hata=cekis=0;onceki=null;ipucu=false
  Object.assign(veri,{bolum:no,es:kayit.es,hazir:0,phase:'basla',hata:0,cekis:0,duzen:'',kayan:'',dizi:''})
  for(const yer of [cam,cim,sira,saka,panel]){yer.replaceChildren();yer.hidden=false}
  zip.hidden=false;zip.style.left='';hedef(10);kapat();renkli();delik();lambalar()
  // Isınma yalnız bu bölümde kullanılabilecek hareketlere ayrılır.
  const dosyalar=new Set(['omuz','kovak','kovam','kovas','kino2-0','kino2-1','kino2-3',...adim('z',12),...adim('kino-adim'),...kayis,...omuzAdim,...selam])
  for(const x of [...b.goster,...b.dene,...b.ic,...b.dis,...b.sec,'mt','kt','st']){
    if(kovali(x))adim(kovaAd(x[0])+'-adim').forEach(a=>dosyalar.add(a))
    else if(/^[kms][ato]/.test(x))adim(x.slice(0,2),12).forEach(a=>dosyalar.add(a))
  }
  for(const n of dosyalar)new Image().src=kaynak(n)
  for(const url of Object.values(cizimler))new Image().src=url
  if(once&&Math.floor((once-1)/3)!==Math.floor((no-1)/3)){
    veri.phase='gecis'
    const bas=performance.now()
    if(no>=10){renkli('k');await bekle(750);renkli('s');await bekle(750);renkli('m')}
    else if(no>=7){lambalar('ka');await bekle(740);lambalar('kaB');await bekle(760);lambalar()}
    else {hedef('+zipzip-uyur');await bekle(1300);hedef(11)}
    await bekle(Math.max(0,3000-(performance.now()-bas)))
  }
  if(no<=2)await giris()
  if(no===7)await soyle('l01')
  if(b.tur==='sira')await dizme()
  else {
    if(no!==6)await sorustur()
    if(b.tur==='kacak')await kacak()
    else if(b.tur==='kur')await kur()
    else await kilik()
  }
  await bitir()
}
kalip(()=>hazir?hatirlat:null)
$('ileri').onclick=()=>{if(veri.phase==='ended')void basla()}
void basla()
