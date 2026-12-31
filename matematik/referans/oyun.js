import { canliDugmeleriBagla, canliDugmeSus } from '../../src/ui/canli-dugme'
import {kur,boy,agizlar,hedef,uygun,hareketli,cekebilir,tasi,tak,sok,perdeEtkin,kutuResmi,doyur,cozumler,sonuc,oner,takimSayisi} from './bolumler.mjs'
import {kayitOku} from './bolumler.mjs'
import {pinStage,remind} from '../yeni/kalip.ortak.js'
const $ = id => document.getElementById(id)
import sabitMavi from './sabit-mavi.webp'
import sabitKirmizi from './sabit-kirmizi.webp'
const yerel={'sabit-mavi':sabitMavi,'sabit-kirmizi':sabitKirmizi}
const art = '/assets/matematik/misir/'
const params = new URLSearchParams(location.search)
let saved={}, lang
try {
 saved=JSON.parse(localStorage.getItem('minkino-kartlar-v1')) || {}
 lang=localStorage.getItem('minkino-dil')
} catch {}
const en=(params.get('lang')||lang)==='en'
// İki seviye (Barış, 15 Aralık 2026): 2-3-4 yaş küçük, 5-6 yaş büyük. Başka yaş ayrımı yok.
const big=(Number(params.get('yas')||saved.yas)||4)>=5
const tr=(a,b)=>en?b:a
document.documentElement.lang=tr('tr','en')
document.title=tr('Mino’nun Mısır Makinesi','Mino’s Popcorn Machine')
const lines={
 k2:["Çizgiler gitti! Önce düşün, sonra kolu çek.","The lines are gone! Think first, then pull the lever."],
 ikiyuva:["Yalnız iki oluk sığar. Hangi ikisi tam yetişir?","Only two chutes fit. Which two reach the bucket?"],
 tencere:["Kutuyu geçti! Kino bu kez hazırlıklı.","Too far! Kino came prepared."],
 ucyol:["Üç dost, aynı yer. Her birine başka bir yol kur.","Three friends, same spot. Find a different way for each."],
 gitti:["Kino olukları aldı! İçinde mısır kalmış.","Kino took the chutes. There's popcorn inside!"],
 baskayol:["Aynı yere başka oluklarla varabilir misin?","Can you reach that spot with other pieces?"],
 yerden:["Kısa kaldı! Lokum yerden yiyor.","Too short! Lokum is eating off the floor."],
 bolustur:["Önce Mino, sonra Lokum. Oluklar ikisine de yetmeli!","Mino first, then Lokum. Save enough for both!"],
 kalmadi:["Lokum’a uygun oluk kalmadı. Baştan bölüştürelim.","No chutes left for Lokum. Let's share again."],
 sakla:["Lokum’a hangi oluk lazım? Onu sakla.","Which piece will Lokum need? Save it."],
 k3:["Bak, ek yerleri açıldı! Oradan da mısır düşer.","Look! Popcorn comes out at the joins too."],
 ikikutu:["İki kutu var. İkisi de dolsun!","Two buckets. Fill them both!"],
 kapti:["Mısır boş yere düştü. Lokum havada kaptı!","Lokum caught it in the air!"],
 sira:["Aynı parçaları başka sırayla dene.","Try those pieces in a different order."],
 uckutu:["Oluk hazır. Mısır nerelere düşecek? Kutuları oraya çek.","Where will the popcorn fall? Move the buckets there."],
 daldi:["Orada kutu yoktu. Mila mısırların içine daldı!","Mila dived into the popcorn!"],
 ekbak:["Ek yerlerine bak. Kutu tam altında mı?","Is a bucket under each join?"],
 kur3:["Kutular yerinde. Oluğu sen kur, üçü de dolsun!","The buckets are ready. Build a chute to fill all three!"],
 ara:["İki kutunun arası kaç karo? O boyda oluk seç.","Count the tiles between buckets. Find that length."],
 bos:["Bir kutu boş kaldı. Hangisi?","Which bucket is empty?"],
 k4:["Perde indi! Oluk artık görünmüyor.","The curtain is down! You can't see the chute."],
 izle:["İyi izle. Oluklar perdenin arkasına giriyor.","Watch the pieces go behind the curtain."],
 nereye:["Mısır nerelere düşecek? Kutuları çek.","Where will the popcorn land? Move the buckets."],
 tilki:["O kuyruk kimin? Zıpzıp, yakalandın!","Whose tail is that? Caught you!"],
 yeniden:["Bir daha gösteriyorum. Say!","Again, slowly. Count!"],
 deneme:["Perdenin arkasında bir oluk var. Kolu çek, görelim.","There's a chute behind the curtain. Pull the lever!"],
 kimbos:["Bir kutu boş kaldı! İçeride ne var acaba?","One is empty! What's behind the curtain?"],
 perdedokun:["Perdeye dokun, son oluk çıksın. Kino onu alır!","Tap the curtain to take the last piece off."],
 tasti:["Çok uzadı! Tencere bile taştı.","Too far! Even the pot overflowed."],
 gormeden:["Üç kutu da dolsun. Tekerlekli kutunun yerini sen bul!","Fill all three! Move the bucket on wheels."],
 sapka:["Bir kutu boş kaldı. Mila onu şapka yaptı!","Mila's empty bucket became a hat!"],
 ucudoldu:["Üçü de doldu! Afiyet olsun.","All three full! Enjoy!"],
 bol:["Uzun bir yolu iki kısa parçayla kurabilirsin.","Try splitting a long path into two short ones."],
 devam:["Devam edelim mi?","Shall we go on?"],
 toplam13:["Bir ile üç, dört etti.","1 and 3 make 4."],
 toplam22:["İki ile iki, dört etti.","2 and 2 make 4."],
 toplam41:["Dört ile bir, beş etti.","4 and 1 make 5."],
 toplam23:["İki ile üç, beş etti.","2 and 3 make 5."],
 toplam24:["İki ile dört, altı etti.","2 and 4 make 6."],
 toplam33:["Üç ile üç, altı etti.","3 and 3 make 6."],
 "basla": [
  "Mino’nun kutusu boş! Hangi oluk kutuya yetişir?",
  "Mino’s bucket is empty! Which chute will reach it?"
 ],
 "basla2": [
  "Mino’nun kutusu uzakta! Önce say. Hangi iki oluk tam yetişir?",
  "Mino’s bucket is far away! Count first. Which two chutes will reach it exactly?"
 ],
 "uc": [
  "Bu kez üç oluk gerekiyor. Tam kutuya yetişsin!",
  "This time we need three chutes. Make them reach the bucket exactly!"
 ],
 "toplam": [
  "Oluklar hazır! Mısır kaçıncı karoya düşer? Arabayı oraya çek.",
  "The chutes are ready! Which tile will the popcorn land on? Pull the cart there."
 ],
 "kol": [
  "Kolu aşağı çek!",
  "Pull the lever down!"
 ],
 "bir": [
  "Bir karo kısa kaldı. Bir karo daha lazım!",
  "One tile short. We need one more!"
 ],
 "iki": [
  "İki karo eksik! Daha uzun bir yol yapalım.",
  "Two tiles short! Let’s make a longer path."
 ],
 "peruk": [
  "Kutuyu geçti! Kino’ya bak, mısırdan peruk!",
  "Too far! Look at Kino’s popcorn wig!"
 ],
 "uzun": [
  "Daha kısa bir yol deneyelim mi?",
  "Shall we try a shorter path?"
 ],
 "tam": [
  "Tam kutunun üstünde! Afiyet olsun, Mino!",
  "Right over the bucket! Enjoy, Mino!"
 ],
 "ekle": [
  "Kutu şimdi daha uzakta. Hangi iki oluğu birleştirelim?",
  "The bucket is farther away now. Which two chutes shall we join?"
 ],
 "ikinci": [
  "Bir tane daha ekle. Kaç karo kaldı?",
  "Add one more. How many tiles are left?"
 ],
 "degis": [
  "Bir parçaya dokunup onu değiştir.",
  "Tap a piece to change it."
 ],
 "araba": [
  "Oluk sabit! Arabayı nereye çekelim?",
  "The chute is fixed! Where should we pull the cart?"
 ],
 "sag": [
  "Mısır sağa düştü. Arabayı sağa çek!",
  "The popcorn fell to the right. Pull the cart to the right!"
 ],
 "sol": [
  "Mısır sola düştü. Arabayı sola çek!",
  "The popcorn fell to the left. Pull the cart to the left!"
 ],
 "son": [
  "Bir daha oynayalım mı?",
  "Shall we play again?"
 ]
}
const recordings=import.meta.glob('./ses/*/*.mp3',{eager:true,query:'?url',import:'default'})
const effects=import.meta.glob('./ses/efekt/*.mp3',{eager:true,query:'?url',import:'default'})
const level={tencere:.35,'perde-in':.38,'perde-ac':.38,kapis:.36,kol:.4,makine:.6,pat1:.2,pat2:.12,pat3:.18,tak:.22,araba:.2,hart:.2,kikir:.13,yasasin:.15}
const sounds={}
let audio
/** Efektler ilk dokunuşta açılan tek bağlamda çalar; Ceren konuşurken yarı düzeye iner. */
function wake(){
 const settings=saved.ayarlar||{}
 if(settings.seviye===0||(settings.efekt===false&&settings.muzik===false))return
 if(!audio){
  audio=new AudioContext()
  music()
  if(settings.efekt!==false)
  for(const name of Object.keys(level))if(effects['./ses/efekt/'+name+'.mp3'])fetch(effects['./ses/efekt/'+name+'.mp3']).then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)).then(b=>{sounds[name]=b}).catch(()=>{})
 }
 if(audio.state!=='running')audio.resume().catch(()=>{})
}
/**
 * Fon müziği (Barış'ın "Backyard Morning Parade" parçası): çok kısık, Ceren konuşurken daha da iner, filmde biraz açılır.
 * iPhone ve iPad <audio> düzeyini değiştirmediği için efektlerle aynı bağlamda, kendi kazancıyla çalar.
 */
