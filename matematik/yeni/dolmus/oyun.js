// TR · yolcu değişimi, elma, perdeli servis ve aktarma. EN kendi duraklarını kullanır.
import {$,big,en,tr,px,sleep,scale,play,ask as okuSozu,spoken,picture,touch,hint,stopHint,mould,finish} from '../kalip.js'
import {hat} from './hatlar.mjs'
import {oturt} from './koltuk.js'
import {rota,ingilizce} from './duraklar.mjs'
import {aktarma,esik} from './aktarma.js'
import {nextTurn} from '../tur.js'
import zipzipSira from '../kulup/ses/tr/s03.mp3?url'
const art='/assets/matematik/dolmus/', digits='/assets/matematik/asansor2/rakam-'
// Ceren dışındaki sesler ses/kim.json içinde.
const lines={
 sira:['Sıra bozuldu. Kimin yeri değişmeli?'],
 d01:["Önce camdan uzananlar insin. Sonra bekleyenler binsin."],
 d02:["Hop! Kapıda burun buruna geldik!"],
 d03:["O daha inmiyor!"],
 d04:["Her yolcuya bir elma koy, sonra ipi çek."],
 d16:["Her yolcuya bir ayran koy, sonra ipi çek."],
 d05:["İçeridekileri aklında tut. İpi çekip perdeyi kapat."],
 d06:["İki dolmuşa eşit sayıda yolcu oturt. Sonra ipi çek."],
 d07:["Herkes binsin. İki dolmuşta da aynı sayıda yolcu olsun."],
 d08:["Mino ile Lokum birlikte gitmek istiyor."],
 d09:["Bir arkadaş seç, sonra bineceği kapıya dokun."],
 d10:["Dolu! Tekerlerim gıdıklandı!"],
 d11:["Bu tarafa çok yüklendik! Birini öbür dolmuşa geçir."],
 d12:["Durun! Daha kaldırımda bekleyen var."],
 d13:["Tamam! İki dolmuş da yola hazır."],
 d14:["Camdaki arkadaşına dokun, öbür dolmuşa geçsin."],
 d17:["Kapının üstündeki camı boş bırak."],
 d18:["İki arkadaş için yan yana iki yer aç."],
 d19:["Mino ilk inecek. Kapının üstüne otursun."],
 d20:["Mino kapının üstünde, Lokum solunda olsun."],
 d21:["Mino ile Lokum yan yana otursun."],
 d22:["Sağdaki iki cam Mino ile Lokum’un. Soldakiler Polly ile Bulut’un."],
 d23:["Mino ile Lokum sol dolmuşa binecek. Bir yer aç."],
 d24:["Mino, Lokum ve Zıpzıp soldan gidecek. Yer aç."],
 d25:["Mino sağdaki dolmuşa geçsin."],
 d26:["Mino sağa geçsin. Lokum ve Zıpzıp soldan gitsin."],
 d27:["Yağmur başladı. Herkesi bindir."],
 d28:["Mino’yla Lokum birlikte, Zıpzıp’la Bulut birlikte gitsin."],
 d29:["Lokum soldan gidecek. Ona bir yer aç."],
 d30:["Solda Mino ve Lokum birlikte olsun. İki araçta da üçer yolcu olsun."],
 d31:["Her yolcuya bir bardak su koy."],
 d32:["Bir kişi kalana kadar indir, sonra ipi çek."],
 d33:["Sırayla camdan uzananlara dokun."],
 d34:["Önce bir arkadaş seç, sonra geçeceği cama dokun."],
 d35:["İki dolmuştaki herkese birer ayran koy."],
 d15:["Bu durakta da inecek var. Kapıya dokun."],
 bin:['Dolmuş kalkıyor! Arkadaşları tut, kapıdan bindir.','The bus is leaving! Pick up the friends and put them on board.'],
 perde:['Şimdi ipi çek, perdeyi kapat!','Now pull the cord and close the curtains!'],
 say:['Dolmuşta kaç kişi var? Say, sonra ipi çek!','How many friends are on the bus? Count them, then pull the cord!'],
 bin2:['Perde kapandı ama binecekler var. Onları da bindir!','The curtains are closed, but more friends are waiting. Put them on board!'],
 simit:['İçeride kaç kişi var? Herkese bir simit koy, sonra ipi çek!','How many are inside? Put out one simit for each friend, then pull the cord!'],
 inen:['İnecek var! Kapıya dokun, insinler.','Some friends want to get off! Tap the door to let them out.'],
 ayran:['Simit susattı! Herkese bir ayran koy, sonra ipi çek!','Simit makes you thirsty! Put out one ayran for each friend, then pull the cord!'],
 hepsi:['Son durak! Kapıya dokun, herkes insin. İçeride kimse kalmayınca ipi çek!','Last stop! Tap the door to let everyone out. When nobody is left inside, pull the cord!'],
 kalsin1:['Son durak! İçeride bir kişi kalsın, ötekiler insin. Sonra ipi çek!','Last stop! One friend stays on, the others get off. Then pull the cord!'],
 kalsin2:['Son durak! İçeride iki kişi kalsın, ötekiler insin. Sonra ipi çek!','Last stop! Two friends stay on, the others get off. Then pull the cord!'],
 sikis:['Sıkıştım! İt beni!','I am stuck! Push me!'],
 cokSimit:['Oley, bunlar bana mı? Fazlasını geri al!','Yay, are these for me? Take the extra ones back!'],
 cokAyran:['Fazlasını ben içtim! Bana dokun, geri vereyim.','I drank the extra ones! Tap me and I will give them back.'],
 sofor:['Ben şoförüm! Ben inersem dolmuş gitmez. Beni geri bindir!','I am the driver! The bus cannot go without me. Put me back!'],
 fazla:['Fazla kişi indi! Birini geri bindir.','Too many got off! Put one friend back on.'],
 unutMila:['Beni unuttun! Bana da ver!','You forgot me! Give me one too!'],
 unutZipzip:['Beni unuttun! Bana da ver!','You forgot me! Give me one too!'],
 unutLokum:['Beni unuttun! Bana da ver!','You forgot me! Give me one too!'],
 unutBulut:['Beni unuttun! Bana da ver!','You forgot me! Give me one too!'],
 unutMino:['Beni unuttun! Bana da ver!','You forgot me! Give me one too!'],
 unutPolly:['Beni unuttun! Bana da ver!','You forgot me! Give me one too!'],
 insinMila:['Ben de inecektim! Bana dokun!','I wanted to get off too! Tap me!'],
 insinZipzip:['Ben de inecektim! Bana dokun!','I wanted to get off too! Tap me!'],
 insinLokum:['Ben de inecektim! Bana dokun!','I wanted to get off too! Tap me!'],
 insinBulut:['Ben de inecektim! Bana dokun!','I wanted to get off too! Tap me!'],
 insinMino:['Ben de inecektim! Bana dokun!','I wanted to get off too! Tap me!'],
 insinPolly:['Ben de inecektim! Bana dokun!','I wanted to get off too! Tap me!'],
 yetti:['Tam oldu! Herkese bir tane düştü.','Just right! Everyone got one.'],
 bosaldi:['Herkes indi! Dolmuş bomboş.','Everyone is off! The bus is empty.'],
 tamam:['Tam istediğimiz kadar kişi kaldı!','Exactly the right number stayed on!'],
 s1:['Bir!','One!'],
 s2:['İki!','Two!'],
 s3:['Üç!','Three!'],
 s4:['Dört!','Four!'],
 s5:['Beş!','Five!'],
 s6:['Altı!','Six!'],
 s7:['Yedi!','Seven!']
}
const names={mila:'Mila',zipzip:'Zıpzıp',lokum:'Lokum',bulut:'Bulut',mino:'Mino',polly:'Polly'}
const voiceKey=n=>n==='zipzip'?'Zipzip':names[n]
const {turlar:sets,kadro:casts}=ingilizce[big?'buyuk':'kucuk'], scene=$('sahne'), state=scene.dataset
const max=8
const nextGame=()=>nextTurn(big?'dolmus-buyuk':'dolmus',sets.length)
let game=en?nextGame():0, round, config, boarded, used, aboard=[], outside=[], open=true, food, tray=[], extra=0
const elma='/assets/matematik/elma-sandik/elma.webp'
const su='/assets/matematik/surahi/bardak-dolu.webp'
const yiyecek=()=>food==='su'?su:food==='elma'?elma:art+food+'.webp'
const sesler={...import.meta.glob('./ses/*/*.mp3',{eager:true,query:'?url',import:'default'}),'./ses/tr/sira.mp3':zipzipSira}
function ask(key){
 $('anlat').classList.toggle('yonerge',!en&&/^d\d\d$/.test(key)&&!sesler['./ses/tr/'+key+'.mp3'])
 okuSozu(key)
 if(!en&&$('aktarma'))$('dinle').hidden=false
}

