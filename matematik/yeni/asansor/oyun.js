// Kino'nun Asansörü: paket hangi kata gidecek? Yanlış katta kapıyı komik bir hâlde bir dost açar.
// Çocuğa işlem işareti gösterilmez: toplama iki renk benek, çıkma ve inme ok sayısıdır.
import {$,big,en,spoken,tr,px,sleep,clamp,play,ask,askNext,picture,touch,hint,stopHint,mould,finish} from '../kalip.js'
import {bolumler} from './ilerleme.mjs'
import {mahalle,temizle} from './mahalle.js'
import {teslimat,yardim} from './katlar.mjs'
import {nextTurn} from '../tur.js'
const art='/assets/matematik/asansor2/'
// Sipariş edilen çizimler (ekip/uygulama/siparis-2412/MT-asansor.md) bu klasöre konunca kendiliğinden kullanılır; yokken eldeki çizim kalır.
/** @type {Record<string,string>} */
const drawn=import.meta.glob(['/assets/matematik/asansor2/ek/*.webp','!/assets/matematik/asansor2/ek/oda-pamuk.webp'],{eager:true,query:'?url',import:'default'})
const gorsel=id=>/** @type {HTMLImageElement} */ ($(id))
const ek=Object.fromEntries(Object.entries(drawn).map(([k,v])=>[k.slice(k.lastIndexOf('/')+1,-5),v]))
const extra=name=>ek[name]
const lines={
 basla:['Kino paket taşıyor! Pakette hangi rakam var? O kata bas.','Kino is delivering a package! Which number is on it? Press that floor.'],
 ok:['Kino asansörde. Ok kadar kat gidecek. Hangi kata basalım?','Kino is in the lift. Follow the arrows on the package. Which floor is it?'],
 adim:['Bu kez oklar var. Paketin katına gel, sonra zile bas!','This time we have arrows. Go to the package’s floor, then ring the bell!'],
 topla:['İki renk benek var. Hepsi kaç eder?','There are two colours of dots. How many are there altogether?'],
 fark:['Asansörün katına bak, paketin katına bak. Kaç kat daha çıkalım?','Look at the lift’s floor and the package’s floor. How many more floors up?'],
 oyunlu:['Yalnız iki düğme çalışıyor! Üç çık, iki in. Paketin katına gel, zile bas!','Only two buttons work! Three up, two down. Get to the package’s floor and ring the bell!'],
 bulut:['Ay, pardon! Bulut banyo yapıyor!','Oops, sorry! Bulut is taking a bath!'],
 mila:['Hay aksi! Mila her yeri boyamış, yüzünü bile!','Oh dear! Mila painted everything, even her face!'],
 zipzip:['Burada Zıpzıp var! Çamaşırların arasında baş aşağı!','Zıpzıp is here! Upside down in the laundry!'],
 polly:['Polly yastıktan kale yapmış! Yanlış kat!','Polly built a pillow castle! Wrong floor!'],
 yeniden:['Pakete bir daha bakalım.','Let’s look at the package again.'],
 tam:['Doğru kat! Paket yerine ulaştı!','The right floor! The package is delivered!']
}
const floors=big?10:5, row=950/floors
const prompts=!en?['basla','ok','adim','topla','fark',big?'oyunlu':'adim']:big?['topla','fark','oyunlu']:['basla','ok','adim']
const friends=['bulut','mila','zipzip','polly']
// Kapının sahibini hatırlatan eşya: ördek, boya fırçası, çorap, yastık.
const marks=['/assets/matematik/kopru/ordek-0.webp','/assets/alfabe/kelime/firca.webp','/assets/alfabe/kelime/corap.webp','/assets/elektrik/yastik.webp']
const twoBoxes=[0,2,3].every(n=>extra('kino-iki-'+n))
const scene=$('sahne'), state=scene.dataset
const nextGame=()=>nextTurn(big?'asansor-buyuk':'asansor',3)
const bolum=en?null:bolumler('asansor',big,begin,12)
let eskiDinle
let game, round, config, floor, busy, moved