let tune
function music(){
 const settings=saved.ayarlar||{}
 if(tune||settings.muzik===false||settings.seviye===0)return
 tune=audio.createGain()
 tune.gain.value=0
 tune.connect(audio.destination)
 fetch(effects['./ses/efekt/fon.mp3']).then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)).then(b=>{
  const source=audio.createBufferSource()
  source.buffer=b
  source.loop=true
  source.connect(tune)
  source.start()
  setInterval(()=>tune.gain.setTargetAtTime((voice&&!voice.paused?.05:.16)*Math.min(settings.seviye??1,1),audio.currentTime,.25),120)
 }).catch(()=>{})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio?.suspend();else audio?.resume().catch(()=>{})})
addEventListener('pagehide',()=>audio?.suspend())
addEventListener('pointerdown',wake,true)
addEventListener('keydown',wake,true)
function play(name,rate=1,loud=1){
 if(!sounds[name]||audio.state!=='running'||document.hidden)return
 const source=audio.createBufferSource(), gain=audio.createGain()
 source.buffer=sounds[name]
 source.playbackRate.value=rate
 gain.gain.value=level[name]*loud*Math.min(saved.ayarlar?.seviye??1,1)*(voice&&!voice.paused?.5:1)
 source.connect(gain).connect(audio.destination)
 source.start()
}
let voice, lastLine
canliDugmeSus(()=>!!voice&&!voice.paused&&!voice.ended)
canliDugmeleriBagla()