// Zıpzıp'ın sesi yinelense de ekran okuyucuya durağın kendi hedefini ver.
function koltukSozu(kod){
 task=kod
 mine=null
 $('anlat').classList.remove('yonerge')
 koltukOku()
 $('anlat').textContent=lines[kod][0]
}
let koltukSes=false
async function koltukOku(){
 if(koltukSes||!task)return
 koltukSes=true
 try{
  okuSozu('sira')
  $('anlat').textContent=lines[task][0]
  $('dinle').hidden=false
  await sleep(200)
  await spoken(6000)
 }finally{koltukSes=false}
}
// Cam 250 birim. Elin ucu, altındaki 30 birimlik dokunma alanında kalır.
function koltukHedefi(el){
 return el===cord?{el,at:.78}:{el,at:272/280,dy:-20}
}
function koltukEli(el){
 yardim=el?{el,koltuk:true}:null
 if(!el)return
 $('dinle').hidden=false
 const an=yardim
 hint(()=>an===yardim&&!el.disabled?koltukHedefi(el):null,big?.24:.42)
}
let yardim
function aktarimEli(el,soz,bekle=1){
 yardim=el?{el,soz}:null
 if(!el)return
 $('dinle').hidden=false
 hint(()=>({el,at:.5}),bekle)
}
async function yinele(){
 const an=yardim
 if(!an||an.mesgul)return
 const gecerli=()=>an===yardim&&!an.el.disabled&&an.el.isConnected&&!document.hidden
 if(!gecerli())return
 an.mesgul=true
 try{
  const dugme=$('dinle')
  if(an.koltuk&&an.el!==cord)koltukOku()
  if(an.soz&&sesler['./ses/tr/'+an.soz+'.mp3']){
   await spoken(6500)
   if(!gecerli())return
   okuSozu(an.soz)
   if(!dugme.hidden){
    await sleep(300)
    await spoken(6500)
    return
   }
   dugme.hidden=false
  }
  // Tepsi ekranın altından gelir. Daha yoldayken kasanın konumunu alma.
  const servis=an.el.closest('#servis')
  if(servis)await Promise.allSettled(servis.getAnimations().map(a=>a.finished))
  if(!gecerli())return
  // El zaten görünürken de animasyonu ilk dokunuştan başlat.
  stopHint()
  void $('el').offsetWidth
  hint(()=>!gecerli()?null:an.koltuk?koltukHedefi(an.el):{el:an.el,at:.5},0)
  await sleep(350)
 }finally{an.mesgul=false}
}
// O an geçerli eylemler; boşsa ilgili düğme kapalıdır.
let onCord, onDoor, onDriver, onSource
// Çocuk hiç dokunmazsa yinelenecek yönerge; `mine` bir arkadaşın o anki sözüdür (sıkıştım, beni unuttun).
let task, mine
const instruct=key=>{task=key;mine=null;ask(key)}
const beg=key=>{mine=key;ask(key)}

/** Düğmenin iki resmi (kendisi ve parlayan hattı) birlikte değişir. */
const look=(b,name)=>{if(!en&&(name==='mila-dur'||name==='mila-cam'))name='mila-alkis-0';for(const i of b.querySelectorAll('img:not(.mal)'))i.src=art+name+'.webp'}
// Gövde ve dokunma hattı aynı pozu gösterir. Yolun saatini tarayıcı,
// pati değişimini ise aynı animasyonun geçen süresi belirler.
const range=(name,count=8)=>Array.from({length:count},(_,i)=>name+'-'+i)
const steps=name=>range(name+'-adim')
const leap=['zipzip-atla-0','zipzip-atla-1','zipzip-atla-2','zipzip-zipla','zipzip-atla-3','zipzip-dur']
const wing=['polly-kanat-0','polly-kanat-1','polly-uc-0','polly-uc-1','polly-kanat-3','polly-kanat-2']
const squeezeFrames=['lokum-sikis-0','lokum-it-0','lokum-it-1','lokum-sikis-1','lokum-it-2','lokum-it-3']
const steering=range('kino-in',4)
const finalPoses={
 mino:range('mino-hop',4),lokum:range('lokum-hop',4),
 polly:wing,zipzip:leap,
 mila:range('mila-alkis',6),bulut:range('bulut-alkis',11)
}
const active=new WeakMap()
function still(b){
 const old=active.get(b)
 if(!old)return
 active.delete(b)
 cancelAnimationFrame(old.frame)
 old.motion.cancel()
 for(const img of old.images)img.style.transform=''
}
function act(b,frames,path,options={}){
 still(b)
 const images=b instanceof HTMLImageElement?[b]:[...b.querySelectorAll('img:not(.mal)')]
 const {left=false,rest,hold=false,repeat=1,delay=0}=options
 const duration=90*frames.length
 const motion=b.animate(path,{duration,delay,easing:'ease-in-out',iterations:repeat,fill:hold?'forwards':'none'})
 const run={motion,images,frame:0}
 active.set(b,run)
 let last=-1
 function tick(){
  if(!b.isConnected){still(b);return}
  const elapsed=Number(motion.currentTime)-delay
  if(elapsed>=0){
   const i=Math.min(Math.floor(elapsed/90),repeat*frames.length-1)%frames.length
   if(i!==last){
    last=i
    for(const img of images){
     const poz=frames[i]
     // Toka ve tek renkli kulak yön değişiminde yer değiştirmesin.
     const asimetrik=/^(mila|lokum|kino)-/.test(poz)
     img.style.transform=left&&!asimetrik?'scaleX(-1)':''
     img.src=art+(left?poz.replace('mila-adim','mila-sol'):poz)+'.webp'
    }
   }
  }
  run.frame=requestAnimationFrame(tick)
 }
 tick()
 return motion.finished.then(()=>{
  if(active.get(b)!==run)return
  cancelAnimationFrame(run.frame)
  active.delete(b)
  if(rest)for(const img of images){img.style.transform='';img.src=art+(!en&&rest==='mila-dur'?'mila-alkis-0':rest)+'.webp'}
 },()=>{})
}
function walk(b,path,distance,count=8){
 return act(b,steps(b.friend).slice(0,count),path,{left:distance<0,rest:b.friend+'-dur'})
}
const place=(el,[x,y])=>{el.style.left=px(x);el.style.top=px(y);return el}
const squash=el=>el.animate([{scale:'1 1'},{scale:'1.05 .92'},{scale:'1 1'}],200)
/** Öğenin sahnedeki orta noktası. */
function middle(el){
 const r=el.getBoundingClientRect(), o=scene.getBoundingClientRect()
 return [(r.left+r.width/2-o.left)/scale,(r.top+r.height/2-o.top)/scale]
}
/** `k0`, `k1`: tepside küçülmüş simit eline ya da tepsiye kendi boyunda varır. */
async function fly(from,to,ms=420,lift=130,k0=1,k1=1){
 const img=picture(yiyecek()), [w,h]=['su','ayran'].includes(food)?[90,130]:[130,110]
 const at=([x,y])=>px(x-w/2)+' '+px(y-h/2)
 img.style.width=px(w)
 img.style.height=px(h)
 $('ucan').append(img)
 await img.animate([{translate:at(from),rotate:'0deg',scale:k0},{translate:at([(from[0]+to[0])/2,Math.min(from[1],to[1])-lift]),rotate:'160deg'},{translate:at(to),rotate:'360deg',scale:k1}],{duration:ms,easing:'ease-in-out',fill:'both'}).finished
 img.remove()
}
const plate=n=>$('sayac').replaceChildren(picture(digits+n+'.webp'))

