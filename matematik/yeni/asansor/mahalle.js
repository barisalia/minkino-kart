import {$,hint,stopHint,play,picture,sleep,px,big} from '../kalip.js'
import {siparis,uygun,yakin,program,rota} from './siparis.mjs'

const kilit='/assets/ortak/dugme/kilit.webp'
const oynat='/assets/ortak/dugme/oynat.webp'
const aciklama=[
 ['Kutudaki eşyayı kapıda bul.','İki kapı aynı. Ok hangi yönde?'],
 ['İki kutuda toplam üç benek olsun.','İki kutuda toplam sekiz benek olsun.'],
 ['Önce alt kattaki paketi bırak.','En kısa yol için önce hangi kat?'],
 ['Kilitli katın üzerinden atla.','Kilitli katlarda durmadan çık.'],
 ['Yolu dene. Bir oku çevir.','Tek oku düzelt. Sırayla uğra.'],
 ['İki paketi bırakıp 1’e dön.','En kısa yoldan dağıt, 1’e dön.']
]
export function temizle(){
 $('teslim')?.remove()
 for(const i of document.querySelectorAll('.kat-not'))i.remove()
}
export function mahalle({no,game,kayit,marks,digit,sign,key,arrows,dots,pose,kat,git,bitir,yanlis,sakla}){
 const c=siparis(no,big,game)
 const v=$('sahne').dataset, panel=$('dugmeler'), etiket=$('etiket')
 const baslik=document.createElement('section')
 baslik.id='teslim'
 $('sahne').append(baslik)
 const hareket=c.adim.length>0
 const veri=kayit?.is
 let kalan=c.adres.slice(),sayi=0,degisen=-1,denendi=false,mesgul=false,el
 if(veri&&uygun(c,veri.kat)&&Number.isInteger(veri.kat)&&Array.isArray(veri.kalan)&&c.adres.filter(k=>veri.kalan.includes(k)).join()===veri.kalan.join()){
  kalan=c.adres.filter(k=>veri.kalan.includes(k))
  kat(veri.kat)
  sayi=Number.isInteger(veri.sayi)?veri.sayi:0
  if(c.plan){
   denendi=!!veri.denendi
   if(Number.isInteger(veri.degisen)&&c.plan[veri.degisen])degisen=veri.degisen
  }
 }else kat(c.start)
 const enAz=hareket?rota(c,c.start,c.adres).length:0
 const kisi=k=>picture(marks[(k-1)%marks.length])
 const yer=()=>+v.floor
 const notlar=[]
 for(let i=1;i<=c.kat;i++){
  const not=document.createElement('span')
  not.className='kat-not'
  not.style.top=px(950-(i-.5)*950/c.kat)
  if(c.kapali.includes(i))not.append(picture(kilit))
  else not.append(...digit(i))
  $('bina').append(not)
  notlar.push(not)
 }
 function kaydet(){
  sakla({game,is:{kat:yer(),kalan,sayi,degisen,denendi}})
 }
 function goster(){
  if(mesgul||!el?.isConnected)return
  stopHint()
  void $('el').offsetWidth
  hint(()=>({el,at:.58}),0)
 }
 function kilitle(){
  mesgul=true
  stopHint()
  v.phase='fly'
  for(const b of panel.querySelectorAll('button'))b.disabled=true
 }
 function bilgi(){
  const yazi=document.createElement('strong')
  yazi.textContent=aciklama[no-7][Number(big)]
  baslik.replaceChildren(yazi)
  const liste=document.createElement('span')
  if(no===8)liste.append(...digit(c.adres[0]))
  else if(no!==7){
   for(const k of c.adres){
    const e=document.createElement('span')
    if(!kalan.includes(k))e.style.opacity='.24'
    e.append(kisi(k),...digit(k))
    liste.append(e)
   }
   if(no===12){
    if(big)liste.append(sayi+' / '+enAz)
   }
  }
  baslik.append(liste)
  notlar.forEach((n,i)=>n.classList.toggle('durak',kalan.includes(i+1)&&no>=9))
 }
 function kur(){
  mesgul=false
  pose(0)
  const k=yer()
  const hedef=kalan[0]??1
  v.goal=String(hedef)
  v.kalan=kalan.join()
  v.phase='choose'
  $('dinle').hidden=false
  etiket.replaceChildren(...digit(hedef))
  bilgi()
  panel.replaceChildren()
  el=null
  const tus=(icerik,isim,sec,x,y,cap,dogru)=>{
   const b=key(icerik,isim,async()=>{
    if(mesgul)return
    kilitle()
    v.outcome=''
    play('kol',1.25)
    await sec(b)
   },x,y,cap)
   panel.append(b)
   if(dogru)el=b
   return b
  }
  if(no===7||no===9){
   const secimler=no===7?[hedef]:yakin(k,kalan)
   if(no===7)etiket.replaceChildren(kisi(hedef),...big?[sign(hedef>c.start?'yukari-1':'asagi-1')]:[])
   else etiket.replaceChildren(...kalan.map(kisi))
   for(let n=c.kat;n>=1;n--){
    const i=c.kat-n
    tus(digit(n),n+'. kat',async b=>{
     if(!secimler.includes(n)){
      if(no===9)return salla(b)
      await git(n)
      return yanlis(c.start,kur)
     }
     await git(n)
     kalan=kalan.filter(x=>x!==n)
     if(!kalan.length)return bitir()
     play('zil')
     await sleep(450)
     kur()
    },big?(n>5?172:14):86,14+i%5*160,big?143:156,secimler.includes(n)&&!el)
   }
  }else if(no===8){
   etiket.replaceChildren(dots(c.ilk,'mavi'),dots(0,'turuncu'))
   const adet=big?5:3
   for(let i=0;i<adet;i++){
    const n=adet-i
    tus(digit(n),n+' benek',async b=>{
     etiket.lastChild.replaceWith(dots(n,'turuncu'))
     await sleep(660)
     if(n+c.ilk!==hedef)return salla(b)
     await git(hedef)
     return bitir()
    },big?85:72,big?12+i*159:50+i*265,big?154:186,n+c.ilk===hedef)
   }
  }else if(no===11){
   const dogru=c.plan.findIndex((_,i)=>program(c,i).tam)
   c.plan.forEach((d,i)=>{
    const o=i===degisen?-d:d
    const b=tus([arrows(Math.abs(o),o>0?'yukari':'asagi')],(i+1)+'. ok '+o,()=>{
     degisen=degisen===i?-1:i
     kur()
    },86,12+i*(big?154:245),big?148:184,denendi&&degisen!==dogru&&i===dogru)
    b.disabled=!denendi
    b.setAttribute('aria-pressed',String(i===degisen))
   })
   tus([picture(oynat)],'Yolu dene',dene,86,big?643:557,152,!denendi||degisen===dogru)
  }else{
   const yol=rota(c,k,kalan)
   etiket.replaceChildren(...(no===12&&!big&&kalan.length?kalan.map(kisi):digit(hedef)))
   c.adim.forEach((d,i)=>{
    const b=tus([arrows(Math.abs(d),d>0?'yukari':'asagi')],Math.abs(d)+(d>0?' kat çık':' kat in'),async b=>{
     if(!uygun(c,k+d))return salla(b)
     await git(k+d)
     sayi++
     if(kalan.includes(k+d)){
      kalan=kalan.filter(n=>n!==k+d)
      play('zil')
      bilgi()
      await sleep(360)
     }
     if(!kalan.length&&(no===10||yer()===1))return bitir()
     kur()
    },76,20+i*198,177,d===yol[0])
    b.disabled=k+d<1||k+d>c.kat
   })
  }
  kaydet()
  hint(()=>({el,at:.58}),big?.5:.7)
 }
 async function salla(b){
  v.outcome='yeniden'
  play('yay')
  await b.animate([{translate:'0 0'},{translate:'-12px 0'},{translate:'12px 0'},{translate:'0 0'}],{duration:270,iterations:2}).finished
  kur()
 }
 async function dene(b){
  denendi=true
  const {yol,tam}=program(c,degisen)
  let sira=0
  for(const [i,n] of yol.entries()){
   const t=panel.children[i]
   t.classList.add('simdi')
   await git(n)
   if(n===c.adres[sira]){
    play('zil')
    sira++
    kalan=c.adres.slice(sira)
    bilgi()
   }
   await sleep(240)
   t.classList.remove('simdi')
  }
  if(tam)return bitir()
  await sleep(360)
  kalan=c.adres.slice()
  await git(c.start,true)
  await salla(b)
 }
 kur()
 return goster
}