const digit=n=>String(n).split('').map(d=>picture(art+'rakam-'+d+'.webp'))
const sign=n=>picture(art+n+'.webp')
/** `n` tane ok; dört ve beş ok iki sıraya dizilir. */
function arrows(n,dir){
 const box=document.createElement('span'), rows=n>3?[Math.ceil(n/2),Math.floor(n/2)]:[n]
 box.className='oklar'
 box.dataset.n=n
 for(const k of rows){
  const row=document.createElement('span')
  row.append(...Array.from({length:k},()=>sign(dir+'-1')))
  box.append(row)
 }
 return box
}
function dots(n,colour){
 const box=document.createElement('span')
 box.className='benekler'
 box.append(...Array.from({length:n},()=>sign('benek-'+colour)))
 return box
}
function pose(n){
 state.poz=n
 const two=twoBoxes&&config.sum&&n!==5
 $('kinolu').classList.toggle('iki',!!two)
 gorsel('kino').src=n===5?'/assets/matematik/misir/kino-5.webp':two?extra('kino-iki-'+(n===1?0:n)):art+'kino-paket-'+n+'.webp'
 $('etiket').hidden=n===3||n===5
}
function showFloor(){
 $('kat').replaceChildren(...digit(floor))
 $('kat').className=floor===10?'on':''
 const h=big?95:150
 $('mini').style.height=px(h-4)
 $('mini').style.width=px(big?70:110)
 $('mini').style.top=px(950-(floor-1)*row-h+(big?0:-12))
 state.floor=floor
}
function label(){
 const box=$('etiket')
 if(config.sum)box.replaceChildren(dots(config.sum[0],'mavi'),dots(config.sum[1],'turuncu'))
 else if(config.jump)box.replaceChildren(sign(config.jump>0?'yukari-'+config.jump:'asagi-1'))
 else box.replaceChildren(...digit(config.goal))
}
function key(content,name,action,left,top,size){
 const b=touch(art+'dugme.webp',name,action)
 const s=document.createElement('span')
 s.className='yazi'+(content.length>1?' ikili':'')
 s.append(...content)
 b.append(s)
 b.style.cssText='left:'+px(left)+';top:'+px(top)+';width:'+px(size)+';height:'+px(size)
 return b
}
function panel(){
 const bell=()=>key([sign('zil')],tr('Zile bas','Ring the bell'),ring,72,580,186)
 const up=(n,icon,name)=>key(icon,name,()=>ride(n),72,n>0?50:315,186)
 let keys
 if(config.act===3){
  const sayi=['','Bir','İki','Üç']
  keys=config.steps.map(n=>{
   const k=Math.abs(n),yon=n>0?'yukari':'asagi'
   const name=tr(sayi[k]+(n>0?' kat çık':' kat in'),n>0?(k===3?'Three floors up':'One floor up'):(k===2?'Two floors down':'One floor down'))
   return up(n,[k===1?sign(yon+'-1'):arrows(k,yon)],name)
  })
  keys.push(bell())
 }else if(config.act===2&&!config.jump){
  keys=(big?[5,4,3,2,1]:[3,2,1]).map((n,i)=>key([arrows(n,'yukari')],tr(n+' kat çık',n+' floors up'),()=>go(floor+n),big?(i%2?142:8):72,big?8+i*156:50+i*265,big?180:186))
 }else keys=Array.from({length:floors},(_,i)=>floors-i).map((n,i)=>key(digit(n),tr(n+'. kat','Floor '+n),()=>go(n),big?(n>5?172:14):86,14+i%5*160,big?143:156))
 $('dugmeler').replaceChildren(...keys)
}
function enable(){
 busy=false
 const keys=[...$('dugmeler').querySelectorAll('button')]
 keys.forEach(b=>b.disabled=false)
 if(config.act===3){
  keys[0].disabled=floor+config.steps[0]>floors
  keys[1].disabled=floor+config.steps[1]<1
  keys[2].disabled=!moved
 }
 hint(()=>({el:keys[yardim(config,floor,floors)]}))
}
function lock(){
 busy=true
 stopHint()
 for(const b of scene.querySelectorAll('button'))b.disabled=true
}
/** Asansör kat kat gider; kabin sallanır, sayı ve küçük kabin birlikte değişir. */
/** `quick`: kabin, yeni işin katına çocuğu bekletmeden döner. */
async function travel(to,quick){
 const n=Math.abs(to-floor), dir=Math.sign(to-floor)
 if(!n)return
 // Kat sayısı okunur kalır; uzun yol da bir saniye kadar sürer.
 const step=quick?Math.min(170,520/n):Math.max(150,Math.min(320,1100/n))
 pose(1)
 const shake=$('kabin').animate([0,-1.1,.9,-.8,1.1,0].map(r=>({rotate:r+'deg'})),{duration:430,iterations:Infinity})
 while(floor!==to){
  floor+=dir
  showFloor()
  play('tak',.8+floor*.06)
  $('kinolu').animate([{scale:'1 1'},{scale:dir>0?'1.04 .95':'.97 1.05'},{scale:'1 1'}],Math.min(300,step))
  await sleep(step)
 }
 shake.cancel()
}
async function ride(n){
 if(busy)return
 lock()
 play('kol',1.4)
 state.phase='fly'
 await travel(clamp(floor+n,1,floors))
 bolum?.sakla({game,floor})
 pose(0)
 moved=true
 state.phase='ride'
 enable()
}
async function go(n){
 if(busy)return
 lock()
 state.phase='fly'
 state.outcome=''
 play('kol',1.4)
 if(n!==floor)await travel(n)
 open()
}
function ring(){
 if(busy)return
 lock()
 state.phase='fly'
 state.outcome=''
 open()
}
async function open(geri){
 const right=floor===config.goal, who=friends[(floor-1)%friends.length], d=gorsel('dost')
 pose(0)
 d.src=art+who+(right?'-paket':'-komik')+'.webp'
 gorsel('ic').src=extra('oda-'+who)||art+'ic.webp'
 gorsel('isaret').src=marks[(floor-1)%marks.length]
 // Doğru katta dost, paket Kino'dan çıkınca görünür.
 d.className=right?'paket':''
 d.style.opacity=right?'0':'1'
 state.yer='kapi'
 play('zil')
 // Kapı yerine gelirken aralanmaya başlar.
 await sleep(420)
 play('araba')
 $('kemer').classList.add('acik')
 await sleep(200)
 if(right){
  pose(3)
  state.outcome='tam'
  ask('tam')
  await sleep(380)
  d.style.opacity='1'
  pose(5)
  play('tak',1.3)
  d.animate([{scale:'.9 .9'},{scale:'1.06 .96'},{scale:'.98 1.03'},{scale:'1 1'}],420)
  play('yasasin',1,.7)
  $('kinolu').animate([{translate:'0 0'},{translate:'0 -24px'},{translate:'0 0'}],{duration:360,iterations:3})
  await sleep(1080)
  // Son teslimde kapı açık kalır: Kino ile paketini alan arkadaş birlikte sevinir.
  if(bolum){
   await spoken(4500)
   return bolum.bitir()
  }
  if(round===2){
   for(const e of [d,$('kinolu')])e.animate([{translate:'0 0'},{translate:'0 -20px'},{translate:'0 0'}],{duration:400,iterations:3})
   return finish()
  }
 }else{
  state.outcome=who
  pose(2)
  play('yay')
  play('kikir')
  ask(who)
  d.animate([{scale:'1 1'},{scale:'1.07 .93'},{scale:'.97 1.04'},{scale:'1 1'}],{duration:460})
  d.animate([{rotate:'-1.2deg'},{rotate:'1.4deg'},{rotate:'-1.2deg'}],{duration:700,delay:460,iterations:3})
  await sleep(1650)
 }
 $('kemer').classList.remove('acik')
 play('araba',.8)
 await sleep(200)
 state.yer=''
 if(geri)return geri()
 if(right)return begin(round+1)
 await Promise.all([sleep(420),config.act===2&&travel(config.start,true)])
 pose(0)
 state.phase='retry'
 // Söz arkadan gelir; çocuk o sırada yeniden seçebilir.
 askNext('yeniden')
 $('etiket').animate([{scale:1},{scale:1.35},{scale:1}],{duration:560,iterations:2})
 enable()
}
async function begin(index,kayit){
 round=index
 game=Number.isInteger(kayit?.game)&&kayit.game>=0&&kayit.game<3?kayit.game:game??nextGame()
 temizle()
 $('dinle').onclick=eskiDinle
 if(index>=6){
  lock()
  state.phase='load'
  state.round=index
  state.act=index+1
  state.yer=state.outcome=''
  state.level=big?'buyuk':'kucuk'
  $('kemer').classList.remove('acik')
  config={act:index+1,sum:index===7}
  $('dinle').onclick=mahalle({no:index+1,game,kayit,marks,digit,sign,key,arrows,dots,pose,
   kat:n=>{floor=n;showFloor()},
   git:async(n,vite)=>{await travel(n,vite);pose(0)},
   yanlis:(n,yenile)=>{
    config.goal=+state.goal
    return open(async()=>{await travel(n,true);await sleep(390);yenile()})
   },
   bitir:async()=>{
    if(index===11){
     pose(5)
     play('yasasin')
     await sleep(600)
     return bolum.bitir()
    }
    config.goal=floor
    return open()
   },sakla:bolum.sakla})
  return
 }
 config=teslimat(big,game,index,en)
 moved=config.act===3&&Number.isInteger(kayit?.floor)&&kayit.floor>=1&&kayit.floor<=floors
 state.phase='load'
 state.round=index
 state.act=String(config.act)
 state.yer=''
 $('kemer').classList.remove('acik')
 state.goal=config.goal
 state.level=big?'buyuk':'kucuk'
 state.outcome=''
 label()
 panel()
 lock()
 if(en&&index)await Promise.all([sleep(420),travel(config.start,true)])
 floor=moved?kayit.floor:config.start
 bolum?.sakla(moved?{game,floor}:{game})
 showFloor()
 pose(0)
 state.phase='choose'
 en&&index?askNext(prompts[index]):ask(prompts[index])
 enable()
}
gorsel('katlar').src=art+(big?'katlar-10':'katlar')+'.webp'
for(let i=0;i<floors;i++){
 const m=picture(marks[i%marks.length],'kapi-isareti'), h=big?74:128
 m.style.cssText='left:'+px(big?412:446)+';top:'+px(950-i*row-h-(big?9:16))+';width:'+px(h*1.25)+';height:'+px(h)
 $('mini').before(m)
}
mould(tr('Kino’nun Asansörü','Kino’s Lift'),lines,import.meta.glob('./ses/*/*.mp3',{eager:true,query:'?url',import:'default'}),()=>{game=nextGame();begin(0)},()=>prompts[round])
// Kino'nun boş elli hâli önceden çözülür: teslimde kutu bir an iki elde birden görünmesin
const bosEl=new Image();bosEl.src='/assets/matematik/misir/kino-5.webp';bosEl.decode().catch(()=>{})
for(const f of friends)for(const t of ['-komik','-paket'])new Image().src=art+f+t+'.webp'
for(let i=0;i<4;i++)new Image().src=art+'kino-paket-'+i+'.webp'
for(const url of Object.values(drawn))new Image().src=url
eskiDinle=$('dinle').onclick
if(bolum)bolum.basla()
else begin(0)