// ---- dolmuş
const body=$('kasa')
function bounce(force=1,tilt=0){
 body.animate([{translate:'0 0',rotate:'0deg'},{translate:'0 '+16*force+'px',rotate:tilt+'deg'},{translate:'0 '+-8*force+'px',rotate:-tilt/3+'deg'},{translate:'0 '+4*force+'px'},{translate:'0 0',rotate:'0deg'}],{duration:560+force*60,easing:'ease-out'})
 play('yay',1.15-force*.2,.6)
}
const cloths=[80,372,664,956].map(x=>{
 const c=picture(art+'perde-0.webp','perde')
 c.style.left=px(x)
 $('perdeler').append(c)
 return c
})
async function curtains(show){
 if(open===show)return
 open=show
 state.perde=show?'acik':'kapali'
 play('araba',1.5,.7)
 for(const f of show?[1,0]:[1,2]){
  for(const c of cloths)c.src=art+'perde-'+f+'.webp'
  await sleep(95)
 }
 for(const c of cloths)c.animate([{scale:'1 1'},{scale:'1.03 .98'},{scale:'1 1'}],260)
}
const cord=touch(art+'ip.webp',tr('İpi çek','Pull the cord'),pull)
const door=touch(art+'kapi.webp',tr('Kapı','Door'),()=>onDoor?.())
const driver=touch(art+'kino-sur.webp','Kino',()=>onDriver?.())
const source=touch(art+'sepet.webp',tr('Sepet','Basket'),()=>onSource?.())
$('ip').append(cord)
$('kapi').append(door)
$('sofor').append(driver)
$('kaynak').append(source)
async function pull(){
 const act=onCord
 if(!act)return
 lock()
 play('kol',1.2)
 cord.animate([{translate:'0 0'},{translate:'0 58px'},{translate:'0 -10px'},{translate:'0 0'}],{duration:420,easing:'ease-out'})
 await sleep(170)
 act()
}
async function gate(show){
 if($('kapi').classList.contains('acik')===show)return
 $('kapi').classList.remove('hazir')
 $('kapi').classList.toggle('acik',show)
 play('araba',1.2,.5)
 await sleep(290)
 $('kapi').classList.toggle('hazir',!show)
}
async function drive(){
 await gate(false)
 look(driver,'kino-sur')
 play('zil',.8,.7)
 // Yolda da eli boş kalmaz: Kino'ya dokununca korna çalar.
 onDriver=()=>{
  play('zil',.8+Math.random()*.5)
  look(driver,'kino-gul')
  driver.animate([{scale:'1 1'},{scale:'1.08 .9'},{scale:'1 1'}],220)
  body.animate([{rotate:'0deg'},{rotate:'-1.2deg'},{rotate:'1deg'},{rotate:'0deg'}],260)
 }
 driver.disabled=false
 play('makine',.8,.8)
 // Kamera geri çekilir: dolmuşun geçtiği mahalle görünür.
 $('dolmus').animate([{scale:1},{scale:.6,offset:.22},{scale:.6,offset:.78},{scale:1}],{duration:2100,easing:'ease-in-out'})
 // Sahilde fenerin tepesi y=32'de, dolmuşun tavanı y=40,5'te.
 // Yolculuk boyunca tüm panoramayı birlikte kaydır ki durak sınırı açılmasın.
 const kadrajY=round===2?32:0
 $('fonlar').style.translate=px(-2080*round)+' '+px(kadrajY)
 $('fonlar').dataset.durak=round
 for(const t of document.querySelectorAll('.teker'))t.animate([{rotate:'0deg'},{rotate:'900deg'}],{duration:1900,easing:'cubic-bezier(.45,0,.35,1)'})
 body.animate([{translate:'0 0'},{translate:'0 -7px'},{translate:'0 3px'}],{duration:240,iterations:8})
 const puff=$('duman')
 for(let i=0;i<4;i++){
  puff.src=art+'duman-'+i%2+'.webp'
  puff.animate([{opacity:1,translate:'40px 0',scale:.5},{opacity:0,translate:'-150px -50px',scale:1.2}],{duration:470,fill:'forwards'})
  await sleep(475)
 }
 onDriver=null
 driver.disabled=true
 bounce(.6)
}

