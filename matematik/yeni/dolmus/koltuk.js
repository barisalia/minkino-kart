import {$,touch,px,play,stopHint,sleep} from '../kalip.js'
import {koltuk,takas,siraBul} from './hatlar.mjs'

export function oturt({no,big,art,names,cord,soyle,goster,ip,bitir,wait}){
 const plan=koltuk(no,big)
 const cam=$('onde'),v=$('sahne').dataset
 let a=plan.dizi,sec=null,kilit=false
 const dugmeler=[]
 function kapat(){
  goster(null)
  stopHint()
  kilit=true
  for(const b of [...dugmeler,cord])b.disabled=true
 }
 const resim=ad=>art+(ad?ad==='mila'?'mila-alkis-0':ad+'-cam':'perde-0')+'.webp'
 function kur(){
  v.phase='koltuk'
  v.duzen=a.join(',')
  v.secili=sec??''
  kilit=false
  cord.disabled=false
  for(const [i,b] of dugmeler.entries()){
   const ad=a[i]
   b.classList.toggle('bos',!ad)
   b.ariaLabel=names[ad]||'Boş cam'
   for(const im of b.querySelectorAll('img'))im.src=resim(ad)
   b.setAttribute('aria-pressed',String(sec===i))
   b.disabled=!ad&&sec==null
  }
  const [i,j]=siraBul(a,plan.uygun,sec)
  goster(i==null?cord:dugmeler[sec==null?i:j])
 }
 async function secim(i){
  if(kilit)return
  play('tak')
  if(sec==null||sec===i){
   sec=sec===i?null:i
   return kur()
  }
  kapat()
  const j=sec
  sec=null
  const git=(u,t)=>dugmeler[u].animate([{translate:'0 0'},{translate:px((t-u)*146)+' '+px(u<t?125:-58)},{translate:px((t-u)*292)+' 0'}],{duration:430,easing:'ease-in-out'}).finished
  await Promise.all([git(j,i),a[i]?git(i,j):null])
  a=takas(a,i,j)
  v.outcome=''
  kur()
 }
 for(let i=0;i<4;i++){
  const b=touch(resim(a[i]),'',()=>secim(i))
  b.className='sandalye'
  b.setAttribute('aria-describedby','anlat')
  b.style.left=px(80+292*i)
  cam.append(b)
  dugmeler.push(b)
 }
 if(plan.bekle)wait(plan.bekle)
 cord.setAttribute('aria-describedby','anlat')
 ip(async()=>{
  kapat()
  sec=null
  if(!plan.uygun(a)){
   v.outcome='yer'
   play('kikir')
   const b=dugmeler[siraBul(a,plan.uygun)[0]]
   soyle(plan.mesaj)
   await b.animate([{rotate:'0deg'},{rotate:'-10deg'},{rotate:'10deg'},{rotate:'0deg'}],{duration:320,iterations:2}).finished
   kur()
   return
  }
  v.outcome='tam'
  play('zil')
  await sleep(240)
  cord.removeAttribute('aria-describedby')
  for(const b of dugmeler)b.remove()
  await bitir(a)
 })
 soyle(plan.mesaj)
 kur()
}