const scene=$('sahne'), state=scene.dataset, lever=$('kol'), stream=$('akis')
const shelf=$('parcalar'), mounted=$('takili'), hint=$('el'), curtain=$('perde')
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const px=x=>x+'px'
const locale=document.documentElement.lang
const src=k=>recordings['./ses/'+locale+'/'+k+'.mp3']
const key='minkino-misir-bolum-v1-'+(big?'5':'2')
let raw
try{raw=localStorage.getItem(key)}catch{}
const progress=kayitOku(raw,big)
function save(){
 try{localStorage.setItem(key,JSON.stringify({...progress,buyuk:big}))}catch{}
}
const missing=Object.keys(lines).filter(k=>!src(k))
state.eksik=missing.join(',')
let speech=Promise.resolve(), pending=0, paused=false
function say(k){
 if(!k)return speech
 pending++
 $('dinle').disabled=true
 speech=speech.then(()=>{
  lastLine=k
  state.replik=k
  $('anlat').textContent=lines[k][+en]
  const s=saved.ayarlar||{}
  $('dinle').hidden=!src(k)||s.konusma===false||s.seviye===0
  if($('dinle').hidden)return
  return new Promise(done=>{
    voice=new Audio(src(k))
    voice.volume=Math.max(0,Math.min(s.seviye??1,1))
    voice.onended=voice.onerror=done
    if(document.hidden)paused=true
    else voice.play().catch(()=>{if(!paused)done()})
  })
 }).finally(()=>{$('dinle').disabled=--pending>0})
 return speech
}
function pause(){if(voice&&!voice.paused){paused=true;voice.pause()}}
function resume(){if(paused&&!document.hidden){paused=false;voice.play().catch(()=>voice.onerror?.())}}
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume())
addEventListener('pagehide',pause)
addEventListener('pageshow',resume)
let d,scale,tile,base,width,high,errors,assisted,second,busy,gesture,timer
let carts=[],pieces=[],buttons=[],shown=new Set(Array.isArray(progress.sakalar)?progress.sakalar:[])
// Doğru yolda her parça tam karo boyunda. Taşan denemelerde son ağız da ekran içinde kalır.
const factor=()=>Math.min(1,352/Math.max(1,((agizlar(d).at(-1)||0)-6)*tile))
const line=n=>480+n*tile
const across=n=>Math.min(6,n)+Math.max(0,n-6)*factor()
const exitX=n=>line(across(n))
const heightAt=n=>217-Math.tan(7*Math.PI/180)*n*tile
const pos=(el,x,y,w,h)=>Object.assign(el.style,{left:px(x),top:px(y),width:px(w),height:px(h)})
function image(parent,name){
 const i=new Image()
 i.alt=''
 i.src=yerel[name]||art+name+'.webp'
 parent.append(i)
 return i
}
function button(parent,name,label){
 const b=document.createElement('button')
 b.ariaLabel=label
 image(b,name).className='vurgu'
 image(b,name)
 parent.append(b)
 return b
}
function fit(){
 scale=Math.min(innerWidth/1600,innerHeight/(d?.sabitYol?870:960))
 document.documentElement.style.setProperty('--zemin',d?.sabitYol?'81px':'23px')
 document.documentElement.style.setProperty('--s',scale)
}
fit()
addEventListener('resize',fit)
$('geri').ariaLabel=tr('Matematiğe dön','Back to maths')
$('dinle').ariaLabel=tr('Tekrar dinle','Listen again')
lever.ariaLabel=tr('Kolu aşağı çek','Pull down the lever')
$('ileri').ariaLabel=tr('Devam','Continue')
for(const el of [lever,$('ileri')]){
 const i=el.querySelector('img').cloneNode()
 i.className='vurgu'
 el.prepend(i)
}
const face=(id,name)=>$(id).src=art+name+'.webp'
function cast(){
 for(const id of ['mino','kino','lokum','mila','zip','saka'])$(id).hidden=true
 const place=(id,name,x,bottom,w,h)=>{
   face(id,name)
   pos($(id),x,bottom-h,w,h)
   $(id).hidden=false
 }
 if(d.no<5){
   place('mino','mino-mavi0',d.no===3?1319:1137,d.no===3?611:546,d.no===3?205:226,349)
   place('kino',d.no===4?'kino-pot0':'kino-0',d.no===3?1524:1365,d.no===3?611:546,d.no===3?183:231,349)
 }else{
   const wide=d.sabitYol
   if(wide)place('mino','mino-mavi0',1345,538,295,426)
   else place('mino','mino-mavi0',1283,531,261,366)
   if(wide)place('lokum','lokum0',1292,621,206,310)
   else place('lokum','lokum0',1256,610,171,244)
   if(wide)place('mila','mila0',1498,621,206,307)
   else if(d.no!==6)place('mila','mila0',1422,610,171,244)
 }
}
function fx(name,x,y,w=260,h=310){
 face('saka',name)
 pos($('saka'),Math.max(25,Math.min(1570-w,x-w/2)),y-h,w,h)
 $('saka').hidden=false
}
async function frames(id,names){
 for(const n of names){face(id,n);await sleep(90)}
}
function paint(){
 const cells=$('zemin')
 cells.replaceChildren()
 for(let i=1;i<=6;i++){
  const t=image(cells,'karo')
  pos(t,line(i)-tile/2,base-47,tile,54)
 }
}
function mark(ns){
 Array.from($('zemin').children).forEach((t,i)=>t.src=art+(ns.includes(i+1)?'karo-dolu':'karo')+'.webp')
}
function pipe(parent,n,label){
 const b=button(parent,'oluk-'+n,label)
 b.dataset.length=n
 b.className='pipe'
 return b
}
function rack(){
 $('raf').hidden=!d.raf.length
 shelf.replaceChildren()
 // Uzun parçanın yanında kısa parçaya yer bırak. Kullanılan yuvayı sonradan kaydırma.
 const rows=[[],[],[]]
 for(const [i,n] of d.raf.entries()){
  const row=rows.filter(a=>a.length<2).sort((a,b)=>a.length-b.length||
    (a[0]?.n||0)-(b[0]?.n||0))[0]
  row.push({i,n})
 }
 buttons=[]
 rows.forEach((row,y)=>{
  const space=(1326-row.reduce((a,b)=>a+b.n*tile,0))/(row.length+1)
  let x=25+space
  row.forEach(({n,i})=>{
    const b=pipe(shelf,n,tr(n+' karoluk oluk',n+' tile chute'))
    pos(b,x,9+105*y,tile*n,100)
    b.dataset.slot=i
    b.onclick=()=>choose(i)
    buttons[i]=b
    x+=n*tile+space
  })
 })
}
function cover(on){
 curtain.hidden=d.no<10
 curtain.classList.toggle('acik',!on)
 curtain.firstElementChild.src=art+(on?'perde':'toplu')+'.webp'
 mounted.hidden=on
}
function connect(){
 mounted.replaceChildren()
 mounted.style.transform='skewY(-7deg)'
 let n=0
 pieces=d.takili.map((i,j)=>{
   const len=boy(d,i)
   const b=pipe(mounted,len,tr('Oluğu çıkar','Take the chute off'))
   pos(b,across(n)*tile,0,exitX(n+len)-exitX(n),83)
   b.dataset.index=j
   b.onclick=()=>remove(j)
   n+=len
   if(d.no>=7){
     const out=image(mounted,'agiz')
     pos(out,across(n)*tile-32,62,64,50)
     out.className='agiz'
   }
   return b
 })
 buttons.forEach((b,i)=>b.hidden=d.takili.includes(i)||d.kullanilan.includes(i))
 state.tiles=n
 state.yol=d.takili.map(i=>boy(d,i)).join(',')
 state.cart=d.kutu.join(',')
 const help=d.no<3||(d.no<=6&&errors>=2)
 $('iz').hidden=!help||!n
 if(help&&n){
   const top=heightAt(across(n))+48
   pos($('iz'),exitX(n)-4,top,1,base-top-35)
 }
 const first=errors>=2?agizlar(d,cozumler(d)[0]||[])[0]:0
 const count=help?n:d.sabitYol?0:first
 mark(count?Array.from({length:count},(_,i)=>i+1):first?[first]:[])
}
function cars(){
 $('arabalar').replaceChildren()
 carts=d.kutu.map((x,i)=>{
  const b=button($('arabalar'),kutuResmi(d,i),tr('Mısır kutusu','Popcorn cart')+' '+(i+1))
  b.classList.toggle('siradaki',d.no===6&&i===d.sira)
  b.dataset.i=i
  if(d.no===6&&i<d.sira)b.hidden=true
  pos(b,line(x)-width/2,base-high,width,high)
  drag(b,dx=>b.style.left=px(line(Math.min(6,Math.max(1,d.kutu[i]+dx/tile)))-width/2),
    dx=>move(i,Math.min(6,Math.max(1,Math.round(d.kutu[i]+dx/tile)))))
  b.onkeydown=e=>{
    if(!b.disabled&&['ArrowLeft','ArrowRight'].includes(e.key)){
      let x=d.kutu[i],step=e.key==='ArrowLeft'?-1:1
      do{x+=step}while(d.kutu.includes(x))
      move(i,x)
    }
  }
  return b
 })
}
function drag(el,update,finish){
 el.onpointerdown=e=>{
  if(gesture||busy||el.disabled||e.button!==0||!e.isPrimary)return
  stop()
  gesture={el,x:e.clientX,y:e.clientY,id:e.pointerId}
  try{el.setPointerCapture(e.pointerId)}catch{gesture=null}
 }
 function delta(e){
   return [(e.clientX-gesture.x)/scale,(e.clientY-gesture.y)/scale]
 }
 const active=e=>gesture?.el===el&&gesture.id===e.pointerId
 el.onpointermove=e=>{if(active(e))update(...delta(e))}
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
  if(!active(e))return
  const a=e.type==='pointerup'?delta(e):[0,0]
  gesture=null
  finish(...a)
 }
}
const tilt=x=>lever.style.transform='rotate('+x+'deg)'
const travel=(x,y)=>Math.max(0,Math.min(1,Math.max(x/174,y/119)))
drag(lever,(x,y)=>tilt(-34+126*travel(x,y)),(x,y)=>{
 if(travel(x,y)>.57)shoot()
 else{tilt(-34);enable()}
})
lever.onclick=e=>{if(e.detail===0&&!gesture)shoot()}
function stop(){
 clearTimeout(timer)
 hint.hidden=true
}
function lock(phase){
 busy=true
 stop()
 state.phase=phase
 for(const el of scene.querySelectorAll('button'))el.disabled=true
}
function guide(demo=false){
 const a=oner(d)
 if(!a||busy||gesture)return
 const el=a.is==='tak'?buttons[a.i]:a.is==='cikar'?(mounted.hidden?curtain:pieces[a.i]):a.is==='tasi'?carts[a.i]:lever
 if(el.disabled)return
 const r=el.getBoundingClientRect(),s=$('set').getBoundingClientRect()
 const x=a.is==='cek'?218:(r.left+r.width/2-s.left)/scale
 const y=a.is==='cek'?416:(r.top+r.height/2-s.top)/scale
 const dx=a.is==='cek'?194:a.is==='tasi'?(a.x-d.kutu[a.i])*tile:0
 const dy=a.is==='cek'?136:0
 hint.dataset.is=dx?'surukle':'bas'
 hint.style.left=px(x-39)
 hint.style.top=px(y)
 hint.style.setProperty('--hedef',px(dx)+' '+px(dy))
 hint.hidden=false
 if(!demo&&a.is!=='cek')assisted=true
}
function enable(){
 busy=false
 stop()
 state.phase=d.deneme?'trial':cekebilir(d)?'pull':'choose'
 state.errors=errors
 state.friend=d.sira
 state.cart=d.kutu.join(',')
 lever.disabled=!cekebilir(d)
 carts.forEach((c,i)=>c.disabled=!hareketli(d,i))
 pieces.forEach(b=>b.disabled=d.sabitYol||mounted.hidden||d.deneme)
 buttons.forEach(b=>b.disabled=b.hidden||d.deneme||d.takili.length===d.sinir)
 curtain.disabled=!mounted.hidden||!perdeEtkin(d)
 if(errors>=3||d.no<7&&errors===2&&!d.degisti)timer=setTimeout(guide,420)
 else if(d.no<=3)timer=setTimeout(guide,12000)
}
function move(i,x){
 if(tasi(d,i,x)){if(d.no===12)cover(true);play('araba');state.outcome=''}
 carts[i].style.left=px(line(d.kutu[i])-width/2)
 enable()
}
function animate(el,frames,duration){
 return el.animate(frames,{duration,easing:'ease-in-out'}).finished
}
async function fly(n,x,y,endX,endY,ms){
 const img=image(stream,'oluk-'+n)
 pos(img,x,y,tile*n,83)
 await animate(img,[{translate:'0 0'},{translate:px(endX-x)+' '+px(endY-y)}],ms)
 img.remove()
}
async function choose(i){
 if(gesture||busy||!tak(d,i))return
 lock('join')
 state.outcome=''
 const b=buttons[i]
 b.hidden=true
 if(d.no>=11)cover(true)
 const n=boy(d,i),start=agizlar(d).at(-1)-n
 await fly(n,148+parseFloat(b.style.left),627+parseFloat(b.style.top),exitX(start),heightAt(across(start))-42,300)
 play('tak')
 connect()
 enable()
}
async function remove(i){
 if(gesture||busy||!pieces[i])return
 const slot=d.takili[i],n=boy(d,slot)
 const acik=!mounted.hidden
 const x=acik?480+parseFloat(pieces[i].style.left):777
 const y=acik?heightAt((x-480)/tile)-42:220
 const hedef=sok(d,i,acik)
 if(!hedef)return
 lock('remove')
 play('tak')
 if(hedef==='koru'){
   // Bu parçayı kaybedince başka çözüm yok. Yeri ve önceki atış korunur.
   await animate(pieces[i],[{translate:'0 0'},{translate:'0 -26px'},{translate:'0 0'}],380)
   enable()
   guide(true)
   return
 }
 state.outcome=''
 connect()
 if(hedef==='kino'){
   fx('kino-tut',1080,600)
   await fly(n,x,y,1020-n*tile/2,427,360)
   $('saka').hidden=true
 }else if(d.no>=11){
   const b=buttons[slot]
   b.hidden=true
   await fly(n,x,y,148+parseFloat(b.style.left),627+parseFloat(b.style.top),360)
   b.hidden=false
 }
 if(d.no>=11)cover(true)
 enable()
}
curtain.onclick=()=>{if(!curtain.disabled&&mounted.hidden)remove(d.takili.length-1)}
curtain.ariaLabel=tr('Son oluğu çıkar','Remove the last chute')
async function remember(){
 lock('watch')
 cover(true)
 let n=0
 for(const v of d.sabit){
  const img=image(stream,'oluk-'+v)
  pos(img,650,365,tile*v,94)
  await sleep(errors===2?1850:1200)
  await animate(img,[{translate:'0 0'},{translate:px(line(n)-650)+' '+px(heightAt(n)-405),opacity:0}],320)
  img.remove()
  n+=v
 }
 if(errors>=3)cover(false)
 await say('nereye')
}
async function ornekOluk(){
 // Gösterim, çocuğun rafını ve yanıt dizisini değiştirmez.
 const kanal=image(mounted,'oluk-3'),agiz=image(mounted,'agiz')
 pos(kanal,0,4,3*tile,76)
 kanal.className='ornek'
 pos(agiz,3*tile-32,62,64,50)
 agiz.className='agiz ornek'
 const vurgu=agiz.animate([{scale:1},{scale:1.22},{scale:1}],{duration:760,iterations:Infinity})
 await Promise.all([say('k3'),sleep(1700)])
 vurgu.cancel()
 kanal.remove()
 agiz.remove()
}
async function begin(no,team,fresh=true){
 if(fresh){errors=0;assisted=false;second=false}
 d=kur(no,team)
 fit()
 tile=no===1?150:no===2?140:d.sabitYol?126:118
 base=d.sabitYol?609:602
 width=no<=5?168:d.sabitYol?119:112
 high=no<=5?222:d.sabitYol?144:132
 lock('setup')
 Object.assign(state,{round:no-1,bolum:no,takim:team,act:d.sabitYol?3:2,level:big?'buyuk':'kucuk',outcome:''})
 stream.replaceChildren()
 $('son').hidden=true
 paint()
 cast()
 rack()
 connect()
 cars()
 tilt(-34)
 cover(no>=10)
 lock('setup')
 if(no===7&&fresh){
   fx('kino-tut',857,583)
   await ornekOluk()
   $('saka').hidden=true
 }
 if(no===10&&fresh){
   $('zip').hidden=false
   pos($('zip'),1125,136,190,285)
   cover(false)
   await frames('zip',['zip0','zip1'])
   play('perde-in')
   cover(true)
   await animate(curtain,[{scale:'1 .1'},{scale:'1 1'}],380)
   $('zip').hidden=true
 }
 if(fresh&&[4,10].includes(no))say('k'+(1+(no-1)/3))
 if(fresh||no===11)say(d.soz)
 if(no===10){
   if(errors>=3)cover(false)
   else {await speech;await remember()}
 }
 enable()
}