// ---- yolcular
/** Büyüklerde bir cama iki kişi oturur; önce her cama bir kişi. */
function sit(name){
 const p={name,el:new Image(),slot:0}
 p.el.alt=''
 p.el.decoding='sync'
 while(aboard.some(a=>a.slot===p.slot))p.slot++
 aboard.push(p)
 state.yolcu=aboard.length
 return p
}
function atWindow(p,pose='cam'){
 const w=pose==='sark'?300:270, h=pose==='cam'?250:pose==='sark'?340:290
 // Camda tek başınaysa büyük ve ortada, iki kişiyse yan yana.
 const mate=aboard.some(a=>a!==p&&a.slot%4===p.slot%4)
 const mid=80+292*(p.slot%4)+(mate?(p.slot<4?83:197):140)
 p.el.src=art+(!en&&p.name==='mila'&&pose==='cam'?'mila-alkis-0':p.name+'-'+pose)+'.webp'
 p.el.style.cssText=`width:${w}px;height:${h}px;left:${mid-w/2}px;top:100px;scale:${mate?.64:big?.9:1};transform-origin:50% 250px`
 $(pose==='cam'?'icerde':'onde').append(p.el)
}
const pop=el=>el.animate([{translate:'0 46px'},{translate:'0 -16px'},{translate:'0 0'}],{duration:330,easing:'ease-out'})
/** Soldan sağa, camdaki sırayla. */
const order=()=>[...aboard].sort((a,b)=>a.slot%4-b.slot%4||a.slot-b.slot)
function friend(name){
 const b=touch(art+(!en&&name==='mila'?'mila-alkis-0':name+'-dur')+'.webp',names[name])
 b.className='dost'
 b.friend=name
 $('yol').append(b)
 return b
}
function wait(list){
 outside=list.map((name,i)=>{
  const b=friend(name)
  b.home=list.length===1?[300,490]:[[10,490],[320,490],[1195,490]][i]
  place(b,b.home)
  const from=i===2?700:-760
  walk(b,[{translate:px(from)+' 0'},{translate:'0 0'}],-from)
  drag(b)
  return b
 })
}
function drag(b){
 let start, moved
 b.onpointerdown=e=>{
  if(b.disabled||!e.isPrimary||start)return
  try{b.setPointerCapture(e.pointerId)}catch{return}
  stopHint()
  still(b)
  start=[e.clientX,e.clientY]
  moved=0
  look(b,b.friend+'-tut')
  b.classList.add('tutulu')
  play('tak',1.4)
 }
 b.onpointermove=e=>{
  if(!start)return
  const dx=(e.clientX-start[0])/scale, dy=(e.clientY-start[1])/scale
  moved=Math.max(moved,Math.hypot(dx,dy))
  place(b,[b.home[0]+dx,b.home[1]+dy])
  b.style.rotate=Math.max(-14,Math.min(14,dx/30))+'deg'
 }
 const drop=e=>{
  if(!start)return
  start=null
  b.style.rotate=''
  b.classList.remove('tutulu')
  const x=parseFloat(b.style.left), y=parseFloat(b.style.top), away=Math.abs(x+165-805)
  // Dokunmak da olur; kapının geniş çevresine bırakmak yeter.
  if(e.type==='pointerup'&&!b.disabled&&(moved<18||away<170||(away<300&&y<520)))return board(b)
  look(b,b.friend+'-dur')
  b.animate([{translate:px(x-b.home[0])+' '+px(y-b.home[1])},{translate:'0 0'}],{duration:300,easing:'ease-out'})
  place(b,b.home)
  play('yay',1.3,.5)
  if(state.phase==='degisim')hint(()=>({el:$('onde').querySelector('[data-inecek=true]')}))
  else if(!b.disabled)ready()
 }
 b.onpointerup=drop
 b.onpointercancel=drop
 b.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')board(b)}
}
/** Arkadaşı dışarıdaki yerinden kapının tam önüne götürür. */
function toDoor(b,arc=0){
 const tx=640-parseFloat(b.style.left), ty=305-parseFloat(b.style.top)
 const poses=b.friend==='zipzip'?leap:b.friend==='polly'?wing:b.friend?steps(b.friend):steering.slice().reverse()
 return act(b,poses,[{translate:'0 0'},{translate:px(tx*.55)+' '+px(ty*.5-arc)},{translate:px(tx)+' '+px(ty),scale:.78}],{hold:true,left:tx<0})
}
/** Kapı boşluğunun içinde, gövdenin arkasında yürür. */
async function doorstep(name,inward){
 const img=picture(art+name+'.webp','gecen'), sill={translate:'0 0'}, inside={translate:'330px -10px'}
 $('esik').append(img)
 const frames=name==='kino-indi'?steering:steps(name.split('-')[0]).slice(inward?0:4,inward?4:8)
 await act(img,frames,inward?[sill,inside]:[inside,sill],{left:!inward,hold:true})
 img.remove()
}
async function board(b){
 if(b.disabled||!outside.includes(b))return
 if(state.phase==='degisim')return erkenBindi(b)
 lock()
 const name=b.friend
 outside=outside.filter(o=>o!==b)
 await gate(true)
 if(name==='zipzip')play('sicrama',1.2,.5)
 await toDoor(b,name==='zipzip'?260:name==='polly'?200:name==='mino'?0:40)
 if(name==='lokum')await squeeze(b)
 b.remove()
 await doorstep(name+'-dur',true)
 const p=sit(name)
 if(open){
  atWindow(p)
  pop(p.el)
 }
 const heavy=name==='bulut'
 bounce(heavy?1.9:1,heavy?-2.6:0)
 if(name==='zipzip')setTimeout(bounce,420)
 look(driver,'kino-bak')
 await sleep(heavy?560:260)
 look(driver,'kino-sur')
 if(outside.length)return ready()
 await gate(false)
 boarded()
}
/** Lokum kapıya sıkışır; çocuk iki dokunuşla iter. */
function squeeze(b){
 b.hidden=true
 beg('sikis')
 play('yay',.7)
 return new Promise(done=>{
  let n=0
  const s=touch(art+'lokum-sikis-0.webp',tr('Lokum’u it','Push Lokum'),async()=>{
   const through=++n>1
   if(through){still(s);look(s,'lokum-it-3')}
   play(through?'sicrama':'pat3',1+n*.15)
   bounce(.5,through?-1:1)
   const push=s.animate([{scale:'1 1'},{scale:'.84 1.1'},{scale:through?'.6 .8':'1.04 .97'},{scale:through?'.6 .8':'1 1'}],260)
   if(!through)return
   s.disabled=true
   stopHint()
   await push.finished
   s.remove()
   mine=null
   done()
  })
  s.style.cssText='left:620px;top:355px;width:330px;height:400px'
  $('onde').append(s)
  act(s,squeezeFrames,[{},{}],{repeat:Infinity})
  hint(()=>({el:s}))
 })
}
// Her arkadaşın 330 birimlik resimde gerçekten kapladığı yer: [sol, sağ].
const bodies={mila:[20,310],zipzip:[26,304],lokum:[2,328],bulut:[29,301],mino:[31,299],polly:[8,322]}
/**
 * İnenler ilk ekrandaki boyda durur. Üçten çok olunca hepsi birlikte biraz küçülüp yer açar; kapı ve ip hep açıkta kalır.
 * `fresh` yeni inendir, yürüyüşü ayrı oynar.
 */
function lineUp(fresh){
 const crowd=outside.length>3, size=crowd?.8:1
 // Sağdaki, sağ alt köşedeki düğmeye değmeyecek kadar içeride durur.
 const spots=outside.map((b,i)=>[[10,490],[320,490],[1440-bodies[b.friend][1],490]][i])
 if(crowd)for(const [group,from] of [[[0,1,3],-14],[[2,4],1142]]){
  let x=from
  for(const i of group){
   if(!outside[i])continue
   const [l,r]=bodies[outside[i].friend]
   spots[i]=[x-165*(1-size)-l*size,490]
   x+=(r-l)*size+4
  }
 }
 outside.forEach((b,i)=>{
  const old=parseFloat(b.style.left), was=b.size
  b.size=size
  b.style.scale=size
  place(b,spots[i])
  if(b!==fresh&&(old!==spots[i][0]||was!==size))walk(b,[{translate:px(old-spots[i][0])+' 0',scale:was},{translate:'0 0',scale:size}],spots[i][0]-old,4)
 })
}
/** Bir yolcu kapıdan iner. stay: yolda kalır ve sayılabilir; yoksa yürüyüp gider. */
async function leave(p,stay){
 aboard=aboard.filter(a=>a!==p)
 state.yolcu=aboard.length
 p.el.remove()
 await gate(true)
 bounce(.5)
 await doorstep(p.name+'-dur',false)
 const b=friend(p.name), i=outside.length
 b.disabled=true
 if(stay){
  outside.push(b)
  state.inen=outside.length
  lineUp(b)
 }else place(b,[state.phase==='degisim'?1750:-520,490])
 const size=b.size||1, spot=[parseFloat(b.style.left),490]
 play('tak',1+i*.08)
 const walking=walk(b,[{translate:px(640-spot[0])+' -185px',scale:.78},{translate:px((640-spot[0])*.5)+' -150px'},{translate:'0 0',scale:size}],spot[0]-640)
 if(stay){
  await walking
 }else{
  walking.then(()=>b.remove())
  await sleep(260)
 }
}

