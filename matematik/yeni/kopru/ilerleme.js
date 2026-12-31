import {$,big,en,play,stopHint,touch} from '../kalip.js'
const key='minkino-yeni-matematik-bolum'
function oku(){
 try{
  const kayit=JSON.parse(localStorage.getItem(key))
  if(kayit&&typeof kayit==='object'&&!Array.isArray(kayit))return kayit
 }catch{}
 return {}
}
export function ilerleme(ad,baslat,son){
 if(en)return
 let no,acik=oku()[ad]?.bolum
 if(!Number.isInteger(acik)||acik<1||acik>12)acik=big?4:1
 const geri=touch('/assets/ortak/dugme/onceki.webp','Önceki bölüm',()=>sec(no-1))
 const ileri=touch('/assets/ortak/dugme/ileri.webp','Sıradaki bölüm',()=>sec(no===son?1:no+1))
 const nav=$('son')
 nav.style.gap='min(3vw,32px)'
 nav.prepend(geri)
 nav.append(ileri)
 let bekle=false,cikti=false
 addEventListener('pagehide',()=>{cikti=true})
 addEventListener('pageshow',()=>{cikti=false})
 function sec(i){
  if(cikti||bekle)return
  bekle=true
  nav.hidden=true
  stopHint()
  no=i
  $('sahne').dataset.bolum=no
  baslat(i)
 }
 function bitir(){
  if(cikti||!bekle)return
  const eski=oku()
  const diger=eski[ad]?.bolum
  acik=Math.max(acik,Math.min(son,no+1),Number.isInteger(diger)&&diger<=12?diger:1)
  try{localStorage.setItem(key,JSON.stringify({...eski,[ad]:{bolum:acik}}))}catch{}
  stopHint()
  $('sahne').dataset.phase='ended'
  $('dinle').hidden=true
  play('zil')
  geri.hidden=no===1
  ileri.ariaLabel=no===son?'İlk bölüm':'Sonraki bölüm'
  nav.hidden=false
  bekle=false
 }
 $('tekrar').onclick=()=>sec(no)
 return {bitir,basla:()=>sec(Math.min(son,acik))}
}