function pop(x,y,size){
 const img=image(stream,'misir-'+stream.childElementCount%3)
 pos(img,x-size/2,y-size/2,size,size)
 return img
}
async function pour(){
 const drops=agizlar(d)
 play('makine')
 await animate($('makine'),[-1,1,-1,1,0].map(i=>({rotate:i*.8+'deg'})),335)
 const piles=[]
 await Promise.all(drops.map(async(n,i)=>{
   const x=exitX(n), hit=hedef(d).includes(n)
   // object-fit: contain ve alt hizası nedeniyle dar kutunun ağzı düğmenin üstünden aşağıda.
   const rim=carts[d.kutu.indexOf(n)]?.lastElementChild
   const filledHeight=rim?.naturalWidth ? Math.min(high,width*rim.naturalHeight/rim.naturalWidth) : high
   const pile=document.createElement('div')
   pile.className='yigin'
   stream.append(pile)
   piles[i]=pile
   await Promise.all(Array.from({length:8},async(_,j)=>{
     await sleep(j*55)
     const out=Math.min(x,1530), top=heightAt(across(n))
     const endX=out+([0,-1,1,-.5,.5,-1,1,0][j])*(hit?width*.23:19)
     const catchPot=['peruk','tencere','tasti'].includes(state.outcome)&&!hit
     const endY=base-(hit?filledHeight*.91:catchPot?302:23)-Math.floor(j/3)*16
     const img=pop(0,0,34)
     pile.append(img)
     const run=n*78+60
     const coord=(a,b)=>({translate:px(a)+' '+px(b)})
     const path=[{...coord(480,217),offset:0},{...coord(out,top),offset:run/(run+515)}]
     for(let k=1;k<=12;k++){
       const t=k/12
       path.push({...coord(out+(endX-out)*t,top+(endY-top)*t*t),offset:(run+t*515)/(run+515)})
     }
     img.style.translate=path.at(-1).translate
     if(j===0)play('pat'+(i+1))
     await img.animate(path,run+515).finished
   }))
 }))
 return piles
}
async function joke(out,a){
 const miss=a.find(n=>!hedef(d).includes(n))||a.at(-1)
 const x=Math.min(1400,exitX(miss))
 const short=errors>1||shown.has(out)
 shown.add(out)
 progress.sakalar=[...shown]
 const surprise=async (ids,posX=x,posY=base)=>{
  fx(ids[0],posX,posY)
  await frames('saka',ids)
 }
 play('kikir')
 if(['peruk','tencere','tasti'].includes(out)){
   Array.from(stream.querySelectorAll('.yigin')).forEach((p,i)=>{if(!hedef(d).includes(a[i]))p.hidden=true})
 }
 if(out==='peruk'){
   if(!short)await frames('kino',['kino-2','kino-3','kino-4'])
   if(short)face('kino','kino-peruk')
 }else if(out==='tencere'||out==='tasti'){
   $('kino').hidden=true
   play('tencere')
   await surprise(['kino-pot0','kino-pot1',out==='tasti'?'kino-pot3':'kino-pot2'],out==='tasti'?1400:Math.min(x,1248),base)
 }else if(out==='yerden'){
   $('lokum').hidden=true
   await surprise(['lokum4','lokum5'])
 }else if(out==='kapti'){
   $('lokum').hidden=true
   play('kapis')
   await surprise(['lokum6','lokum7'])
 }else if(out==='daldi'){
   $('mila').hidden=true
   await surprise(['mila-dal0','mila-dal1'])
 }else if(out==='bos'){
   const j=d.kutu.findIndex(p=>!a.includes(p))
   if(j===0){
     carts[j].hidden=true
     $('mino').hidden=true
     await surprise(['mino-bak','mino-kutu'],line(d.kutu[j]))
   }else{
     const who=j===1?'lokum':'mila'
     $(who).hidden=true
     await surprise(j===1?['lokum6','lokum7']:['mila-dal0','mila-dal1'],x===line(d.kutu[j])?line(d.kutu[j])-102:x)
     await animate(carts[j],[{rotate:'0deg'},{rotate:'-13deg'},{rotate:'12deg'},{rotate:'0deg'}],250)
   }
 }else if(out==='tilki'){
   curtain.style.zIndex='5'
   fx('kuyruk',x,heightAt(miss)+230,96,161)
   await sleep(280)
   curtain.style.zIndex=''
   cover(false)
   await surprise(['zip2','zip3'])
 }else if(out==='sapka'){
   face('mila','mila-sapka')
   carts[2].hidden=true
 }else{
   const bits=[Math.min(miss,6),hedef(d)[0]].sort((a,b)=>a-b)
   for(let i=bits[0];i<=bits[1];i++)$('zemin').children[i-1]?.animate([{translate:'0 0'},{translate:'0 -12px'},{translate:'0 0'}],400)
   await frames('mino',['mino-mavi1','mino-mavi0'])
 }
 await sleep(short?255:680)
}
function firstHint(out){
 if(d.no===6)return 'sakla'
 if(d.no===7){
   const ns=d.takili.map(i=>boy(d,i))
   return cozumler(d).some(y=>uygun(y.map(i=>boy(d,i)),ns))?'sira':'ara'
 }
 return ({8:'ekbak',9:'ara',12:'bol'})[d.no]||(out==='peruk'?'uzun':'')
}
async function retry(out,a){
 errors++
 state.phase='retry'
 mark(a.filter(n=>!hedef(d).includes(n)))
 const reaction=joke(out,a)
 if(errors===1)await say(out)
 await reaction
 if(errors===1&&firstHint(out))await say(firstHint(out))
 if(errors===2&&d.no===10)await say('yeniden')
 if(d.no===8||d.no===10){
   await frames('lokum',['lokum2','lokum3'])
   await begin(d.no,(d.takim+1)%takimSayisi(d.no),false)
   return
 }
 stream.replaceChildren()
 d.degisti=false
 cast()
 cars()
 connect()
 cover(false)
 enable()
}
// Tuval eni, tabure merkezi ve ikinci karede patideki mısırın merkezi.
const yemekler={mino:[302,136,26,308],lokum:[350,178,47,300],mila:[290,145,42,322]}
let oturum=0
addEventListener('pagehide',()=>oturum++)
addEventListener('pageshow',e=>{if(e.persisted&&state.phase==='eat')location.reload()})
function hazirlaYemek(){
 const ids=d.no===5||d.no===6?[d.sira]:d.kutu.map((_,i)=>i)
 return ids.map(i=>{
   const id=['mino','lokum','mila'][i],el=$(id)
   const kareler=Array.from({length:8},(_,t)=>{
     const img=new Image()
     img.src=art+id+'-ye-'+(t+1)+'.webp'
     return img
   })
   const hazir=Promise.all(kareler.map(img=>img.decode().catch(()=>null)))
   return {i,id,el,hazir,kareler}
 })
}
async function feast(piles,a,oyuncular,tur){
 const ids=oyuncular.map(o=>o.i)
 const targets=[]
 ids.forEach(i=>{
   const j=d.no===5?0:i
   const target=d.no===3?1298:d.no<=4?1100:d.sabitYol?[1290,1430,1580][i]:[1240,1360,1500][i]
   const dx=target-line(d.kutu[j])
   const dy=d.no===5?149:d.sabitYol?38:0
   for(const el of [carts[j],piles[a.indexOf(d.kutu[j])]]){
     const end=px(dx)+' '+px(dy)
     el.style.translate=end
     targets.push(animate(el,[{translate:'0 0'},{translate:end}],530))
   }
 })
 play('araba')
 await Promise.all(targets)
 await Promise.race([Promise.all(oyuncular.map(o=>o.hazir)),sleep(1600)])
 if(tur!==oturum)return
 for(const o of oyuncular){
   const {id,el}=o
   o.stil=el.style.cssText

   // Genişleyen tuvalde taburenin merkezini ve ayak çizgisini koru.
   const [w,c,x,y]=yemekler[id],k=el.offsetHeight/424
   el.style.left=px(el.offsetLeft+el.offsetWidth/2-c*k)
   el.style.width=px(w*k)
   // Arkadaki tabureye de kutunun en üstündeki gerçek tane ulaşır.
   const tane=piles[a.indexOf(d.kutu[d.no===5?0:o.i])].lastElementChild
   if(tane&&o.kareler[1].naturalWidth){
     const r=tane.getBoundingClientRect(),b=el.getBoundingClientRect()
     const dx=(b.left-r.left-r.width/2)/scale+x*k
     const dy=(b.top-r.top-r.height/2)/scale+y*k
     tane.animate([{transform:'translate(0,0)'},{transform:'translate('+px(dx)+','+px(dy)+')'}],{duration:90,fill:'forwards'})
   }
 }
 for(let t=0;t<8;t++){
   if(tur!==oturum)return
   for(const {el,kareler} of oyuncular){
     const img=kareler[t]
     if(img.naturalWidth)el.src=img.src
   }
   if(t===4)play('hart')
   if(t>=1&&t<=4)for(const p of piles){p.lastElementChild?.remove();p.lastElementChild?.remove()}
   await sleep(90)
 }
 await sleep(440)
 if(tur!==oturum)return
 for(const {id,el,stil} of oyuncular){
   el.style.cssText=stil
   face(id,id==='mino'?'mino-mavi0':id+'0')
 }
}
async function complete(piles,a,oyuncular,tur){
 state.phase='eat'
 play('yasasin')
 if([2,4,5,6].includes(d.no)&&d.takili.length===2){
   const ns=d.takili.map(i=>boy(d,i))
   const code='toplam'+ns.join('')
   say(lines[code]?code:'toplam'+ns.reverse().join(''))
 }else if(a.length===3)say('ucudoldu')
 else if(d.no<5)say('tam')
 await Promise.all([feast(piles,a,oyuncular,tur),speech])
 if(tur!==oturum)return
 stream.replaceChildren()
 if(d.sira+1<d.adet){
   doyur(d)
   rack()
   connect()
   if(d.no===5||d.no===6){
     if(d.no===5)carts[0].hidden=true
     if(d.no===5&&d.sira===1)say('gitti')
     fx('kino-tut',845,590)
     await Promise.all([sleep(760),speech])
   }
   if(!cozumler(d).length){
     errors++
     $('saka').hidden=true
     face('lokum','lokum1')
     await sleep(400)
     const shift=px(1352-line(d.kutu[1]))+' 0'
     carts[1].style.translate=shift
     await animate(carts[1],[{translate:'0 0'},{translate:shift}],480)
     const pourBack=animate(carts[0],[{rotate:'0deg'},{rotate:'60deg'},{rotate:'0deg'}],690)
     for(let i=0;i<4;i++){
       const grain=pop(1280,485,30)
       await animate(grain,[{translate:'0 0'},{translate:'44px -30px'},{translate:'76px 8px'}],175)
     }
     await pourBack
     say('kalmadi')
     fx('kino-tut',828,580)
     await Promise.all([sleep(850),speech])
     await begin(d.no,d.takim,false)
     return
   }
   if(d.no===5)say('baskayol')
   cast()
   cars()
   enable()
   return
 }
 if(assisted&&!second){
   second=true
   assisted=false
   errors=0
   await begin(d.no,(d.takim+1)%takimSayisi(d.no),false)
   return
 }
 if(!assisted)progress.lambalar[d.no-1]=true
 progress.no=d.no===12?4:d.no+1
 if(d.no===12){progress.takim=1;progress.dondu=true}
 save()
 if(d.no%3===0){
   lock('ended')
   $('son').hidden=false
   say('devam')
 }else await begin(progress.no,progress.takim)
}
async function shoot(){
 if(busy||lever.disabled||!cekebilir(d))return
 lock('pour')
 const a=agizlar(d),out=sonuc(d)
 state.outcome=out
 tilt(92)
 play('kol')
 if(d.no>=10&&!d.deneme&&out!=='tilki'){
   play('perde-ac')
   cover(false)
 }
 mark(a)
 // Mısır tencereye ya da peruğa düşerken arkadaşlar aynı yere binmesin.
 if((out==='tencere'||out==='peruk')&&d.no<=4){
   pos($('mino'),1326,268,251,335)
   pos($('kino'),Math.min(1130,exitX(a.at(-1))-118),252,236,350)
 }else if(out==='tasti'||out==='tencere'||(d.no>=7&&a.at(-1)>6)){
   pos($('mino'),478,309,160,229)
   pos($('lokum'),732,310,146,228)
   pos($('mila'),959,310,142,228)
 }
 const tur=oturum,oyuncular=out==='tam'?hazirlaYemek():null
 const [piles]=await Promise.all([pour(),speech])
 if(tur!==oturum)return
 tilt(-34)
 if(d.deneme){
   d.deneme=false
   await say('kimbos')
   await Promise.all([say('perdedokun'),sleep(650)])
   stream.replaceChildren()
   mark([])
   enable()
   guide(true)
 }else if(out==='tam')await complete(piles,a,oyuncular,tur)
 else await retry(out,a)
}
$('ileri').onclick=async()=>{
 if(state.phase!=='ended')return
 lock('next')
 await speech
 shown.clear()
 progress.sakalar=[]
 save()
 begin(progress.no,progress.takim)
}
const prompt=()=>d.deneme?'deneme':!lever.disabled?'kol':d.no===2&&d.takili.length===1?'ikinci':d.no===11&&mounted.hidden&&perdeEtkin(d)&&d.takili.some(i=>i<0)?'perdedokun':d.no===11?'ara':d.no===10?'nereye':d.soz
$('dinle').onclick=async()=>{
 if(pending||gesture||busy&&state.phase!=='ended')return
 if(d.no===10&&!busy){
   await remember()
   enable()
 }else say(state.phase==='ended'?lastLine:prompt())
}
pinStage()
remind({talking:()=>pending>0||busy||!!gesture,line:prompt,say})
begin(progress.no,progress.takim)