// ---- simit ve ayran tepsisi
function serve(kind,denetle=check){
 food=kind
 tray=[]
 extra=0
 instruct(en?kind:kind==='elma'?'d04':kind==='su'?'d31':round===11?'d35':'d16')
 $('dizi').replaceChildren()
 $('dizi').className=kind
 look(source,['elma','simit'].includes(kind)?'sepet':'kasa')
 source.ariaLabel=kind==='su'?'Su bardakları':['elma','simit'].includes(kind)?tr('Elma sepeti','Simit basket'):tr('Ayran kasası','Ayran crate')
 source.querySelectorAll('.mal').forEach(m=>m.remove())
 source.prepend(...(kind==='elma'?[[22,-79],[148,-79],[88,-104]]:['elma','simit'].includes(kind)?[[34,-44],[148,-44],[92,-62]]:[[30,-66],[178,-66],[104,-72]]).map(([x,y])=>{
  const m=picture(yiyecek(),'mal')
  m.style.cssText=`left:${x}px;top:${y}px;width:${['elma','simit'].includes(kind)?118:82}px`
  return m
 }))
 count()
 onSource=add
 onCord=denetle
 $('servis').classList.remove('kapali')
 state.phase='choose'
 ready()
}
const trayScale=step=>Math.min(1,600/(tray.length*step))
function count(){
 plate(tray.length)
 state.tepsi=tray.length
 // Çoğalınca hepsi küçülür; hiçbiri ötekinin ya da sayının üstüne binmez.
 const [w,h,step,base]=['elma','simit'].includes(food)?[130,110,130,898]:[90,130,96,894], k=trayScale(step)
 tray.forEach((b,i)=>{b.style.cssText+=`;width:${w*k}px;height:${h*k}px;top:${base-h*k-(1-k)*14}px;left:${276+i*step*k}px`})
}
async function add(){
 stopHint()
 squash(source)
 play('pat2',1+tray.length*.07)
 const b=touch(yiyecek(),tr('Geri al','Put back'),()=>{
  tray=tray.filter(t=>t!==b)
  fly(middle(b),middle(source),300,60)
  b.remove()
  play('tak',.9)
  count()
  ready()
 })
 b.style.opacity=0
 tray.push(b)
 $('dizi').append(b)
 count()
 ready()
 await fly(middle(source),middle(b),280,70,1,parseFloat(b.style.width)/(['elma','simit'].includes(food)?130:90))
 b.style.opacity=1
 b.animate([{scale:'1.1 .85'},{scale:'.97 1.05'},{scale:'1 1'}],180)
 play('tak',1.1+tray.length*.06)
}
/** Perde açılır: herkes sırayla simidini alır ve sayılır. */
async function check(){
 const people=order(), given=tray.length
 result(given-people.length)
 state.phase='fly'
 for(const p of people)atWindow(p)
 await curtains(true)
 play('kikir',1.2,.8)
 await sleep(300)
 for(const [i,p] of people.slice(0,given).entries()){
  const b=tray.shift(), from=middle(b), k=parseFloat(b.style.width)/(['elma','simit'].includes(food)?130:90)
  b.remove()
  plate(i+1)
  await fly(from,middle(p.el),250,60,k)
  got(p,i+1)
  await sleep(big?360:470)
 }
 if(given<people.length)missing(people.slice(given))
 else if(tray.length)tooMany()
 else served()
}
/** Sonuç: tam, az, cok. `ilk` çocuğun ilk cevabını tutar. */
function result(diff){
 state.outcome=diff===0?'tam':diff<0?'az':'cok'
 state.ilk??=state.outcome
}
function got(p,n){
 atWindow(p,['su','elma'].includes(food)?'cam':food)
 if(['su','elma'].includes(food)){
  const meyve=picture(yiyecek(),'pay')
  meyve.style.left=px(162+292*p.slot)
  $('onde').append(meyve)
  pop(meyve)
 }
 pop(p.el)
 plate(n)
 ask('s'+n)
 play('pat2',1+n*.08)
}
function complain(p,key){
 atWindow(p,'sark')
 pop(p.el)
 p.el.animate([{rotate:'-3deg'},{rotate:'3deg'},{rotate:'-3deg'}],{duration:620,iterations:3})
 beg(key+voiceKey(p.name))
 play('yay',.9)
}
function missing(hungry){
 state.phase='retry'
 for(const p of hungry.slice(1))atWindow(p,'sark')
 complain(hungry[0],'unut')
 look(driver,'kino-bak')
 onCord=null
 onSource=async()=>{
  lock()
  const p=hungry.shift()
  play('pat2')
  squash(source)
  await fly(middle(source),middle(p.el),380)
  got(p,aboard.length-hungry.length)
  await sleep(330)
  if(hungry.length)ready()
  else served()
 }
 ready()
}
/** Artanlar şoföre gider; çocuk Kino'ya dokunup geri alır. */
async function tooMany(){
 const wear=()=>{
  if(!['su','elma'].includes(food))return look(driver,!extra?'kino-gul':food==='simit'?'kino-simit-'+Math.min(extra,3):'kino-ayran')
  look(driver,extra?'kino-bak':'kino-gul')
  $('onde').querySelectorAll('.fazla').forEach(e=>e.remove())
  for(let i=0;i<extra;i++){
   const m=picture(yiyecek(),'fazla')
   m.style.left=px(1350+(i-(extra-1)/2)*70-46)
   $('onde').append(m)
  }
 }
 state.phase='retry'
 onCord=onSource=null
 while(tray.length){
  const b=tray.shift(), from=middle(b)
  b.remove()
  // Sayı, tepside gerçekten kalanı gösterir.
  plate(tray.length)
  await fly(from,middle(driver),tray.length>1?220:300)
  extra++
  wear()
  driver.animate([{rotate:'0deg'},{rotate:'-5deg'},{rotate:'4deg'},{rotate:'0deg'}],260)
  play('pat3',1+extra*.1)
 }
 play('kikir')
 beg(food!=='ayran'?'cokSimit':'cokAyran')
 onDriver=async()=>{
  lock()
  extra--
  wear()
  play('tak')
  await fly(middle(driver),middle(source),340)
  if(extra)return ready()
  onDriver=null
  served()
 }
 ready()
}
async function served(){
 lock()
 onSource=onCord=null
 state.outcome='tam'
 state.phase='fly'
 look(driver,'kino-gul')
 await spoken(500)
 ask('yetti')
 play('yasasin',1,.7)
 bounce(1.1)
 aboard.forEach((p,i)=>p.el.animate([{translate:'0 0'},{translate:'0 -14px'},{translate:'0 0'}],{duration:300,delay:i*60,iterations:3}))
 // Ceren'in cümlesi yolda biter; arkadaşlar yiyerek gider.
 await sleep(1000)
 $('servis').classList.add('kapali')
 if(en)begin(round+1)
 else if(round>=3)ileri(round+2)
 else durak(round+1)
}

