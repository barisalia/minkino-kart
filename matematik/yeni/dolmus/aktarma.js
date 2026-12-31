import {$,stopHint,play,picture,touch,sleep,scale,px,finish,spoken} from '../kalip.js'
import * as uc from './duraklar.mjs'
import {kurallar} from './hatlar.mjs'

// İki araç da aynı onaylı gövde, teker, kapı ve ip parçalarını kullanır.
// İkinci araç durakta park halinde. Şoför yalnız kendi aracında görünür.
export function aktarma({yer,buyuk,art,names,friend,walk,act,steps,look,soyle,aktarimEli,kaydet,hat,sonraki,no}){
 const {durum,tasi,oner}=hat?kurallar(hat):uc
 const sahne=$('sahne'),veri=sahne.dataset
 const alan=document.createElement('div')
 alan.id='aktarma'
 sahne.insertBefore(alan,$('el'))
 $('dolmus').hidden=true
 const kiyi=picture(new URL('./kiyi.webp',import.meta.url).href)
 kiyi.id='kiyi'
 alan.before(kiyi)
 const araclar=[0,1].map(k=>{
  const govde=document.createElement('div')
  govde.className='hat-arac'
  const kat=(ad,sinif)=>picture(art+ad+'.webp',sinif)
  const ic=kat('ic','hat-kat'),cam=document.createElement('div')
  cam.className='hat-kat'
  govde.append(ic,cam)
  const surucu=kat('kino-sur','hat-surucu')
  if(!k)govde.append(surucu)
  govde.append(kat('direksiyon','hat-kat'))
  for(let i=0;i<4;i++){
   const perde=kat(i>=(hat?.sinir[k]??4)?'perde-2':'perde-0','perde')
   perde.style.left=px(80+292*i)
   govde.append(perde)
  }
  const ad=k?'Sağ':'Sol'
  const kapi=touch(art+'kapi.webp',ad+' kapı',()=>{if(secili)aktar(secili,k)})
  kapi.className='hat-kapi'
  const ip=touch(art+'ip.webp',ad+' ipi çek',()=>dene(k))
  ip.className='hat-ip'
  govde.append(kat('govde','hat-kat'),kat('teker','teker arka'),kat('teker','teker on'),kapi,ip)
  alan.append(govde)
  return {govde,cam,kapi,ip,surucu}
 })
 const yol=new Map(),camlar=new Map()
 let secili=null,mesgul=true,parmak=null,ipucu
 const kapat=()=>{
  clearTimeout(ipucu)
  mesgul=true
  aktarimEli(null)
  stopHint()
  for(const b of alan.querySelectorAll('button'))b.disabled=true
 }
 const yonerge=()=>hat?.mesaj??(buyuk?(yol.size?'d07':'d08'):'d06')
 function kur(tepki){
  clearTimeout(ipucu)
  const {grup,sonuc}=durum(yer)
  veri.sol=grup[0].join(',')
  veri.sag=grup[1].join(',')
  veri.bekleyen=grup[2].join(',')
  veri.yolcu=grup[0].length+grup[1].length
  veri.phase='paylas'
  veri.secili=secili||''
  mesgul=false
  for(const [k,a] of araclar.entries()){
   a.ip.disabled=false
   a.kapi.disabled=!secili
   a.govde.dataset.dolu=grup[k].length
  }
  for(const b of camlar.values())b.disabled=false
  for(const [ad,b] of yol){
   b.disabled=false
   b.setAttribute('aria-pressed',String(ad===secili))
   look(b,ad+'-'+(ad===secili?'tut':'dur'))
  }
  const adim=sonuc==='tam'?null:oner(yer,secili)
  const el=sonuc==='tam'?araclar[0].ip:secili?araclar[adim.k].kapi:yol.get(adim.ad)||camlar.get(adim.ad)
  const soz=tepki??(sonuc==='tam'?null:secili?'d09':yonerge())
  aktarimEli(el,soz,buyuk?.38:.62)
  // İpucu ancak hâlâ aynı karar bekleniyorsa ve önceki söz bitmişse verilir.
  const yardim=hat?null:sonuc==='denge'?'d14':buyuk&&sonuc==='bekleyen'&&!secili?'d08':null
  if(yardim)ipucu=setTimeout(async()=>{
   const gecerli=ipucu
   await spoken(6500)
   if(gecerli===ipucu&&!mesgul&&!parmak&&alan.isConnected)soyle(yardim)
  },buyuk?5100:3400)
 }
 function yerlestir(){
  camlar.clear()
  for(const [k,grup] of durum(yer).grup.slice(0,2).entries()){
   const a=araclar[k]
   a.cam.replaceChildren()
   grup.forEach((ad,i)=>{
    const b=touch(art+(ad==='mila'?'mila-alkis-0':ad+'-cam')+'.webp',names[ad]+' diğer dolmuşa',()=>aktar(ad,1-k))
    b.className='hat-yolcu'
    b.dataset.ad=ad
    b.style.left=px(83+292*i)
    camlar.set(ad,b)
    a.cam.append(b)
   })
  }
 }
 function kipirda(k){
  return araclar[k].govde.animate([{translate:'0 0'},{translate:'0 20px',rotate:'1.5deg'},{translate:'0 -11px',rotate:'-1deg'},{translate:'0 0',rotate:'0deg'}],{duration:540}).finished
 }
 function seslik(ad){
  const b=camlar.get(ad)
  look(b,ad+'-sark')
  return b.animate([{translate:'0 0'},{translate:'0 -25px'},{translate:'0 0'}],{duration:340,iterations:2}).finished.then(()=>look(b,ad==='mila'?'mila-alkis-0':ad+'-cam'))
 }
 async function dene(k){
  if(mesgul||parmak)return
  kapat()
  play('kol',1.2)
  await araclar[k].ip.animate([{translate:'0 0'},{translate:'0 60px'},{translate:'0 0'}],300).finished
  const {grup,sonuc}=durum(yer)
  veri.outcome=sonuc
  veri.ilk??=sonuc
  if(sonuc==='tam'){
   soyle('d13')
   lookSurucu('gul')
   play('zil')
   await Promise.all([kipirda(0),kipirda(1)])
   await spoken(5000)
   if(sonraki)await sonraki(yer)
   else finish()
   return
  }
  play('kikir')
  if(sonuc==='bekleyen'){
   soyle('d12')
   const b=yol.values().next().value
   await act(b,steps(b.friend),[{translate:'0 0'},{translate:'0 -52px'},{translate:'0 0'}],{rest:b.friend+'-dur'})
  }else if(hat){
   soyle(hat.mesaj)
   const ad=oner(yer).ad
   await Promise.all([kipirda(yer[ad]),seslik(ad)])
  }else if(sonuc==='ayri'){
   soyle('d08')
   await Promise.all(['mino','lokum'].map(seslik))
  }else{
   soyle('d11')
   const taraf=grup[0].length>grup[1].length?0:1
   await Promise.all([kipirda(taraf),seslik(grup[taraf].at(-1))])
  }
  kur()
 }
 function lookSurucu(poz){araclar[0].surucu.src=art+'kino-'+poz+'.webp'}
 async function aktar(ad,k){
  if(mesgul||parmak)return
  kapat()
  const yeni=tasi(yer,ad,k)
  const once=yer[ad]
  if(yeni===yer){
   veri.outcome='dolu'
   play('yay')
   soyle('d10')
   lookSurucu('gul')
   await kipirda(k)
   lookSurucu('sur')
   kur('d10')
   return
  }
  veri.phase='aktar'
  const b=yol.get(ad)||friend(ad)
  b.disabled=true
  alan.append(b)
  const nokta=i=>esik(araclar[i].kapi)
  const [x,y]=nokta(k)
  if(once<2){
   camlar.get(ad).hidden=true
   araclar[once].kapi.hidden=true
   const [sx,sy]=esik(araclar[once].govde)
   b.style.left=px(sx)
   b.style.top=px(sy)
   b.style.scale='.48'
  }
  secili=null
  yol.delete(ad)
  const dx=x-parseFloat(getComputedStyle(b).left)
  const dy=y-parseFloat(getComputedStyle(b).top)
  const gecis=once<2
  const hareket=gecis?[{translate:'0 0',scale:.48},{translate:px(dx*.25)+' '+px(dy*.25+72),scale:.66},{translate:px(dx*.75)+' '+px(dy*.75+72),scale:.66},{translate:px(dx)+' '+px(dy),scale:.48}]:
   [{translate:'0 0',scale:.79},{translate:px(dx*.6)+' '+px(dy*.4),scale:.69},{translate:px(dx)+' '+px(dy),scale:.48}]
  play('tak')
  araclar[k].kapi.hidden=true
  await act(b,steps(ad),hareket,{left:dx<0,repeat:1,hold:true})
  b.remove()
  for(const a of araclar)a.kapi.hidden=false
  yer=yeni
  kaydet(yer)
  yerlestir()
  camlar.get(ad).animate([{translate:'0 55px'},{translate:'0 -12px'},{translate:'0 0'}],260)
  play('pat2')
  if(hat)soyle(hat.mesaj)
  else if(once===2&&!yol.size&&buyuk)soyle('d08')
  kur()
 }
 function sec(ad){
  if(mesgul||parmak)return
  secili=secili===ad?null:ad
  play('tak')
  if(secili)soyle('d09')
  kur()
 }
 function bagla(b,ad){
  b.onclick=()=>sec(ad)
  let bas
  b.onpointerdown=e=>{
   if(mesgul||parmak||!e.isPrimary)return
   try{b.setPointerCapture(e.pointerId)}catch{return}
   parmak=b
   aktarimEli(null)
   bas=[e.clientX,e.clientY]
   stopHint()
  }
  b.onpointermove=e=>{
   if(parmak!==b||!b.hasPointerCapture(e.pointerId))return
   b.style.translate=px((e.clientX-bas[0])/scale)+' '+px((e.clientY-bas[1])/scale)
  }
  function birak(e){
   if(parmak!==b)return
   parmak=null
   b.style.translate=''
   if(e.type==='pointerup'&&Math.hypot(e.clientX-bas[0],e.clientY-bas[1])>12){
    const k=araclar.findIndex(a=>{
     const r=a.govde.getBoundingClientRect()
     return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom
    })
    if(k>=0)return aktar(ad,k)
   }
   kur()
  }
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=birak
 }
 yerlestir()
 if(no===11){
  for(let i=0;i<14;i++){
   const damla=picture('/assets/etkinlik/cadir/damla.webp','yagmur')
   damla.style.left=px(i*119)
   alan.append(damla)
   damla.animate([{translate:'0 -35px',opacity:0},{opacity:1,offset:.2},{translate:'-50px 500px',opacity:0}],{duration:910+i%4*95,delay:i*103,iterations:Infinity})
  }
 }
 const bekleyen=durum(yer).grup[2]
 bekleyen.forEach((ad,i)=>{
  const b=friend(ad)
  alan.append(b)
  b.disabled=true
  const alt=i===2||bekleyen.length===1
  b.style.setProperty('--genis',px(635+(i-(bekleyen.length-1)/2)*320))
  b.style.setProperty('--x',px(alt?116:1020+i*230))
  b.style.setProperty('--y',px(alt?480:4))
  b.style.setProperty('--boy',alt?'.9':'.68')
  yol.set(ad,b)
  bagla(b,ad)
 })
 kapat()
 soyle(yonerge())
 Promise.all([...yol.values()].map(b=>walk(b,[{translate:'-900px 0'},{translate:'0 0'}],900))).then(()=>kur())
}
export function esik(el){
 const r=el.getBoundingClientRect(),p=$('sahne').getBoundingClientRect()
 return [(r.left+r.width/2-p.left)/scale-165,(r.bottom-p.top-r.height*(el.classList.contains('hat-arac')?.07:.01))/scale-460]
}