// ---- inenler
/** Büyüklerde ikinci durak: her dokunuşta bir kişi iner ve gider. */
function getOff(n,next){
 instruct(en||!sesler['./ses/tr/d15.mp3']?'inen':'d15')
 state.phase='inen'
 onDoor=async()=>{
  lock()
  await leave(order()[0],false)
  await gate(false)
  if(--n)return ready()
  onDoor=null
  next()
 }
 ready()
}
function lastStop(){
 instruct(!en&&round===9?'d32':config.keep?'kalsin'+config.keep:'hepsi')
 state.phase='choose'
 state.inen=0
 onDoor=async()=>{
  lock()
  door.animate([{scale:1},{scale:.95},{scale:1}],160)
  // Beş arkadaş dışarıdaysa kaldırım doludur, şoför inmez.
  if(!aboard.length)return outside.length>4?gate(false).then(()=>ready()):driverOut()
  await leave(order()[0],true)
  await gate(false)
  ready()
 }
 onCord=async()=>{
  state.phase='fly'
  for(const p of aboard)atWindow(p)
  await curtains(true)
  await sleep(350)
  settle()
 }
 ready()
}
/** İçeride kalması gereken sayı tutana kadar çocuk aynı sahnede düzeltir. */
function settle(){
 const more=aboard.length-config.keep
 result(-more)
 onDoor=onCord=null
 if(!more)return !en&&round===9?ileri(11):arrived()
 state.phase='retry'
 if(more>0){
  const p=order()[0]
  complain(p,'insin')
  const b=touch(art+p.name+'-sark.webp',names[p.name],async()=>{
   lock()
   b.remove()
   await leave(p,true)
   await gate(false)
   settle()
  })
  b.className='cikan'
  b.style.cssText=p.el.style.cssText
  p.el.hidden=true
  $('onde').append(b)
 }else{
  beg('fazla')
  for(const b of outside)b.onclick=async()=>{
   lock()
   outside=outside.filter(o=>o!==b)
   lineUp()
   await gate(true)
   await toDoor(b,60)
   b.remove()
   await doorstep(b.friend+'-dur',true)
   const p=sit(b.friend)
   atWindow(p)
   pop(p.el)
   bounce()
   await gate(false)
   settle()
  }
 }
 ready()
}
/** Boş dolmuşun kapısı açılırsa şoför iner. */
async function driverOut(){
 state.outcome='sofor'
 await gate(true)
 driver.hidden=$('direksiyon').hidden=true
 play('kikir')
 await doorstep('kino-indi',false)
 const k=touch(art+'kino-indi.webp','Kino',async()=>{
  lock()
  await toDoor(k,60)
  k.remove()
  await doorstep('kino-indi',true)
  driver.hidden=$('direksiyon').hidden=false
  look(driver,'kino-gul')
  bounce()
  await gate(false)
  state.outcome=''
  mine=null
  ready()
 })
 k.className='dost'
 place(k,[640,490])
 $('yol').append(k)
 act(k,steering,[{translate:'0 -185px',scale:.78},{translate:'0 0',scale:1}],{rest:'kino-indi'})
 beg('sofor')
 ready(k)
}
/** Son: inenler dolmuşun önünde yan yana dizilir, sağ alt köşe "bir daha" düğmesine kalır. */
function gather(){
 const size=outside.length>4?.72:outside.length>3?.86:1
 let x=20
 for(const b of outside){
  const [l,r]=bodies[b.friend], old=parseFloat(b.style.left), was=b.size||1, to=x-165*(1-size)-l*size
  b.size=size
  b.style.scale=size
  place(b,[to,490])
  walk(b,[{translate:px(old-to)+' 0',scale:was},{translate:'0 0',scale:size}],to-old,5)
  x+=(r-l)*size+16
 }
}
async function arrived(){
 lock()
 look(driver,'kino-gul')
 ask(config.keep?'tamam':'bosaldi')
 bounce(1.1)
 gather()
 await sleep(460)
 outside.forEach((b,i)=>{
  const name=b.friend
  const poses=finalPoses[name], clap=name==='mila'||name==='bulut'
  act(b,poses,clap?[{},{}]:[{translate:'0 0'},{translate:'0 -44px'},{translate:'0 0'}],{delay:i*60,repeat:poses.length>8?1:2,rest:name+'-dur'})
 })
 await spoken(1800)
 finish()
}

// ---- akış
function lock(){
 yardim=null
 stopHint()
 for(const b of scene.querySelectorAll('button'))b.disabled=true
}
/** Yalnız o an işe yarayan şeyler açılır ve parlar. */
function ready(only){
 lock()
 const choosing=state.phase==='choose', boarding=state.phase==='board'
 const live=only?[only]:boarding?outside:[
  ...outside.filter(b=>state.phase==='retry'&&b.onclick),
  ...scene.querySelectorAll('.cikan'),
  ...onSource&&tray.length<max?[source]:[],
  ...onDoor?[door]:[],
  ...onDriver?[driver]:[],
  ...onCord&&(!onSource||tray.length)?[cord]:[],
  ...onSource&&choosing?tray:[]
 ]
 if(round===11&&onCord&&tray.length){
  live.splice(live.indexOf(cord),1,...$('aktarma').querySelectorAll('.hat-ip'))
 }
 for(const b of live)b.disabled=false
 let el=live[0], wrong=false
 // El yalnız doğru hamleyi gösterir: eksikse sepet ya da kapı, tamsa ip, fazlaysa tepsideki.
 if(!only&&choosing){
  if(onSource){
   const more=tray.length-(round===11?+state.yolcu:aboard.length)
   el=more<0?source:more?tray.at(-1):round===11?$('aktarma').querySelector('.hat-ip'):cord
   wrong=more>0
  }else if(onDoor)el=aboard.length>config.keep?door:cord
 }
 if(!en&&round===11&&choosing)return aktarimEli(el,'d35',wrong?1.5:1)
 const showHint=()=>hint(()=>{
  if(!el||!boarding)return el&&{el}
  const dx=(805-middle(el)[0])*.6
  // Yan yana bekleyenlerin önünden geçerken eli yüzlerin altında tut.
  if(!en&&round===3)return {el,at:.78,dx,dy:-60}
  return {el,at:.74,dx,dy:-250}
 },wrong?1.5:1)
 // İlk dokunuş hemen açık. El, yürüyenin geçici ekran konumunu kaydetmesin.
 const arrival=boarding&&active.get(el)
 if(arrival)arrival.motion.finished.then(()=>{
  if(el.isConnected&&!el.disabled&&outside[0]===el)showHint()
 },()=>{})
 else showHint()
}
/** Yolcular görünürken say, ipi çek, perde kapanır. */
function close(key,next){
 state.phase='perde'
 instruct(key)
 onCord=async()=>{
  onCord=null
  await curtains(false)
  await sleep(160)
  next()
 }
 ready()
}
function invite(key,then){
 const list=casts[game%3].slice(used,used+config.on)
 if(!list.length)return then()
 used+=list.length
 boarded=then
 wait(list)
 instruct(key)
 state.phase='board'
 ready()
}
async function begin(index){
 round=index
 config=sets[game%3][index]
 lock()
 onCord=onDoor=onSource=onDriver=null
 state.round=index
 state.act=index+1
 state.phase='load'
 state.outcome=''
 state.level=big?'buyuk':'kucuk'
 delete state.ilk
 if(index){
  await drive()
  for(const p of aboard)atWindow(p)
 }else{
  for(const p of aboard)p.el.remove()
  $('yol').replaceChildren()
  aboard=[]
  outside=[]
  used=config.in||0
  state.yolcu=0
  look(driver,'kino-sur')
  $('fonlar').style.translate='0 0'
  delete $('fonlar').dataset.durak
  for(const name of casts[game%3].slice(0,used))atWindow(sit(name))
 }
 const meal=()=>serve(index?'ayran':'simit'), more=()=>invite('bin2',meal)
 if(!index&&!big)invite('bin',()=>close('perde',meal))
 else close('say',index===2?lastStop:config.off?()=>getOff(config.off,more):more)
}

// Türkçe duraklar. Devam kaydı, son tamamlanan duraktan sonraki durakta açılır.
const kayitAdi='minkino-dolmus-durak-v1-'+(big?'5':'2')
function oku(){
 try{
  const a=JSON.parse(localStorage.getItem(kayitAdi))
  if([0,1,2].includes(a?.tur)&&Number.isInteger(a.durak)&&a.durak>=0&&a.durak<12)return a
 }catch{}
}
function sakla(durak,yer,koltuklar){
 try{localStorage.setItem(kayitAdi,JSON.stringify({tur:game,durak,yer,koltuklar}))}catch{}
}
function paylasim(a,kayit){
 const ilk=Object.fromEntries([...a.ic.map(ad=>[ad,0]),...a.binen.map(ad=>[ad,2])])
 if(!kayit||Object.keys(kayit).length!==Object.keys(ilk).length)return ilk
 if(!Object.keys(ilk).every(ad=>[0,1].includes(kayit[ad])||(ilk[ad]===2&&kayit[ad]===2)))return ilk
 if([0,1].some(k=>Object.values(kayit).filter(i=>i===k).length>4))return ilk
 return kayit
}
function yolcuDegisimi(a){
 const inecek=new Set(a.inen)
 const camlar=new Map()
 state.phase='degisim'
 wait(a.binen)
 function ac(){
  lock()
  for(const b of [...camlar.values(),...outside])b.disabled=false
  hint(()=>({el:camlar.get(inecek.values().next().value)}))
 }
 async function indir(p){
  lock()
  const b=camlar.get(p.name)
  if(!inecek.has(p.name)){
   state.outcome='kaliyor'
   play('kikir')
   beg('d03')
   look(b,p.name+'-sark')
   await b.animate([{rotate:'0deg'},{rotate:'-9deg'},{rotate:'7deg'},{rotate:'0deg'}],540).finished
   look(b,p.name+'-cam')
   return ac()
  }
  b.remove()
  camlar.delete(p.name)
  inecek.delete(p.name)
  await leave(p,false)
  await gate(false)
  state.outcome=''
  if(inecek.size)return ac()
  for(const b of camlar.values())b.remove()
  for(const kisi of aboard)atWindow(kisi)
  boarded=()=>serve('elma')
  state.phase='board'
  instruct('bin')
  ready()
 }
 for(const p of aboard){
  const evet=inecek.has(p.name)
  p.el.remove()
  const b=touch(art+(!evet&&p.name==='mila'?'mila-alkis-0':p.name+(evet?'-sark':'-cam'))+'.webp',names[p.name],()=>indir(p))
  b.dataset.inecek=evet
  b.dataset.ad=p.name
  b.style.left=px(80+292*p.slot)
  $('onde').append(b)
  camlar.set(p.name,b)
 }
 instruct('d01')
 ac()
}
async function erkenBindi(b){
 lock()
 state.outcome='burun'
 await gate(true)
 const bekleyen=$('onde').querySelector('[data-inecek=true]')
 const ad=bekleyen.dataset.ad
 bekleyen.hidden=true
 const inen=place(friend(ad),[745,305])
 inen.disabled=true
 inen.style.scale='.78'
 const tx=535-parseFloat(b.style.left),ty=305-parseFloat(b.style.top)
 await Promise.all([
  act(b,steps(b.friend),[{translate:'0 0'},{translate:px(tx)+' '+px(ty),scale:.78}],{hold:true}),
  act(inen,steps(ad).slice(0,4),[{translate:'-105px -50px',opacity:0},{translate:'0 0',opacity:1}],{delay:360,left:true,rest:ad+'-dur'})
 ])
 look(driver,'kino-bak')
 play('yay')
 beg('d02')
 inen.animate([{translate:'0 0'},{translate:'36px -30px'},{translate:'0 0'}],310)
 await sleep(280)
 const dx=535-b.home[0]
 b.getAnimations().forEach(a=>a.cancel())
 place(b,b.home)
 await Promise.all([
  walk(b,[{translate:px(dx)+' -185px',scale:.78},{translate:px(dx*.6)+' -260px'},{translate:'0 0',scale:1}],-dx),
  act(inen,steps(ad).slice(4),[{translate:'0 0'},{translate:'-105px -50px',opacity:0}],{hold:true}).then(()=>{inen.remove();bekleyen.hidden=false})
 ])
 look(driver,'kino-sur')
 await gate(false)
 for(const el of [...$('onde').querySelectorAll('button'),...outside])el.disabled=false
 hint(()=>({el:bekleyen}))
}
async function durak(index,kayit){
 if(index>=3)return ileri(index+1,kayit)
 const a=rota(big,game)[index]
 // Arkadaşlar hangi sırayla bindiyse yolda ve yeniden açılışta da o sırayı koru.
 const sira=kayit?kayit.koltuklar:order().map(p=>p.name)
 if(index&&Array.isArray(sira)&&sira.length===a.ic.length&&a.ic.every(ad=>sira.includes(ad)))a.ic=sira
 round=index
 config={off:a.inen.length,on:a.binen.length}
 lock()
 onCord=onDoor=onSource=onDriver=null
 task=mine=null
 state.round=index
 state.act=state.bolum=index+1
 state.phase='load'
 state.outcome=''
 state.level=big?'buyuk':'kucuk'
 delete state.ilk
 for(const key of ['sol','sag','bekleyen','secili','tepsi','inen'])delete state[key]
 $('kiyi')?.remove();$('aktarma')?.remove()
 $('dolmus').hidden=false
 $('yol').replaceChildren()
 outside=[]
 if(index&&!kayit)await drive()
 else{
  const fon=$('fonlar')
  fon.style.transition='none'
  fon.style.translate=px(-2080*index)+' '+px(index===2?32:0)
  if(index)fon.dataset.durak=index
  else delete fon.dataset.durak
  void fon.offsetWidth
  fon.style.transition=''
 }
 $('onde').querySelectorAll('.pay').forEach(e=>e.remove())
 for(const p of aboard)p.el.remove()
 aboard=[]
 look(driver,'kino-sur')
 await curtains(true)
 state.perde='acik'
 if(index===2){
  $('fonlar').style.transition='none'
  $('fonlar').style.translate='-4160px -166px'
  void $('fonlar').offsetWidth
  $('fonlar').style.transition=''
  const yer=paylasim(a,kayit?.yer)
  sakla(index,yer)
  aktarma({yer,buyuk:big,art,names,friend,walk,act,steps,look,soyle:instruct,aktarimEli,
   kaydet:y=>sakla(2,y),sonraki:()=>ileri(4)})
  return
 }
 sakla(index,undefined,a.ic)
 for(const ad of a.ic)atWindow(sit(ad))
 if(!index)return yolcuDegisimi(a)
 close(sesler['./ses/tr/d05.mp3']?'d05':'perde',()=>getOff(a.inen.length,()=>{
  state.phase='board'
  wait(a.binen)
  boarded=()=>serve('ayran')
  instruct('bin2')
  ready()
 }))
}
// 4–12 · Aynı kapı, yürüyüşler, perde, tepsi ve aktarma davranışları.
async function ileri(no,kayit){
 lock()
 stopHint()
 task=mine=onDoor=onCord=onSource=onDriver=null
 round=no-1
 state.bolum=state.act=no
 state.round=round
 state.level=big?'buyuk':'kucuk'
 state.phase='yol'
 state.outcome=''
 for(const key of ['ilk','sol','sag','secili','bekleyen','duzen','tepsi','inen'])delete state[key]
 if(!kayit){
  play('makine',1,.45)
  await scene.animate([{opacity:1},{opacity:.42},{opacity:1}],450).finished
 }
 $('kiyi')?.remove();$('aktarma')?.remove()
 $('yol').replaceChildren()
 $('servis').classList.add('kapali')
 $('onde').replaceChildren()
 $('icerde').replaceChildren()
 aboard=[]
 outside=[]
 onDriver=null
 look(driver,'kino-sur')
 await gate(false)
 await curtains(true)
 state.perde='acik'
 const iki=[7,9,11,12].includes(no)
 $('dolmus').hidden=iki
 const fon=$('fonlar'),i=iki?2:(no%2)
 fon.style.transition='none'
 fon.style.translate=px(-2080*i)+' '+px(iki?-166:0)
 if(i)fon.dataset.durak=i
 else delete fon.dataset.durak
 void fon.offsetWidth
 fon.style.transition=''
 const sonraki=()=>ileri(no+1)
 if(iki){
  const h=hat(no,big)
  const aday=kayit?.yer
  const uygun=aday&&Object.keys(aday).length===Object.keys(h.ilk).length&&Object.keys(h.ilk).every(ad=>[0,1].includes(aday[ad])||aday[ad]===2&&h.ilk[ad]===2)&&h.sinir.every((n,k)=>Object.values(aday).filter(i=>i===k).length<=n)
  const yer=uygun?aday:h.ilk
  sakla(round,yer)
  return aktarma({yer,buyuk:big,art,names,friend,walk,act,steps,look,soyle:instruct,aktarimEli,
   hat:h,no,kaydet:y=>sakla(round,y),sonraki:no===12?piknik:sonraki})
 }
 sakla(round)
 if([4,5,8].includes(no)){
  return oturt({no,big,art,names,cord,soyle:koltukSozu,goster:koltukEli,ip:f=>onCord=f,
   wait:liste=>{wait(liste);lock()},
   bitir:async a=>{
    onCord=null
    a.forEach((ad,i)=>{
     if(!ad)return
     const p=sit(ad)
     p.slot=i
     atWindow(p)
    })
    if(no===4){
     state.phase='board'
     boarded=sonraki
     instruct('bin')
     return ready()
    }
    if(no===5){
     for(const ad of big?['mino','lokum']:['mino']){
      await leave(aboard.find(p=>p.name===ad),false)
      await gate(false)
     }
    }else{
     await Promise.all(aboard.map((p,i)=>p.el.animate([{translate:'0 0'},{translate:'0 -25px'},{translate:'0 0'}],{duration:350,iterations:2,delay:i<2?0:350}).finished))
    }
    return sonraki()
   }})
 }
 const yolcular=no===6?(big?['mino','zipzip','polly','bulut']:['bulut','mino','lokum']):['polly','mino','bulut']
 for(const ad of yolcular)atWindow(sit(ad))
 if(no===6){
  state.phase='perde'
  instruct('perde')
  onCord=async()=>{
   onCord=null
   play('araba')
   const gizli=big?[1,3]:[1]
   open=false
   for(const f of [1,2]){
    for(const n of gizli)cloths[n].src=art+'perde-'+f+'.webp'
    await sleep(120)
   }
   state.perde='kismi'
   if(big)getOff(1,()=>serve('su'))
   else serve('su')
  }
  return ready()
 }
 // İki ardışık durak. İkinci durakta perdeler açılmadan sayılır.
 close('perde',()=>{
  if(!big){
   config={keep:1}
   return lastStop()
  }
  getOff(1,()=>{
   state.phase='board'
   wait(['zipzip','mila'])
   instruct('bin2')
   boarded=async()=>{
    lock()
    play('makine')
    $('fonlar').style.translate='-2080px 0'
    $('fonlar').dataset.durak=1
    await sleep(1950)
    getOff(2,()=>serve('ayran'))
   }
   ready()
  })
 })
}

async function piknik(){
 const araclar=[...$('aktarma').querySelectorAll('.hat-arac')]
 const camlar=k=>[...araclar[k].querySelectorAll('.hat-yolcu')]
 const perde=araclar[0].querySelector('.perde')
 perde.src=art+'perde-2.webp'
 state.perde='kismi'
 for(const k of big?[1,0]:[1]){
  const b=camlar(k).at(-1)
  const ad=b.dataset.ad
  state.phase='vedalas'
  look(b,ad+'-sark')
  b.disabled=false
  instruct('d33')
  aktarimEli(b,'d33')
  await new Promise(resolve=>b.onclick=()=>{
   lock()
   b.remove()
   resolve()
  })
  const dost=place(friend(ad),esik(araclar[k].querySelector('.hat-kapi')))
  $('aktarma').append(dost)
  dost.disabled=true
  play('tak')
  await act(dost,steps(ad),[{scale:.48},{translate:'0 155px',scale:.65},{translate:px(k?780:-780)+' 300px',scale:.71}],{left:!k})
  dost.remove()
 }
 $('aktarma').classList.add('serviste')
 const kalanlar=araclar.flatMap((_,k)=>camlar(k))
 state.yolcu=kalanlar.length
 state.sol=camlar(0).map(b=>b.dataset.ad).join(',')
 state.sag=camlar(1).map(b=>b.dataset.ad).join(',')
 serve('ayran',async()=>{
  result(tray.length-kalanlar.length)
  if(tray.length!==kalanlar.length){
   play('kikir')
   const az=tray.length<kalanlar.length
   const b=az?kalanlar.at(-1):tray.at(-1)
   await b.animate([{translate:'0 0'},{translate:'0 -35px'},{translate:'0 0'}],{duration:400,iterations:2}).finished
   return ready()
  }
  state.phase='fly'
  state.perde='acik'
  perde.src=art+'perde-0.webp'
  for(const [i,b] of kalanlar.entries()){
   const mal=tray.shift(),from=middle(mal)
   mal.remove()
   await fly(from,middle(b),330,55,1,.54)
   look(b,b.dataset.ad+'-ayran')
   plate(i+1)
   play('pat2')
   await sleep(160)
  }
  $('servis').classList.add('kapali')
  sakla(0)
  ask('yetti')
  await spoken(4200)
  finish()
 })
 // İki ipin her biri aynı tepsiyi denetler.
 for(const b of $('aktarma').querySelectorAll('.hat-ip'))b.onclick=pull
}
function basla(yeniden=false){
 if(yeniden&&!en){round=0;$('kiyi')?.remove();$('aktarma')?.remove();$('servis').classList.add('kapali')}
 if(en){if(yeniden)game=nextGame();return begin(0)}
 const kayit=yeniden?null:oku()
 game=kayit?.durak?kayit.tur:nextGame()
 return durak(kayit?.durak||0,kayit)
}
mould(tr('Dolmuşta Kaç Kişi?','How Many on the Bus?'),lines,sesler,()=>basla(true),()=>!en&&($('aktarma')||state.phase==='koltuk')?null:mine||task)
if(!en){
 const dinle=$('dinle'),tek=dinle.onclick
 dinle.onclick=e=>state.phase==='koltuk'||($('aktarma')&&state.phase!=='ended')?yinele():tek.call(dinle,e)
}
lock()
// Bütün pozlar çözülünce başlar: ilk gösterimde takılma ve boş kare olmaz.
const poses=[...new Set(casts.flat())].flatMap(n=>['dur','tut','cam','simit','ayran','sark'].map(p=>n+'-'+p))
const kept=[...new Set([...new Set(casts.flat())].flatMap(steps).concat(leap,wing,squeezeFrames,steering,range('mila-sol'),...Object.values(finalPoses))),...poses,'perde-1','perde-2','simit','ayran','kasa','duman-0','duman-1','lokum-sikis-0','lokum-sikis-1','zipzip-zipla','mino-kos-0','mino-kos-1','polly-uc-0','polly-uc-1',
 'kino-bak','kino-gul','kino-simit-1','kino-simit-2','kino-simit-3','kino-ayran','kino-indi'].map(n=>picture(art+n+'.webp')).concat([0,1,2,3,4,5,6,7,8].map(n=>picture(digits+n+'.webp')))
Promise.race([Promise.allSettled([...scene.querySelectorAll('img[src]'),...kept].map(i=>i.decode())),sleep(6000)]).then(()=>basla())
